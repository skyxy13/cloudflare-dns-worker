// src/handlers/user/handleRecords.js

import {
    getRecordsByUserId,
    findRecordByIdAndUserId,
    findDomainById,
    createNewRecordInDB,
    updateRecordInDB,
    deleteRecordFromDB
} from '../../api/lib/database';
import {
    createCfDnsRecord,
    updateCfDnsRecord,
    deleteCfDnsRecord
} from '../../api/lib/cloudflare';

// 简化的响应助手函数
const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
});

// GET /api/user/records - 获取用户的所有 DNS 记录
export async function getRecords(request, env) {
    const userId = request.user.userId;
    const records = await getRecordsByUserId(env.DB, userId);
    return jsonResponse(records);
}

// POST /api/user/records - 创建一条新的 DNS 记录
export async function createRecord(request, env) {
    const userId = request.user.userId;
    const { domainId, name, type, value, ttl } = await request.json();

    if (!domainId || !name || !type || !value) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    // 1. 获取域名信息，包括 Cloudflare Zone ID 和 API Token
    const domain = await findDomainById(env.DB, domainId);
    if (!domain || !domain.cloudflare_zone_id || !domain.provider_api_token) {
        return jsonResponse({ error: 'Domain not found or not configured' }, 404);
    }

    // 2. 在 Cloudflare API 创建记录
    const cfResponse = await createCfDnsRecord(domain.cloudflare_zone_id, domain.provider_api_token, {
        type,
        name: `${name}.${domain.name}`, // 拼接成完整域名
        content: value,
        ttl: ttl || 300,
    });

    if (!cfResponse.success) {
        return jsonResponse({ error: 'Failed to create record in Cloudflare', details: cfResponse.errors }, 500);
    }

    // 3. 在本地数据库中存储记录信息
    const newRecord = {
        userId,
        domainId,
        name,
        type,
        value,
        ttl: ttl || 300,
        cfRecordId: cfResponse.result.id,
    };

    const dbResult = await createNewRecordInDB(env.DB, newRecord);

    if (!dbResult || !dbResult.success) {
        // 如果数据库写入失败，最好能回滚（删除刚创建的 CF 记录）
        // 这里为了简化，只返回错误
        return jsonResponse({ error: 'Failed to save record to database' }, 500);
    }

    return jsonResponse({ message: 'Record created successfully', record: cfResponse.result }, 201);
}

// PUT /api/user/records/:id - 更新一条 DNS 记录
export async function updateRecord(request, env) {
    const userId = request.user.userId;
    const recordId = request.params.id;
    const { name, type, value, ttl } = await request.json();

    // 1. 查找本地记录，确保它属于当前用户
    const record = await findRecordByIdAndUserId(env.DB, recordId, userId);
    if (!record) {
        return jsonResponse({ error: 'Record not found or you do not have permission' }, 404);
    }

    // 2. 获取域名信息
    const domain = await findDomainById(env.DB, record.domain_id);
    if (!domain) {
        return jsonResponse({ error: 'Associated domain not found' }, 404);
    }

    // 3. 更新 Cloudflare API
    const cfResponse = await updateCfDnsRecord(domain.cloudflare_zone_id, record.cloudflare_record_id, domain.provider_api_token, {
        type: type || record.type,
        name: `${name || record.name}.${domain.name}`,
        content: value || record.value,
        ttl: ttl || record.ttl,
    });

    if (!cfResponse.success) {
        return jsonResponse({ error: 'Failed to update record in Cloudflare', details: cfResponse.errors }, 500);
    }

    // 4. 更新本地数据库
    await updateRecordInDB(env.DB, recordId, {
        name: name || record.name,
        type: type || record.type,
        value: value || record.value,
        ttl: ttl || record.ttl,
        cfRecordId: cfResponse.result.id,
    });

    return jsonResponse({ message: 'Record updated successfully', record: cfResponse.result });
}

// DELETE /api/user/records/:id - 删除一条 DNS 记录
export async function deleteRecord(request, env) {
    const userId = request.user.userId;
    const recordId = request.params.id;

    // 1. 查找记录
    const record = await findRecordByIdAndUserId(env.DB, recordId, userId);
    if (!record) {
        return jsonResponse({ error: 'Record not found or you do not have permission' }, 404);
    }

    // 2. 获取域名信息
    const domain = await findDomainById(env.DB, record.domain_id);
    if (!domain) {
        return jsonResponse({ error: 'Associated domain not found' }, 404);
    }

    // 3. 从 Cloudflare API 删除
    const cfResponse = await deleteCfDnsRecord(domain.cloudflare_zone_id, record.cloudflare_record_id, domain.provider_api_token);

    // 即使 Cloudflare 上找不到记录，也继续删除本地记录
    if (!cfResponse.success && cfResponse.errors.some(e => e.code !== 81044)) { // 81044 = Record not found
         return jsonResponse({ error: 'Failed to delete record from Cloudflare', details: cfResponse.errors }, 500);
    }

    // 4. 从本地数据库删除
    await deleteRecordFromDB(env.DB, recordId);

    return jsonResponse({ message: 'Record deleted successfully' });
}
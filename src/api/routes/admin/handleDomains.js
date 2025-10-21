// src/handlers/admin/handleDomains.js

const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
});

// GET /api/admin/domains - 获取所有域名
export async function getAllDomains(request, env) {
    const query = `
        SELECT d.*, pa.name as provider_account_name
        FROM domains d
        JOIN provider_accounts pa ON d.provider_account_id = pa.id
    `;
    const { results } = await env.DB.prepare(query).all();
    return jsonResponse(results);
}

// POST /api/admin/domains - 添加新域名
export async function addDomain(request, env) {
    const { name, provider, provider_account_id, cloudflare_zone_id } = await request.json();

    if (!name || !provider || !provider_account_id || !cloudflare_zone_id) {
        return jsonResponse({ error: 'Missing required fields' }, 400);
    }

    const query = 'INSERT INTO domains (name, provider, provider_account_id, cloudflare_zone_id) VALUES (?, ?, ?, ?)';
    const result = await env.DB.prepare(query).bind(name, provider, provider_account_id, cloudflare_zone_id).run();

    if (result.success) {
        return jsonResponse({ message: 'Domain added successfully' }, 201);
    }
    return jsonResponse({ error: 'Failed to add domain' }, 500);
}

// DELETE /api/admin/domains/:id - 删除域名
export async function deleteDomain(request, env) {
    const domainId = request.params.id;
    // 注意：删除域名前，需要考虑如何处理该域名下已存在的 DNS 记录
    const query = 'DELETE FROM domains WHERE id = ?';
    const result = await env.DB.prepare(query).bind(domainId).run();

    if (result.success && result.meta.changes > 0) {
        return jsonResponse({ message: 'Domain deleted successfully' });
    }
    return jsonResponse({ error: 'Failed to delete domain or domain not found' }, 500);
}
// src/lib/database.js

// 辅助函数，用于简化 D1 查询
const exec = async (db, query) => {
    try {
        return await db.prepare(query).all();
    } catch (e) {
        // 在生产环境中，应该使用更完善的日志系统
        console.error("Database query failed:", e);
        return null;
    }
};

const run = async (db, query, params) => {
    try {
        return await db.prepare(query).bind(...params).run();
    } catch (e) {
        console.error("Database run failed:", e);
        return null;
    }
};


// --- User Queries ---
export const findUserByEmail = async (db, email) => {
    const results = await exec(db, `SELECT * FROM users WHERE email = '${email}' LIMIT 1`);
    return results?.results[0] ?? null;
};

export const findUserById = async (db, id) => {
    const results = await exec(db, `SELECT id, username, email, user_group, points, created_at FROM users WHERE id = ${id} LIMIT 1`);
    return results?.results[0] ?? null;
};

export const createUser = async (db, { username, email, hashedPassword }) => {
    const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    return await run(db, query, [username, email, hashedPassword]);
};

// --- DNS Record Queries ---
export const getRecordsByUserId = async (db, userId) => {
    const query = `
        SELECT r.*, d.name as domain_name
        FROM dns_records r
        JOIN domains d ON r.domain_id = d.id
        WHERE r.user_id = ${userId}
    `;
    const results = await exec(db, query);
    return results?.results ?? [];
};

export const findRecordByIdAndUserId = async (db, recordId, userId) => {
    const query = `SELECT * FROM dns_records WHERE id = ${recordId} AND user_id = ${userId} LIMIT 1`;
    const results = await exec(db, query);
    return results?.results[0] ?? null;
}

export const createNewRecordInDB = async (db, { userId, domainId, name, type, value, ttl, cfRecordId }) => {
    const query = 'INSERT INTO dns_records (user_id, domain_id, name, type, value, ttl, cloudflare_record_id) VALUES (?, ?, ?, ?, ?, ?, ?)';
    return await run(db, query, [userId, domainId, name, type, value, ttl, cfRecordId]);
};

export const updateRecordInDB = async (db, recordId, { name, type, value, ttl, cfRecordId }) => {
    const query = 'UPDATE dns_records SET name = ?, type = ?, value = ?, ttl = ?, cloudflare_record_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    return await run(db, query, [name, type, value, ttl, cfRecordId, recordId]);
}

export const deleteRecordFromDB = async (db, recordId) => {
    const query = 'DELETE FROM dns_records WHERE id = ?';
    return await run(db, query, [recordId]);
}

// --- Domain Queries ---
export const findDomainById = async (db, domainId) => {
    const query = `
        SELECT d.*, pa.api_token as provider_api_token
        FROM domains d
        JOIN provider_accounts pa ON d.provider_account_id = pa.id
        WHERE d.id = ${domainId} LIMIT 1
    `;
    const results = await exec(db, query);
    return results?.results[0] ?? null;
}
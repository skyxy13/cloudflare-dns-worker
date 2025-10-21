// src/handlers/admin/handleUsers.js

// 简化的响应助手函数
const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
});

// GET /api/admin/users - 获取所有用户
export async function getAllUsers(request, env) {
    const query = 'SELECT id, username, email, user_group, points, status, created_at FROM users';
    const { results } = await env.DB.prepare(query).all();
    return jsonResponse(results);
}

// GET /api/admin/users/:id - 获取单个用户
export async function getUserById(request, env) {
    const userId = request.params.id;
    const query = 'SELECT id, username, email, user_group, points, status, created_at, last_login FROM users WHERE id = ?';
    const user = await env.DB.prepare(query).bind(userId).first();

    if (!user) {
        return jsonResponse({ error: 'User not found' }, 404);
    }
    return jsonResponse(user);
}

// PUT /api/admin/users/:id - 更新用户
export async function updateUser(request, env) {
    const userId = request.params.id;
    const { user_group, points, status } = await request.json();

    // 构建动态查询
    const fields = [];
    const params = [];
    if (user_group) { fields.push('user_group = ?'); params.push(user_group); }
    if (points !== undefined) { fields.push('points = ?'); params.push(points); }
    if (status) { fields.push('status = ?'); params.push(status); }

    if (fields.length === 0) {
        return jsonResponse({ error: 'No fields to update' }, 400);
    }

    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    params.push(userId);

    const result = await env.DB.prepare(query).bind(...params).run();

    if (result.success) {
        return jsonResponse({ message: 'User updated successfully' });
    }
    return jsonResponse({ error: 'Failed to update user' }, 500);
}

// DELETE /api/admin/users/:id - 删除用户
export async function deleteUser(request, env) {
    const userId = request.params.id;

    // 建议：在删除用户前，先处理该用户的所有 DNS 记录
    // 1. 从 Cloudflare 删除该用户的所有记录
    // 2. 从本地数据库删除该用户的所有记录

    // 简化版：直接删除用户
    const query = 'DELETE FROM users WHERE id = ?';
    const result = await env.DB.prepare(query).bind(userId).run();

    if (result.success && result.meta.changes > 0) {
        return jsonResponse({ message: 'User deleted successfully' });
    } else if (result.meta.changes === 0) {
        return jsonResponse({ error: 'User not found' }, 404);
    }
    return jsonResponse({ error: 'Failed to delete user' }, 500);
}
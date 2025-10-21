// src/handlers/user/handleProfile.js

import { findUserById } from '../../api/lib/database';

// 简化的响应助手函数
const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
});

// GET /api/user/profile - 获取当前用户信息
export async function getProfile(request, env) {
    const userId = request.user.userId;
    const user = await findUserById(env.DB, userId);

    if (!user) {
        return jsonResponse({ error: 'User not found' }, 404);
    }

    // 不要返回敏感信息，如密码
    const { password, ...safeUser } = user;
    return jsonResponse(safeUser);
}

// PUT /api/user/profile - 更新用户信息
export async function updateProfile(request, env) {
    const userId = request.user.userId;
    const { username } = await request.json(); // 假设只允许更新用户名

    if (!username) {
        return jsonResponse({ error: 'Username is required' }, 400);
    }

    // 在 D1 中更新用户信息
    const query = 'UPDATE users SET username = ? WHERE id = ?';
    const result = await env.DB.prepare(query).bind(username, userId).run();

    if (result.success) {
        return jsonResponse({ message: 'Profile updated successfully' });
    } else {
        return jsonResponse({ error: 'Failed to update profile' }, 500);
    }
}

// POST /api/user/profile/change-password - 更改密码
export async function changePassword(request, env) {
    const userId = request.user.userId;
    const { oldPassword, newPassword } = await request.json();

    if (!oldPassword || !newPassword) {
        return jsonResponse({ error: 'Old and new passwords are required' }, 400);
    }

    // 1. 从数据库获取当前用户，包括密码哈希
    const userQuery = 'SELECT password FROM users WHERE id = ?';
    const user = await env.DB.prepare(userQuery).bind(userId).first();

    if (!user) {
        return jsonResponse({ error: 'User not found' }, 404);
    }

    // 2. 验证旧密码 (生产环境使用安全比较函数)
    const isOldPasswordCorrect = `${oldPassword}_hashed` === user.password; // 不安全的占位符
    if (!isOldPasswordCorrect) {
        return jsonResponse({ error: 'Incorrect old password' }, 403);
    }

    // 3. 哈希新密码 (生产环境使用安全哈希函数)
    const newHashedPassword = `${newPassword}_hashed`; // 不安全的占位符

    // 4. 更新数据库中的密码
    const updateQuery = 'UPDATE users SET password = ? WHERE id = ?';
    await env.DB.prepare(updateQuery).bind(newHashedPassword, userId).run();

    return jsonResponse({ message: 'Password changed successfully' });
}
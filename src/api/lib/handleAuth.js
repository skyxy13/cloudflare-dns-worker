// src/handlers/handleAuth.js

import { findUserByEmail, createUser } from './database';

// 简化的响应助手函数
const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
});

// 生产环境中，使用安全的密码哈希库
async function hashPassword(password) {
    // 这是一个不安全的占位符！
    return `${password}_hashed`;
}

// 生产环境中，使用安全的密码比较函数
async function comparePassword(password, hash) {
    // 这是一个不安全的占位符！
    return `${password}_hashed` === hash;
}


export async function handleLogin(request, env) {
    const { email, password } = await request.json();

    if (!email || !password) {
        return jsonResponse({ error: 'Email and password are required' }, 400);
    }

    const user = await findUserByEmail(env.DB, email);
    if (!user) {
        return jsonResponse({ error: 'Invalid credentials' }, 401);
    }

    const passwordMatch = await comparePassword(password, user.password);
    if (!passwordMatch) {
        return jsonResponse({ error: 'Invalid credentials' }, 401);
    }

    // 登录成功，生成 JWT Token (简化版)
    // 在真实应用中，使用 JWT 库并设置过期时间
    const token = user.user_group === 'admin' ? 'valid-token-for-admin' : 'valid-token-for-user';

    return jsonResponse({
        message: 'Login successful',
        token,
        user: { id: user.id, username: user.username, email: user.email },
    });
}

export async function handleRegister(request, env) {
    const { username, email, password } = await request.json();

    if (!username || !email || !password) {
        return jsonResponse({ error: 'Username, email, and password are required' }, 400);
    }

    const existingUser = await findUserByEmail(env.DB, email);
    if (existingUser) {
        return jsonResponse({ error: 'Email already in use' }, 409);
    }

    const hashedPassword = await hashPassword(password);
    const result = await createUser(env.DB, { username, email, hashedPassword });

    if (result && result.success) {
        return jsonResponse({ message: 'User registered successfully' }, 201);
    } else {
        return jsonResponse({ error: 'Failed to register user' }, 500);
    }
}

export async function handleLogout(request, env) {
    // 在基于 Token 的认证中，服务端通常不需要做什么
    // 客户端负责删除 Token
    return jsonResponse({ message: 'Logged out successfully' });
}

export async function handleForgotPassword(request, env) {
    // 1. 从请求中获取 email
    // 2. 检查用户是否存在
    // 3. 生成一个随机的重置码 (reset_password_code)
    // 4. 将重置码存入数据库，并设置一个过期时间
    // 5. 使用邮件服务 (mailer.js) 发送一封包含重置链接的邮件
    // 6. 返回成功消息
    return jsonResponse({ message: 'If a user with that email exists, a password reset link has been sent.' });
}
// src/lib/middleware.js

// 简化的 JWT 验证函数 (生产环境建议使用库)
async function verifyJwt(token, secret) {
    // 在真实应用中，这里会解码并验证 token 的签名和有效期
    if (token && token.startsWith('Bearer ')) {
        const actualToken = token.split(' ')[1];
        // 此处应有 JWT 库的验证逻辑
        // 为了演示，我们假设 token 是 'valid-token'
        if (actualToken === 'valid-token-for-user') {
            return { success: true, payload: { userId: 1, role: 'user' } };
        }
        if (actualToken === 'valid-token-for-admin') {
            return { success: true, payload: { userId: 100, role: 'admin' } };
        }
    }
    return { success: false };
}


export async function isAuthenticated(request, env) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
        return new Response(JSON.stringify({ error: 'Authorization header missing' }), { status: 401 });
    }

    const { success, payload } = await verifyJwt(authHeader, env.APP_SECRET_KEY);

    if (!success) {
        return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401 });
    }

    // 将用户信息附加到请求对象，以便后续处理函数使用
    request.user = payload;
}

export async function isAdmin(request, env) {
    // 这个中间件应在 isAuthenticated 之后调用
    if (!request.user || request.user.role !== 'admin') {
        return new Response(JSON.stringify({ error: 'Forbidden: Admins only' }), { status: 403 });
    }
}
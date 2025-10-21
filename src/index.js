// src/index.js

import { Router } from 'itty-router';
import apiRouter from './api/routes'; // 导入我们之前创建的 API 路由器

// 导入前端文件内容
import { loginHtml, registerHtml, dashboardHtml } from './frontend/html';
import { styleCss } from './frontend/css';
import { mainJs } from './frontend/js';

// 创建主路由器
const router = Router();

// --- API 路由 ---
// 将所有 /api/* 的请求都转发给 API 路由器处理
router.all('/api/*', apiRouter.handle);

// --- 前端静态文件路由 ---
router.get('/', () => {
    // 访问根目录时，重定向到登录页面
    return Response.redirect(`${new URL(request.url).origin}/login.html`, 302);
});

router.get('/login.html', () => new Response(loginHtml, {
    headers: { 'Content-Type': 'text/html;charset=UTF-8' },
}));

router.get('/register.html', () => new Response(registerHtml, {
    headers: { 'Content-Type': 'text/html;charset=UTF-8' },
}));

// 需要登录才能访问的页面
router.get('/user/dashboard.html', (request, env) => {
    // 在真实应用中，这里应该有一个中间件来验证 cookie 或 token
    // 为简化起见，我们直接提供页面，由前端 JS 负责检查 token
    return new Response(dashboardHtml, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' },
    });
});


// --- 静态资源路由 (CSS, JS) ---
router.get('/assets/css/style.css', () => new Response(styleCss, {
    headers: { 'Content-Type': 'text/css;charset=UTF-8' },
}));

router.get('/assets/js/main.js', () => new Response(mainJs, {
    headers: { 'Content-Type': 'application/javascript;charset=UTF-8' },
}));


// --- 404 处理 ---
// 如果以上路由都未匹配，则返回 404
router.all('*', () => new Response('Not Found', { status: 404 }));

// Worker 的 fetch 事件处理器
export default {
    async fetch(request, env, ctx) {
        return router.handle(request, env, ctx);
    },
};
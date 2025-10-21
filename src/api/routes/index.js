// src/routes/index.js

import { Router } from 'itty-router';
import { authRouter } from './auth';
import { userRouter } from './user';
import { adminRouter } from './admin';

const router = Router({ base: '/api' });

// 注册各个模块的路由
router.all('/auth/*', authRouter.handle);
router.all('/user/*', userRouter.handle);
router.all('/admin/*', adminRouter.handle);

// 全局 404 处理
router.all('*', () => new Response(JSON.stringify({ error: 'Not Found' }), {
  status: 404,
  headers: { 'Content-Type': 'application/json' },
}));

export default router;
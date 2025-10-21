// src/routes/user/index.js

import { Router } from 'itty-router';
import { recordsRouter } from './records';
import { profileRouter } from './profile';
import { isAuthenticated } from '../../lib/middleware'; // 引入认证中间件

const router = Router({ base: '/api/user' });

// 应用认证中间件，所有用户路由都需要登录后才能访问
router.all('*', isAuthenticated);

router.all('/records/*', recordsRouter.handle);
router.all('/profile/*', profileRouter.handle);

export { router as userRouter };
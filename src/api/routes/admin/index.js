// src/routes/admin/index.js

import { Router } from 'itty-router';
import { usersRouter } from './users';
import { domainsRouter } from './domains';
import { settingsRouter } from './settings';
import { isAuthenticated, isAdmin } from '../../api/lib/middleware'; // 引入中间件

const router = Router({ base: '/api/admin' });

// 应用中间件，所有管理路由都需要管理员权限
router.all('*', isAuthenticated, isAdmin);

// 注册管理模块的路由
router.all('/users/*', usersRouter.handle);
router.all('/domains/*', domainsRouter.handle);
router.all('/settings/*', settingsRouter.handle);


export { router as adminRouter };
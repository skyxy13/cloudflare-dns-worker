// src/routes/auth.js

import { Router } from 'itty-router';
// 导入处理函数 (我们将在下一步创建这些文件)
import { handleLogin, handleRegister, handleLogout, handleForgotPassword } from '../handlers/handleAuth';

const router = Router({ base: '/api/auth' });

router.post('/login', handleLogin);
router.post('/register', handleRegister);
router.post('/logout', handleLogout);
router.post('/forgot-password', handleForgotPassword);
// 可以继续添加如 /verify-email, /reset-password 等路由

export { router as authRouter };
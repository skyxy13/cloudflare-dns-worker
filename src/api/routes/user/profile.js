// src/routes/user/profile.js

import { Router } from 'itty-router';
// 导入处理函数
import { getProfile, updateProfile, changePassword } from '../../handlers/user/handleProfile';

const router = Router({ base: '/api/user/profile' });

router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/change-password', changePassword);

export { router as profileRouter };
// src/routes/admin/users.js

import { Router } from 'itty-router';
import { getAllUsers, getUserById, updateUser, deleteUser } from '../../handlers/admin/handleUsers';

const router = Router({ base: '/api/admin/users' });

router.get('/', getAllUsers);         // 获取所有用户列表
router.get('/:id', getUserById);      // 获取单个用户的详细信息
router.put('/:id', updateUser);       // 更新用户信息 (e.g., user group, points)
router.delete('/:id', deleteUser);    // 删除用户

export { router as usersRouter };
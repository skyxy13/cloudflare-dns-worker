// src/routes/user/records.js

import { Router } from 'itty-router';
// 导入处理函数
import { getRecords, createRecord, updateRecord, deleteRecord } from '../../handlers/user/handleRecords';

const router = Router({ base: '/api/user/records' });

router.get('/', getRecords);          // 获取用户的所有记录
router.post('/', createRecord);       // 创建新记录
router.put('/:id', updateRecord);     // 更新指定 ID 的记录
router.delete('/:id', deleteRecord);  // 删除指定 ID 的记录

export { router as recordsRouter };
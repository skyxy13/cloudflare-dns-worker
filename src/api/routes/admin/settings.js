// src/routes/admin/settings.js

import { Router } from 'itty-router';
// 假设有对应的处理器
// import { getSettings, updateSettings } from '../../handlers/admin/handleSettings';

const router = Router({ base: '/api/admin/settings' });

// router.get('/', getSettings);
// router.post('/', updateSettings);

// 暂时保留为空，您可以根据需要实现
router.get('/', (req, env) => new Response(JSON.stringify({ message: 'Settings endpoint is not yet implemented.' })));

export { router as settingsRouter };
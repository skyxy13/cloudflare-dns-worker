// src/routes/admin/domains.js

import { Router } from 'itty-router';
import { getAllDomains, addDomain, deleteDomain } from './handleDomains';

const router = Router({ base: '/api/admin/domains' });

router.get('/', getAllDomains);
router.post('/', addDomain);
router.delete('/:id', deleteDomain);

export { router as domainsRouter };
import { Router } from 'express';
import { createAdvisory, getAdvisories, getAdvisoryById } from '../controllers/advisoryController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/generate', createAdvisory);
router.get('/history', getAdvisories);
router.get('/:id', getAdvisoryById);

export default router;

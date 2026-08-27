import { Router } from 'express';
import { getFields, createField } from '../controllers/fieldsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getFields);
router.post('/', createField);

export default router;

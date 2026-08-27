import { Router } from 'express';
import multer from 'multer';
import { diagnoseImage, getDiagnostics } from '../controllers/diagnoseController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Configure multer memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

router.use(requireAuth);

// Router endpoints
router.post('/image', upload.single('image'), diagnoseImage);
router.get('/history', getDiagnostics);

export default router;

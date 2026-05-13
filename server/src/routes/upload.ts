import { Router } from 'express';
import { upload, uploadController } from '../controllers/uploadController.js';

const router: Router = Router();

router.post('/', upload.single('file'), uploadController);

export default router;

import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';

const router: Router = Router();

router.post('/', chatController);

export default router;

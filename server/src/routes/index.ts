import { Router } from 'express';
import chatRouter from './chat.js';
import uploadRouter from './upload.js';
import conversationsRouter from './conversations.js';

const router: Router = Router();

router.use('/chat', chatRouter);
router.use('/upload', uploadRouter);
router.use('/conversations', conversationsRouter);

export default router;

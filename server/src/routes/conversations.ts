import { Router } from 'express';
import {
  listConversations,
  createConversation,
  updateConversation,
  deleteConversation,
  addMessage,
} from '../controllers/conversationController.js';

const router: Router = Router();

router.get('/', listConversations);
router.post('/', createConversation);
router.put('/:id', updateConversation);
router.delete('/:id', deleteConversation);
router.post('/:id/messages', addMessage);

export default router;

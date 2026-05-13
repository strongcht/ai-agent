import type { Request, Response } from 'express';
import { conversationService } from '../services/conversationService.js';
import type { AddMessageInput } from '../services/conversationService.js';

export async function listConversations(_req: Request, res: Response): Promise<void> {
  const conversations = await conversationService.list();
  res.json({
    success: true,
    data: conversations.map((c) => ({
      id: c.id,
      title: c.title,
      messages: c.messages.map((m) => ({ role: m.role, content: m.content })),
      createdAt: c.createdAt.getTime(),
      updatedAt: c.updatedAt.getTime(),
    })),
  });
}

export async function createConversation(req: Request, res: Response): Promise<void> {
  const title = req.body?.title as string | undefined;
  const conversation = await conversationService.create({ title });
  res.status(201).json({
    success: true,
    data: {
      id: conversation.id,
      title: conversation.title,
      messages: [],
      createdAt: conversation.createdAt.getTime(),
      updatedAt: conversation.updatedAt.getTime(),
    },
  });
}

export async function updateConversation(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;
  const title = req.body?.title as string | undefined;
  if (!title || !title.trim()) {
    res.status(400).json({ success: false, error: 'Title is required' });
    return;
  }
  await conversationService.updateTitle(id, title.trim());
  res.json({ success: true });
}

export async function deleteConversation(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;
  await conversationService.delete(id);
  res.json({ success: true });
}

export async function addMessage(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;
  const role = req.body?.role as string | undefined;
  const content = req.body?.content as string | undefined;

  const conversation = await conversationService.getById(id);
  if (!conversation) {
    res.status(404).json({ success: false, error: 'Conversation not found' });
    return;
  }

  // Update title based on first user message
  const isFirstMessage = conversation.messages.length === 0;
  if (isFirstMessage && role === 'user') {
    const shortTitle = String(content).slice(0, 30);
    await conversationService.updateTitle(id, shortTitle + (String(content).length > 30 ? '...' : ''));
  }

  const message = await conversationService.addMessage(id, {
    role: role as AddMessageInput['role'],
    content: typeof content === 'string' ? content : JSON.stringify(content),
  });

  res.status(201).json({
    success: true,
    data: { role: message.role, content: message.content },
  });
}

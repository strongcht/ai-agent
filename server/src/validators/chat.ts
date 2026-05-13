import { z } from 'zod';

const contentPartSchema = z.object({
  type: z.enum(['text', 'image_url']),
  text: z.string().optional(),
  image_url: z.object({ url: z.string() }).optional(),
});

const messageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.union([z.string().min(0), z.array(contentPartSchema)]),
});

export const chatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(100),
  model: z.enum(['deepseek-v4-pro', 'deepseek-v4-flash']).optional(),
  maxTokens: z.number().int().min(1).max(8192).optional(),
  temperature: z.number().min(0).max(2).optional(),
});

export type ValidatedChatRequest = z.infer<typeof chatRequestSchema>;

import { z } from 'zod';

export const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant', 'system']),
        content: z.string().min(0),
      }),
    )
    .min(1)
    .max(100),
  model: z.enum(['deepseek-v4-pro', 'deepseek-v4-flash']).optional(),
  maxTokens: z.number().int().min(1).max(8192).optional(),
  temperature: z.number().min(0).max(2).optional(),
});

export type ValidatedChatRequest = z.infer<typeof chatRequestSchema>;

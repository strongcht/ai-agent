import type { ChatMessage } from 'shared';

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type DeepSeekModel = 'deepseek-v4-pro' | 'deepseek-v4-flash';

export interface ChatSettings {
  model: DeepSeekModel;
  maxTokens: number;
  temperature: number;
  systemPrompt: string;
}

import type { DeepSeekModel } from '../types/chat';

export const MODEL_OPTIONS: { value: DeepSeekModel; label: string; description: string }[] = [
  { value: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro', description: '旗舰模型，最强推理能力' },
  { value: 'deepseek-v4-flash', label: 'DeepSeek V4 Flash', description: '快速模型，响应更快' },
];

export const DEFAULT_SYSTEM_PROMPT = '你是一个有帮助的 AI 助手，请用简洁清晰的中文回答问题。';

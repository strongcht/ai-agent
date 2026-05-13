import OpenAI from 'openai';
import { config } from '../config/index.js';
import type { SSEChunk } from '../types/index.js';

const client = new OpenAI({
  apiKey: config.deepseek.apiKey,
  baseURL: config.deepseek.baseUrl,
});

type MessageContent = string | Array<{ type: 'text' | 'image_url'; text?: string; image_url?: { url: string } }>;

interface StreamOptions {
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: MessageContent }>;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  onChunk: (chunk: SSEChunk) => void;
}

export async function streamChat(options: StreamOptions): Promise<void> {
  const { messages, model, maxTokens, temperature, onChunk } = options;

  const stream = await client.chat.completions.create({
    model: model ?? config.deepseek.defaultModel,
    messages: messages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
    max_tokens: maxTokens ?? 4096,
    temperature: temperature ?? 0.7,
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      onChunk({ type: 'text', content: delta });
    }

    if (chunk.choices[0]?.finish_reason) {
      onChunk({
        type: 'stop',
        stopReason: chunk.choices[0].finish_reason,
      });
    }
  }
}

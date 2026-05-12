import OpenAI from 'openai';
import { config } from '../config/index.js';
import type { SSEChunk } from '../types/index.js';

const client = new OpenAI({
  apiKey: config.deepseek.apiKey,
  baseURL: config.deepseek.baseUrl,
});

interface StreamOptions {
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  onChunk: (chunk: SSEChunk) => void;
}

export async function streamChat(options: StreamOptions): Promise<void> {
  const { messages, model, maxTokens, temperature, onChunk } = options;

  const stream = await client.chat.completions.create({
    model: model ?? config.deepseek.defaultModel,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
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

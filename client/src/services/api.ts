import axios from 'axios';
import type { ChatRequest, SSEChunk } from 'shared';

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
});

export async function* streamChat(request: ChatRequest): AsyncGenerator<SSEChunk> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    yield { type: 'error', message: error.error ?? `HTTP ${response.status}` };
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    yield { type: 'error', message: 'No response body' };
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;

      const payload = trimmed.slice(6);
      if (payload === '[DONE]') {
        yield { type: 'stop', stopReason: 'stop' };
        return;
      }

      try {
        const chunk: SSEChunk = JSON.parse(payload);
        yield chunk;
      } catch {
        // skip malformed chunks
      }
    }
  }
}

export default api;

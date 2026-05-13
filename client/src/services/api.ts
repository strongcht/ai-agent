import axios from 'axios';
import type { ChatRequest, SSEChunk, UploadResponse } from 'shared';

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

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<UploadResponse>('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// Conversation API
import type { Conversation } from '../types/chat';

interface ApiListResponse {
  success: boolean;
  data: Conversation[];
}

interface ApiConversationResponse {
  success: boolean;
  data: Conversation;
}

export async function fetchConversations(): Promise<Conversation[]> {
  const { data } = await api.get<ApiListResponse>('/conversations');
  return data.data;
}

export async function createConversationApi(title?: string): Promise<Conversation> {
  const { data } = await api.post<ApiConversationResponse>('/conversations', { title });
  return data.data;
}

export async function updateConversationApi(id: string, title: string): Promise<void> {
  await api.put(`/conversations/${id}`, { title });
}

export async function deleteConversationApi(id: string): Promise<void> {
  await api.delete(`/conversations/${id}`);
}

export async function addMessageApi(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string,
): Promise<void> {
  await api.post(`/conversations/${conversationId}/messages`, { role, content });
}

export default api;

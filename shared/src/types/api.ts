export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface SSEChunk {
  type: 'text' | 'stop' | 'error';
  content?: string;
  stopReason?: string;
  message?: string;
}

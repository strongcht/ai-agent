import { useState, useCallback, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import { useSettingsStore } from '../stores/settingsStore';
import { streamChat } from '../services/api';

export function useChat() {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const activeConversation = useChatStore((s) => s.activeConversation());
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const addMessage = useChatStore((s) => s.addMessage);
  const appendToLastMessage = useChatStore((s) => s.appendToLastMessage);
  const settings = useSettingsStore((s) => s.settings);

  const sendMessage = useCallback(
    async (content: string) => {
      const conversationId = activeConversationId ?? createConversation();
      addMessage(conversationId, 'user', content);
      addMessage(conversationId, 'assistant', '');

      setIsStreaming(true);
      abortRef.current = new AbortController();

      try {
        const messages = [
          { role: 'system' as const, content: settings.systemPrompt },
          ...(activeConversation?.messages ?? []),
          { role: 'user' as const, content },
        ];

        for await (const chunk of streamChat({
          messages,
          model: settings.model,
          maxTokens: settings.maxTokens,
          temperature: settings.temperature,
        })) {
          if (chunk.type === 'text' && chunk.content) {
            appendToLastMessage(conversationId, chunk.content);
          } else if (chunk.type === 'error') {
            appendToLastMessage(conversationId, `\n\n❌ 错误: ${chunk.message}`);
          }
        }
      } catch {
        appendToLastMessage(conversationId, '\n\n❌ 请求失败，请检查网络连接');
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [
      activeConversationId,
      activeConversation,
      settings,
      createConversation,
      addMessage,
      appendToLastMessage,
    ],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return { isStreaming, sendMessage, stopStreaming };
}

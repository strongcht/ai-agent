import { useState, useCallback } from 'react';
import type { UploadFile } from 'antd';
import { useChatStore } from '../stores/chatStore';
import { useSettingsStore } from '../stores/settingsStore';
import { streamChat, uploadFile } from '../services/api';
import type { ChatMessageContent } from 'shared';

export function useChat() {
  const [isStreaming, setIsStreaming] = useState(false);

  const activeConversation = useChatStore((s) => s.activeConversation());
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const addMessage = useChatStore((s) => s.addMessage);
  const appendToLastMessage = useChatStore((s) => s.appendToLastMessage);
  const settings = useSettingsStore((s) => s.settings);

  const sendMessage = useCallback(
    async (text: string, files: UploadFile[]) => {
      const conversationId = activeConversationId ?? (await createConversation());

      // Build user message content
      let userContent: string | ChatMessageContent[];
      if (files.length > 0) {
        const parts: ChatMessageContent[] = [];
        if (text.trim()) {
          parts.push({ type: 'text', text: text.trim() });
        }

        for (const file of files) {
          const originFile = file.originFileObj as File | undefined;
          if (!originFile) continue;

          try {
            const result = await uploadFile(originFile);
            if (result.success && result.data) {
              if (originFile.type.startsWith('image/')) {
                parts.push({ type: 'image_url', image_url: { url: result.data.url } });
              } else {
                parts.push({
                  type: 'text',
                  text: `\n[文件: ${result.data.filename} (${result.data.url})]`,
                });
              }
            }
          } catch {
            parts.push({ type: 'text', text: `\n[文件上传失败: ${file.name}]` });
          }
        }
        userContent = parts;
      } else {
        userContent = text;
      }

      addMessage(conversationId, 'user', userContent);
      addMessage(conversationId, 'assistant', '');

      setIsStreaming(true);

      try {
        const messages = [
          { role: 'system' as const, content: settings.systemPrompt },
          ...(activeConversation?.messages ?? []),
          { role: 'user' as const, content: userContent },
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
    setIsStreaming(false);
  }, []);

  return { isStreaming, sendMessage, stopStreaming };
}

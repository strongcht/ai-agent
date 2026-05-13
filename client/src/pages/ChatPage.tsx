import { useEffect, useRef } from 'react';
import { Empty } from 'antd';
import { useChatStore } from '../stores/chatStore';
import { useChat } from '../hooks/useChat';
import { ChatBubble } from '../components/chat/ChatBubble';
import { ChatInput } from '../components/chat/ChatInput';

export function ChatPage() {
  const activeConversation = useChatStore((s) => s.activeConversation());
  const conversations = useChatStore((s) => s.conversations);
  const createConversation = useChatStore((s) => s.createConversation);
  const { isStreaming, sendMessage, stopStreaming } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeConversation?.messages]);

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <Empty description="还没有对话，开始一个新的对话吧">
          <button
            className="ant-btn ant-btn-primary"
            onClick={createConversation}
          >
            开始对话
          </button>
        </Empty>
      </div>
    );
  }

  if (!activeConversation) {
    return (
      <div className="flex items-center justify-center h-full">
        <Empty description="选择或创建一个对话" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">
        {activeConversation.messages
          .filter((msg): msg is typeof msg & { role: 'user' | 'assistant' } => msg.role !== 'system')
          .map((msg, i) => (
          <ChatBubble
            key={i}
            role={msg.role}
            content={msg.content}
            isStreaming={
              isStreaming &&
              i === activeConversation.messages.length - 1 &&
              msg.role === 'assistant'
            }
          />
        ))}
      </div>
      <div className="flex-shrink-0">
        <ChatInput onSend={sendMessage} isStreaming={isStreaming} onStop={stopStreaming} />
      </div>
    </div>
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation } from '../types/chat';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  activeConversation: () => Conversation | undefined;

  createConversation: () => string;
  deleteConversation: (id: string) => void;
  setActiveConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
  addMessage: (conversationId: string, role: 'user' | 'assistant', content: string) => void;
  appendToLastMessage: (conversationId: string, content: string) => void;
  clearConversations: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,

      activeConversation: () => {
        const { conversations, activeConversationId } = get();
        return conversations.find((c) => c.id === activeConversationId);
      },

      createConversation: () => {
        const id = generateId();
        const conversation: Conversation = {
          id,
          title: '新对话',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          conversations: [conversation, ...state.conversations],
          activeConversationId: id,
        }));
        return id;
      },

      deleteConversation: (id) => {
        set((state) => {
          const filtered = state.conversations.filter((c) => c.id !== id);
          return {
            conversations: filtered,
            activeConversationId:
              state.activeConversationId === id
                ? filtered[0]?.id ?? null
                : state.activeConversationId,
          };
        });
      },

      setActiveConversation: (id) => set({ activeConversationId: id }),

      updateConversationTitle: (id, title) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, title, updatedAt: Date.now() } : c,
          ),
        }));
      },

      addMessage: (conversationId, role, content) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, { role, content }],
                  updatedAt: Date.now(),
                  title:
                    c.messages.length === 0 && role === 'user'
                      ? content.slice(0, 30) + (content.length > 30 ? '...' : '')
                      : c.title,
                }
              : c,
          ),
        }));
      },

      appendToLastMessage: (conversationId, content) => {
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== conversationId || c.messages.length === 0) return c;
            const messages = [...c.messages];
            const last = messages[messages.length - 1];
            messages[messages.length - 1] = {
              ...last,
              content: last.content + content,
            };
            return { ...c, messages, updatedAt: Date.now() };
          }),
        }));
      },

      clearConversations: () =>
        set({ conversations: [], activeConversationId: null }),
    }),
    {
      name: 'ai-agent-chat',
      partialize: (state) => ({ conversations: state.conversations }),
    },
  ),
);

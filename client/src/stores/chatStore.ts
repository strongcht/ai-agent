import { create } from 'zustand';
import type { Conversation } from '../types/chat';
import type { ChatMessageContent } from 'shared';
import {
  fetchConversations,
  createConversationApi,
  updateConversationApi,
  deleteConversationApi,
} from '../services/api';

function getContentText(content: string | ChatMessageContent[]): string {
  if (typeof content === 'string') return content;
  const textPart = content.find((c) => c.type === 'text');
  return textPart?.text ?? '';
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  loading: boolean;
  activeConversation: () => Conversation | undefined;

  loadConversations: () => Promise<void>;
  createConversation: () => Promise<string>;
  deleteConversation: (id: string) => Promise<void>;
  setActiveConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => Promise<void>;
  addMessage: (conversationId: string, role: 'user' | 'assistant', content: string | ChatMessageContent[]) => void;
  appendToLastMessage: (conversationId: string, text: string) => void;
}

export const useChatStore = create<ChatState>()(
  (set, get) => ({
    conversations: [],
    activeConversationId: null,
    loading: false,

    activeConversation: () => {
      const { conversations, activeConversationId } = get();
      return conversations.find((c) => c.id === activeConversationId);
    },

    loadConversations: async () => {
      set({ loading: true });
      try {
        const conversations = await fetchConversations();
        set({
          conversations,
          activeConversationId: conversations[0]?.id ?? null,
          loading: false,
        });
      } catch {
        set({ loading: false });
      }
    },

    createConversation: async () => {
      try {
        const conversation = await createConversationApi();
        set((state) => ({
          conversations: [conversation, ...state.conversations],
          activeConversationId: conversation.id,
        }));
        return conversation.id;
      } catch {
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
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
      }
    },

    deleteConversation: async (id) => {
      try {
        await deleteConversationApi(id);
      } catch {
        // proceed with local delete even if API fails
      }
      set((state) => {
        const filtered = state.conversations.filter((c) => c.id !== id);
        return {
          conversations: filtered,
          activeConversationId:
            state.activeConversationId === id ? filtered[0]?.id ?? null : state.activeConversationId,
        };
      });
    },

    setActiveConversation: (id) => set({ activeConversationId: id }),

    updateConversationTitle: async (id, title) => {
      try {
        await updateConversationApi(id, title);
      } catch {
        // proceed with local update
      }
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
                    ? getContentText(content).slice(0, 30) +
                      (getContentText(content).length > 30 ? '...' : '')
                    : c.title,
              }
            : c,
        ),
      }));
    },

    appendToLastMessage: (conversationId, text) => {
      set((state) => ({
        conversations: state.conversations.map((c) => {
          if (c.id !== conversationId || c.messages.length === 0) return c;
          const messages = [...c.messages];
          const last = messages[messages.length - 1];
          messages[messages.length - 1] = {
            ...last,
            content: typeof last.content === 'string' ? last.content + text : last.content,
          } as typeof last;
          return { ...c, messages, updatedAt: Date.now() };
        }),
      }));
    },
  }),
);

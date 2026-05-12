import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChatSettings } from '../types/chat';

const DEFAULT_SETTINGS: ChatSettings = {
  model: 'deepseek-v4-pro',
  maxTokens: 4096,
  temperature: 0.7,
  systemPrompt: '你是一个有帮助的 AI 助手，请用简洁清晰的中文回答问题。',
};

interface SettingsState {
  settings: ChatSettings;
  updateSettings: (partial: Partial<ChatSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      updateSettings: (partial) =>
        set((state) => ({ settings: { ...state.settings, ...partial } })),
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    { name: 'ai-agent-settings' },
  ),
);

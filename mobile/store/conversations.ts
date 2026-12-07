import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ChatMessage } from '@/types';

const MAX_PER_PLACE = 40;

interface ConversationsState {
  byPlace: Record<string, ChatMessage[]>;
  append: (placeId: string, m: ChatMessage) => void;
  clear: (placeId: string) => void;
  clearAll: () => void;
}

/** Persisted so "Reopen AI guide" restores the previous conversation, even offline. */
export const useConversations = create<ConversationsState>()(
  persist(
    (set) => ({
      byPlace: {},
      append: (placeId, m) =>
        set((s) => ({ byPlace: { ...s.byPlace, [placeId]: [...(s.byPlace[placeId] ?? []), m].slice(-MAX_PER_PLACE) } })),
      clear: (placeId) => set((s) => { const { [placeId]: _, ...rest } = s.byPlace; return { byPlace: rest }; }),
      clearAll: () => set({ byPlace: {} }),
    }),
    { name: 'exploremate.conversations.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

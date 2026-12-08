import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PACKING_DEFAULT } from '@/constants/toolkit';

interface Item { id: string; label: string; done: boolean }
interface PackingState { items: Item[]; toggle: (id: string) => void; add: (label: string) => void; remove: (id: string) => void; reset: () => void }
const seed = (): Item[] => PACKING_DEFAULT.map((label, i) => ({ id: `d${i}`, label, done: false }));

export const usePacking = create<PackingState>()(persist((set) => ({
  items: seed(),
  toggle: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })),
  add: (label) => set((s) => ({ items: [...s.items, { id: `u${Date.now().toString(36)}`, label: label.trim().slice(0, 60), done: false }] })),
  remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
  reset: () => set({ items: seed() }),
}), { name: 'tripzen.packing.v1', storage: createJSONStorage(() => AsyncStorage) }));

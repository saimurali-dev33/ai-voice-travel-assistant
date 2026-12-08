import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Place } from '@/types';

export type ExpenseCategory = 'food' | 'stay' | 'transport' | 'tickets' | 'shopping' | 'other';
export interface Visit { place: Place; at: number }
export interface JournalEntry { id: string; text: string; placeName?: string; at: number }
export interface Expense { id: string; amount: number; category: ExpenseCategory; note: string; at: number }

interface JourneyState {
  visited: Visit[]; journal: JournalEntry[]; expenses: Expense[]; budget: number;
  toggleVisited: (p: Place) => void; isVisited: (id: string) => boolean;
  addEntry: (text: string, placeName?: string) => void; removeEntry: (id: string) => void;
  addExpense: (amount: number, category: ExpenseCategory, note: string) => void; removeExpense: (id: string) => void;
  setBudget: (n: number) => void; clearExpenses: () => void;
}
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Visited places, journal and expenses: all kept on this device. */
export const useJourney = create<JourneyState>()(persist((set, get) => ({
  visited: [], journal: [], expenses: [], budget: 0,
  toggleVisited: (p) => set((s) => (s.visited.some((v) => v.place.id === p.id) ? { visited: s.visited.filter((v) => v.place.id !== p.id) } : { visited: [{ place: p, at: Date.now() }, ...s.visited] })),
  isVisited: (id) => get().visited.some((v) => v.place.id === id),
  addEntry: (text, placeName) => set((s) => ({ journal: [{ id: uid(), text: text.trim().slice(0, 1000), placeName, at: Date.now() }, ...s.journal].slice(0, 500) })),
  removeEntry: (id) => set((s) => ({ journal: s.journal.filter((e) => e.id !== id) })),
  addExpense: (amount, category, note) => set((s) => ({ expenses: [{ id: uid(), amount, category, note: note.trim().slice(0, 60), at: Date.now() }, ...s.expenses].slice(0, 1000) })),
  removeExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) })),
  setBudget: (n) => set({ budget: Math.max(0, n) }),
  clearExpenses: () => set({ expenses: [] }),
}), { name: 'tripzen.journey.v1', storage: createJSONStorage(() => AsyncStorage) }));

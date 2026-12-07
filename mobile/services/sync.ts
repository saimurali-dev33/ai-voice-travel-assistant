import { apiFetch } from './api';
import type { Place, RecentPlaceRecord, SavedPlaceRecord } from '@/types';

/**
 * Supabase (via the backend) is the system of record for saved/recent places and preferences.
 * Local AsyncStorage is only an offline cache; every call here is best-effort and never blocks the UI.
 */
export const sync = {
  async pull(): Promise<{ saved: SavedPlaceRecord[]; recent: RecentPlaceRecord[] } | null> {
    try {
      const [s, r] = await Promise.all([
        apiFetch<{ items: { place: Place; at: number }[] }>('/api/saved?kind=saved', { retries: 1 }),
        apiFetch<{ items: { place: Place; at: number }[] }>('/api/saved?kind=recent', { retries: 1 }),
      ]);
      return {
        saved: s.items.map((i) => ({ place: i.place, savedAt: i.at })),
        recent: r.items.map((i) => ({ place: i.place, exploredAt: i.at })),
      };
    } catch { return null; }
  },
  save: (p: Place) => apiFetch('/api/saved?kind=saved', { method: 'POST', body: { place: p } }).catch(() => {}),
  unsave: (id: string) => apiFetch(`/api/saved?kind=saved&id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {}),
  recent: (p: Place) => apiFetch('/api/saved?kind=recent', { method: 'POST', body: { place: p } }).catch(() => {}),
  clearAll: () => Promise.all([
    apiFetch('/api/saved?kind=saved', { method: 'DELETE' }).catch(() => {}),
    apiFetch('/api/saved?kind=recent', { method: 'DELETE' }).catch(() => {}),
  ]),
  prefs: (b: { language: string; theme: string; voiceId: string | null; speechRate: number }) =>
    apiFetch('/api/preferences', { method: 'POST', body: b }).catch(() => {}),
};

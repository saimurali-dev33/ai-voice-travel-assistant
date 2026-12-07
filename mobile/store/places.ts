import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sync } from '@/services/sync';
import type { Place, RecentPlaceRecord, SavedPlaceRecord } from '@/types';

const MAX_RECENT = 30;

interface PlacesState {
  saved: SavedPlaceRecord[];
  recent: RecentPlaceRecord[];
  /** In-memory lookup so route params only need an id. Persisted places are merged in on read. */
  session: Record<string, Place>;
  remember: (p: Place) => void;
  getPlace: (id: string) => Place | undefined;
  toggleSaved: (p: Place) => void;
  isSaved: (id: string) => boolean;
  removeSaved: (id: string) => void;
  addRecent: (p: Place) => void;
  clearAll: () => void;
  /** Supabase is the source of truth: replace the local cache with the cloud copy when reachable. */
  hydrateFromCloud: () => Promise<void>;
}

export const usePlaces = create<PlacesState>()(
  persist(
    (set, get) => ({
      saved: [],
      recent: [],
      session: {},
      remember: (p) => set((s) => ({ session: { ...s.session, [p.id]: p } })),
      getPlace: (id) =>
        get().session[id] ??
        get().saved.find((r) => r.place.id === id)?.place ??
        get().recent.find((r) => r.place.id === id)?.place,
      toggleSaved: (p) => {
        get().saved.some((r) => r.place.id === p.id) ? sync.unsave(p.id) : sync.save(p);
        set((s) =>
          s.saved.some((r) => r.place.id === p.id)
            ? { saved: s.saved.filter((r) => r.place.id !== p.id) }
            : { saved: [{ place: p, savedAt: Date.now() }, ...s.saved] },
        );
      },
      isSaved: (id) => get().saved.some((r) => r.place.id === id),
      removeSaved: (id) => { sync.unsave(id); set((s) => ({ saved: s.saved.filter((r) => r.place.id !== id) })); },
      addRecent: (p) => {
        sync.recent(p);
        set((s) => ({
          recent: [{ place: p, exploredAt: Date.now() }, ...s.recent.filter((r) => r.place.id !== p.id)].slice(0, MAX_RECENT),
        }));
      },
      clearAll: () => { sync.clearAll(); set({ saved: [], recent: [] }); },
      hydrateFromCloud: async () => {
        const r = await sync.pull();
        if (r && (r.saved.length || r.recent.length)) set({ saved: r.saved, recent: r.recent });
      },
    }),
    {
      name: 'exploremate.places.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ saved: s.saved, recent: s.recent }),
    },
  ),
);

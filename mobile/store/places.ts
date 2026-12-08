import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sync } from '@/services/sync';
import { saveForOffline } from '@/services/offline';
import type { Collection, Place, RecentPlaceRecord, SavedPlaceRecord } from '@/types';

const MAX_RECENT = 30;

interface PlacesState {
  saved: SavedPlaceRecord[];
  recent: RecentPlaceRecord[];
  /** Named groups of saved places (kept on this device). */
  collections: Collection[];
  createCollection: (name: string) => string;
  deleteCollection: (id: string) => void;
  toggleInCollection: (collectionId: string, placeId: string) => void;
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
      collections: [],
      session: {},
      remember: (p) => set((s) => ({ session: { ...s.session, [p.id]: p } })),
      getPlace: (id) =>
        get().session[id] ??
        get().saved.find((r) => r.place.id === id)?.place ??
        get().recent.find((r) => r.place.id === id)?.place,
      createCollection: (name) => {
        const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
        set((s) => ({ collections: [...s.collections, { id, name: name.trim().slice(0, 40), placeIds: [] }] }));
        return id;
      },
      deleteCollection: (id) => set((s) => ({ collections: s.collections.filter((c) => c.id !== id) })),
      toggleInCollection: (cid, pid) => set((s) => ({
        collections: s.collections.map((c) => (c.id !== cid ? c : { ...c, placeIds: c.placeIds.includes(pid) ? c.placeIds.filter((x) => x !== pid) : [...c.placeIds, pid] })),
      })),
      toggleSaved: (p) => {
        const wasSaved = get().saved.some((r) => r.place.id === p.id);
        wasSaved ? sync.unsave(p.id) : (sync.save(p), saveForOffline(p));
        set((s) =>
          s.saved.some((r) => r.place.id === p.id)
            ? { saved: s.saved.filter((r) => r.place.id !== p.id) }
            : { saved: [{ place: p, savedAt: Date.now() }, ...s.saved] },
        );
      },
      isSaved: (id) => get().saved.some((r) => r.place.id === id),
      removeSaved: (id) => { sync.unsave(id); set((s) => ({ saved: s.saved.filter((r) => r.place.id !== id), collections: s.collections.map((c) => ({ ...c, placeIds: c.placeIds.filter((x) => x !== id) })) })); },
      addRecent: (p) => {
        sync.recent(p);
        set((s) => ({
          recent: [{ place: p, exploredAt: Date.now() }, ...s.recent.filter((r) => r.place.id !== p.id)].slice(0, MAX_RECENT),
        }));
      },
      clearAll: () => { sync.clearAll(); set({ saved: [], recent: [], collections: [] }); },
      hydrateFromCloud: async () => {
        const r = await sync.pull();
        if (r && (r.saved.length || r.recent.length)) set({ saved: r.saved, recent: r.recent });
      },
    }),
    {
      name: 'exploremate.places.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ saved: s.saved, recent: s.recent, collections: s.collections }),
    },
  ),
);

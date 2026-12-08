import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SavedTrip, TripPlan } from '@/types';

interface TripsState {
  trips: SavedTrip[];
  save: (plan: TripPlan) => string;
  remove: (id: string) => void;
  get: (id: string) => SavedTrip | undefined;
}

/** Trips live on the device, so saved itineraries open with no internet. */
export const useTrips = create<TripsState>()(
  persist(
    (set, get) => ({
      trips: [],
      save: (plan) => {
        const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ trips: [{ id, createdAt: Date.now(), plan }, ...s.trips].slice(0, 50) }));
        return id;
      },
      remove: (id) => set((s) => ({ trips: s.trips.filter((t) => t.id !== id) })),
      get: (id) => get().trips.find((t) => t.id === id),
    }),
    { name: 'tripzen.trips.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

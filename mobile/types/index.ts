export type LanguageCode = 'en' | 'te' | 'hi' | 'ta' | 'kn' | 'ml';
export type ThemePreference = 'system' | 'dark' | 'light';
export type CategoryId = 'history' | 'nature' | 'food' | 'shopping' | 'hidden';

export interface Coords {
  lat: number;
  lon: number;
}

export interface Place {
  id: string; // provider-scoped, e.g. "osm:node:123"
  name: string;
  address: string;
  lat: number;
  lon: number;
  category: string; // human readable raw category, e.g. "museum"
  categoryGroup?: CategoryId | 'other';
  imageUrl?: string | null;
  summary?: string | null;
  distanceKm?: number | null;
  tags?: Record<string, string>;
}

export interface PlaceDetails extends Place {
  intro: string | null;
  history: string | null;
  facts: string[];
  sources: { title: string; url: string }[];
  grounded: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
  uncertain?: boolean;
}

export interface GuideReply {
  reply: string;
  grounded: boolean;
  sources: { title: string; url: string }[];
  remaining?: number;
}

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface SavedPlaceRecord {
  place: Place;
  savedAt: number;
}
export interface RecentPlaceRecord {
  place: Place;
  exploredAt: number;
}

export type ApiErrorCode =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'RATE_LIMITED'
  | 'QUOTA_EXCEEDED'
  | 'NOT_CONFIGURED'
  | 'UPSTREAM'
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'UNKNOWN';

export interface TripItem { time: string; title: string; description: string; area?: string | null }
export interface TripDay { day: number; theme: string; items: TripItem[] }
export interface TripPlan { title: string; summary: string; bestTime?: string | null; days: TripDay[]; tips: string[]; destination: string; days_count: number; grounded: boolean }
export interface SavedTrip { id: string; createdAt: number; plan: TripPlan }
export interface Collection { id: string; name: string; placeIds: string[] }

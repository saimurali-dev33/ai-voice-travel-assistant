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

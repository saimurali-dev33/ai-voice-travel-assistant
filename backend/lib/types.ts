export interface Place {
  id: string; name: string; address: string; lat: number; lon: number;
  category: string; categoryGroup?: string; imageUrl?: string | null; summary?: string | null;
  distanceKm?: number | null; tags?: Record<string, string>;
}
export interface Source { title: string; url: string }
export interface WikiInfo {
  title: string; lang: string; extract: string; history: string | null; imageUrl: string | null; url: string;
}
export interface PlaceDetails extends Place {
  intro: string | null; history: string | null; facts: string[]; sources: Source[]; grounded: boolean;
}

/** Swap implementations (e.g. Google Places) without touching routes. */
export interface LocationProvider {
  search(q: string, lang: string, near?: { lat: number; lon: number }): Promise<Place[]>;
  nearby(lat: number, lon: number, radius: number, group?: string): Promise<Place[]>;
  lookup(id: string): Promise<Place | null>;
}

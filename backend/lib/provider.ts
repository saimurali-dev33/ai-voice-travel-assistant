import { osmProvider } from './providers/osm';
import type { LocationProvider } from './types';
// Change this single export to swap the location provider (e.g. Google Places, Mapbox).
export const locationProvider: LocationProvider = osmProvider;

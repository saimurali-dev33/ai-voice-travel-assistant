import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { placesApi } from './places';
import { useSettings } from '@/store/settings';
import type { Place } from '@/types';

/**
 * Makes a saved place readable with no internet: stores its details where the place screen looks first
 * (same key as useAsync's cache) and downloads its photo into expo-image's disk cache. Best-effort.
 */
export async function saveForOffline(place: Place): Promise<void> {
  try {
    const lang = useSettings.getState().language;
    const { place: d } = await placesApi.details(place.id, lang, place);
    await AsyncStorage.setItem(`cache:details:${place.id}:${lang}`, JSON.stringify(d));
    const img = d.imageUrl ?? place.imageUrl;
    if (img) await Image.prefetch(img, 'disk');
  } catch { /* offline or upstream busy: the place still shows from the saved copy */ }
}

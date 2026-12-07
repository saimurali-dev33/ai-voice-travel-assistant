import { Linking, Platform } from 'react-native';
import { router } from 'expo-router';
import { usePlaces } from '@/store/places';
import type { Place } from '@/types';

export function openPlace(p: Place) {
  usePlaces.getState().remember(p);
  router.push({ pathname: '/place/[id]', params: { id: p.id } });
}
export function openGuide(p: Place) {
  usePlaces.getState().remember(p);
  usePlaces.getState().addRecent(p);
  router.push({ pathname: '/guide/[id]', params: { id: p.id } });
}
export function openDirections(p: Place) {
  const label = encodeURIComponent(p.name);
  const url = Platform.select({
    ios: `http://maps.apple.com/?daddr=${p.lat},${p.lon}&q=${label}`,
    default: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`,
  })!;
  Linking.openURL(url).catch(() => {});
}

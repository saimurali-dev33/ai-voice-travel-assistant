import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT, UrlTile } from 'react-native-maps';
import { useTheme } from '@/hooks/useTheme';
import type { Coords, Place } from '@/types';
import { palette } from '@/constants/theme';

interface Props {
  places: Place[]; user?: Coords | null; center?: Coords | null; selectedId?: string | null;
  onSelect?: (p: Place) => void; interactive?: boolean; style?: StyleProp<ViewStyle>; zoom?: number;
}

const delta = (zoom: number) => zoom;
// Android's default provider is Google Maps, which draws an empty grey box (just a "Google" label) without an API key.
// Draw key-free tiles ourselves so the map always shows.
const ANDROID_TILES = (dark: boolean) => `https://basemaps.cartocdn.com/${dark ? 'dark_all' : 'rastertiles/voyager'}/{z}/{x}/{y}.png`;

/** Map module boundary: swap react-native-maps for another SDK by changing only this file. */
export function PlaceMap({ places, user, center, selectedId, onSelect, interactive = true, style, zoom = 0.04 }: Props) {
  const c = useTheme(); const ref = useRef<MapView>(null);
  const target = center ?? (places.length === 1 ? places[0] : user) ?? null;

  useEffect(() => {
    if (!ref.current) return;
    if (places.length > 1) {
      ref.current.fitToCoordinates(places.slice(0, 20).map((p) => ({ latitude: p.lat, longitude: p.lon })), { edgePadding: { top: 60, right: 40, bottom: 60, left: 40 }, animated: true });
    } else if (target) {
      ref.current.animateToRegion({ latitude: target.lat, longitude: target.lon, latitudeDelta: delta(zoom), longitudeDelta: delta(zoom) }, 350);
    }
  }, [places, target?.lat, target?.lon, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={[{ overflow: 'hidden' }, style]} accessibilityLabel="Map">
      <MapView
        ref={ref} style={StyleSheet.absoluteFill} provider={PROVIDER_DEFAULT} userInterfaceStyle={c.scheme}
        initialRegion={target ? { latitude: target.lat, longitude: target.lon, latitudeDelta: delta(zoom), longitudeDelta: delta(zoom) } : { latitude: 20.5937, longitude: 78.9629, latitudeDelta: 25, longitudeDelta: 25 }}
        showsUserLocation={!!user} showsMyLocationButton={false} scrollEnabled={interactive} zoomEnabled={interactive} rotateEnabled={false} pitchEnabled={false}
        toolbarEnabled={false}
        mapType={Platform.OS === 'android' ? 'none' : 'standard'}
      >
        {Platform.OS === 'android' && <UrlTile urlTemplate={ANDROID_TILES(c.scheme === 'dark')} maximumZ={19} flipY={false} zIndex={-1} tileSize={256} />}
        {places.map((p) => (
          <Marker key={p.id} coordinate={{ latitude: p.lat, longitude: p.lon }} title={p.name} description={p.address} pinColor={p.id === selectedId ? palette.purple : palette.blue}
            onPress={() => onSelect?.(p)} tracksViewChanges={false} />
        ))}
      </MapView>
    </View>
  );
}

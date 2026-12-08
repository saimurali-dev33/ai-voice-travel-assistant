import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from 'react-native';
import type { WebViewMessageEvent } from 'react-native-webview';
import type { ComponentType } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { palette } from '@/constants/theme';
import { Text } from '@/components/ui/Text';
import { buildMapHtml } from './mapHtml';
import type { Coords, Place } from '@/types';

interface Props {
  places: Place[]; user?: Coords | null; center?: Coords | null; selectedId?: string | null;
  onSelect?: (p: Place) => void; interactive?: boolean; style?: StyleProp<ViewStyle>; /** Leaflet zoom level (1–19). */ zoom?: number;
}

const HTML = buildMapHtml();
// react-native-webview's published props type intersects to `never` under this TS version; type it loosely at the boundary.
// Loaded defensively: an app binary built before the map engine existed lacks the native module, and must not crash on import.
let Web: ComponentType<Record<string, unknown>> | null = null;
try { Web = (require('react-native-webview') as { WebView: unknown }).WebView as ComponentType<Record<string, unknown>>; } catch { Web = null; }

/**
 * Map module boundary. Uses Leaflet with free OpenStreetMap-based tiles inside a WebView, so it works
 * with no API key on Android and iOS. Swap the engine (e.g. Google Maps) by changing only this folder.
 */
export function PlaceMap({ places, user, center, selectedId, onSelect, interactive = true, style, zoom = 14 }: Props) {
  const c = useTheme(); const ref = useRef<{ injectJavaScript: (s: string) => void }>(null);
  const [ready, setReady] = useState(false); const [shown, setShown] = useState(false);
  const html = useMemo(() => ({ html: HTML }), []);

  const payload = useMemo(() => JSON.stringify({
    places: places.slice(0, 60).map((p) => ({ id: p.id, name: p.name, lat: p.lat, lon: p.lon })),
    user: user ?? null, center: center ?? null, selectedId: selectedId ?? null, zoom, dark: c.scheme === 'dark', interactive,
  }), [places, user, center, selectedId, zoom, c.scheme, interactive]);

  useEffect(() => { if (ready) ref.current?.injectJavaScript(`window.setData(${payload});true;`); }, [ready, payload]);

  const onMessage = useCallback((e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data) as { t: string; id?: string };
      if (m.t === 'ready') { setReady(true); setTimeout(() => setShown(true), 250); }
      else if (m.t === 'select') { const p = places.find((x) => x.id === m.id); if (p) onSelect?.(p); }
    } catch { /* ignore */ }
  }, [places, onSelect]);

  if (!Web) return <View style={[{ backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }, style]}><Text muted variant="caption">Map needs the latest app version</Text></View>;
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: c.surface }, style]} accessibilityLabel="Map">
      <Web ref={ref} source={html} originWhitelist={['*']} onMessage={onMessage} javaScriptEnabled domStorageEnabled
        scrollEnabled={false} bounces={false} overScrollMode="never" nestedScrollEnabled showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}
        setSupportMultipleWindows={false} androidLayerType="hardware" style={{ flex: 1, backgroundColor: 'transparent', opacity: shown ? 1 : 0 }} />
      {!shown && <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={palette.purple} /></View>}
    </View>
  );
}

import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Backend base URL. Set EXPO_PUBLIC_API_URL in mobile/.env.
 * On a physical device, use your computer's LAN IP, not localhost.
 * No secret keys ever live in the mobile app.
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  // Dev fallback: derive host from the Metro server so a real device can reach the LAN backend.
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host) return `http://${host}:3000`;
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
}

export const API_URL = resolveApiUrl();
export const REQUEST_TIMEOUT_MS = 25_000;
export const MAX_RETRIES = 2;

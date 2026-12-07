import * as SecureStore from 'expo-secure-store';

const KEY = 'exploremate.deviceId';
let cached: string | null = null;

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** Anonymous per-install id used only for rate limiting and optional cloud sync. Stored in SecureStore. */
export async function getDeviceId(): Promise<string> {
  if (cached) return cached;
  try {
    let id = await SecureStore.getItemAsync(KEY);
    if (!id) { id = uuid(); await SecureStore.setItemAsync(KEY, id); }
    cached = id;
  } catch {
    cached = uuid();
  }
  return cached;
}

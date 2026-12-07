import { useEffect, useState } from 'react';
import * as Network from 'expo-network';

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    let mounted = true;
    const check = () => Network.getNetworkStateAsync().then((s) => mounted && setOnline(s.isConnected !== false && s.isInternetReachable !== false)).catch(() => {});
    check();
    const sub = Network.addNetworkStateListener((s) => setOnline(s.isConnected !== false && s.isInternetReachable !== false));
    return () => { mounted = false; sub.remove(); };
  }, []);
  return online;
}

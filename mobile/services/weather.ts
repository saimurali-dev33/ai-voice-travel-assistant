import type { Coords } from '@/types';

export interface DayForecast { day: string; icon: string; max: number; min: number }
export interface Weather { forecast?: DayForecast[]; temp: number; min: number; max: number; wind: number; humidity: number; icon: string; label: string }

// WMO weather codes → emoji + short label (Open-Meteo: free, no API key).
const CODES: [number[], string, string][] = [
  [[0], '☀️', 'Clear'], [[1, 2], '🌤️', 'Partly cloudy'], [[3], '☁️', 'Cloudy'], [[45, 48], '🌫️', 'Fog'],
  [[51, 53, 55, 56, 57], '🌦️', 'Drizzle'], [[61, 63, 65, 66, 67, 80, 81, 82], '🌧️', 'Rain'], [[71, 73, 75, 77, 85, 86], '❄️', 'Snow'], [[95, 96, 99], '⛈️', 'Thunderstorm'],
];

/** Current weather straight from Open-Meteo (free, keyless, CDN-fast). */
export async function fetchWeather(c: Coords, signal?: AbortSignal): Promise<Weather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat.toFixed(2)}&longitude=${c.lon.toFixed(2)}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const j = await res.json();
  const code = j.current.weather_code as number; const hit = CODES.find(([cs]) => cs.includes(code));
  const iconOf = (k: number) => CODES.find(([cs]) => cs.includes(k))?.[1] ?? '🌡️';
  const forecast: DayForecast[] = (j.daily.time as string[]).slice(1, 5).map((d, i) => ({ day: new Date(`${d}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' }), icon: iconOf(j.daily.weather_code[i + 1]), max: Math.round(j.daily.temperature_2m_max[i + 1]), min: Math.round(j.daily.temperature_2m_min[i + 1]) }));
  return { forecast, temp: Math.round(j.current.temperature_2m), min: Math.round(j.daily.temperature_2m_min[0]), max: Math.round(j.daily.temperature_2m_max[0]),
    wind: Math.round(j.current.wind_speed_10m), humidity: Math.round(j.current.relative_humidity_2m), icon: hit?.[1] ?? '🌡️', label: hit?.[2] ?? '' };
}

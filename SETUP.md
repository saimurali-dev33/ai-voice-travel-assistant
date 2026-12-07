# Setup & deployment

## Services, keys and limits (nothing here is unlimited or guaranteed free; check current terms)
| Service | Used for | Key / billing | Notes |
|---|---|---|---|
| Supabase | Only database: saved/recent places, preferences, shared cache, AI usage counter | Project URL + **service role key** (backend only) | Free tier has storage/egress/pause limits |
| Gemini API | Grounded place answers | `GEMINI_API_KEY` (Google AI Studio) | Free tier has rate/daily quotas; quota errors show a friendly message. Model id set via `GEMINI_MODEL` |
| Photon (komoot) | Search autocomplete | none | Public instance, fair use. Self-host via `PHOTON_URL` for production. Localized names only for en/de/fr/it |
| Overpass API | Nearby places | none | Public instance with fair-use limits; results cached |
| Wikipedia REST/API | History, intro, photos | none | Set a real contact in `PROVIDER_USER_AGENT` for production |
| Google Maps (Android) | Android map tiles | `GOOGLE_MAPS_ANDROID_KEY` | Needs a Google Cloud project; billing account may be required. iOS uses Apple Maps (no key) |

Device speech (STT/TTS) is free but depends on the OS: Telugu/Tamil/Kannada/Malayalam voices or recognizers may be missing; the app then falls back to text chat/text answers and says so.

## 1. Supabase
1. Create a project, open SQL editor, run `backend/supabase/schema.sql`.
2. Copy Project URL and service role key into `backend/.env.local`.

## 2. Backend
```bash
cd backend && cp .env.example .env.local   # fill GEMINI_API_KEY, SUPABASE_*
npm install && npm run dev                  # http://localhost:3000/api/health
```
Without `GEMINI_API_KEY` the guide returns a 503 `NOT_CONFIGURED` (no fake answers). Without Supabase, search/nearby/place still work; saved/preferences stay on-device and the daily AI limit is not enforced.
Deploy to Vercel (set the same env vars). In-memory caches are per instance; Supabase `place_cache` is the shared cache.

## 3. Mobile (Expo SDK 58)
```bash
cd mobile && cp .env.example .env.local     # EXPO_PUBLIC_API_URL = http://<LAN-IP>:3000 for a real device
npm install
npx expo run:ios      # or run:android  — a DEVELOPMENT BUILD is required for voice input
```
Expo Go cannot load `expo-speech-recognition`; there the app still runs with text chat. After changing config plugins run `npx expo prebuild --clean`.

## Quality checks
`npx tsc --noEmit` · `npx expo-doctor` · `npx expo export --platform ios` · `cd backend && npx next build`

## Known limits / next steps
- Interrupting the AI is tap-to-interrupt (native TTS has no echo cancellation for voice barge-in).
- Real-time Gemini Live streaming audio is not implemented; the architecture keeps `AiProvider` (backend) and `services/recognition|speech` (mobile) as seams for it.
- Identity is an anonymous device id (no accounts). Anyone who knows an id could read its saved places; add Supabase Auth before storing anything sensitive.
- Not run on a device/simulator in this session: map, speech and permission flows are type-checked and bundled but untested on hardware.

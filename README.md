# TripZen

Travel smarter. Feel lighter. — your AI voice travel companion. Expo SDK 58 (React Native 0.88, Expo Router) app + Next.js API backend + Supabase (only database).

```
mobile/   Expo app: app/ components/ features/ hooks/ services/ store/ localization/ types/ constants/ assets/
backend/  Next.js API routes (search, nearby, place, popular, guide, saved, preferences) + supabase/schema.sql
```

Flow: speech (native STT) → `/api/guide` (place facts from OSM + Wikipedia → Gemini) → native TTS.
Keys (Gemini, Supabase service role) exist **only** on the backend.

See [SETUP.md](SETUP.md).

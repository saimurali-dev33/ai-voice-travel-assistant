const ENDPOINTS: [string, string][] = [
  ['GET /api/health', 'Service status'],
  ['GET /api/search?q=goa', 'Place search'],
  ['GET /api/nearby?lat=..&lon=..', 'Nearby places'],
  ['GET /api/place?id=..', 'Place details'],
  ['GET /api/popular', 'Popular destinations'],
  ['POST /api/guide', 'AI travel guide (Gemini)'],
  ['/api/saved, /api/preferences', 'Saved places and settings'],
  ['/api/auth/*', 'Sign up, log in, refresh, delete account'],
];

export default function Home() {
  return (
    <main style={{ fontFamily: 'system-ui', padding: 32, maxWidth: 720 }}>
      <h1>TripZen API</h1>
      <p>Travel smarter. Feel lighter. The backend for the TripZen mobile app.</p>
      <ul>
        {ENDPOINTS.map(([path, what]) => (
          <li key={path}><code>{path}</code> — {what}</li>
        ))}
      </ul>
      <p><a href="/api/health">Check /api/health</a></p>
    </main>
  );
}

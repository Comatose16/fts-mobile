# System Architecture — For The Streets (Mobile App)

- **Purpose:** Native iOS/Android mobile discovery app for Inglewood, CA driving foot traffic via real-time Happy Hours, Specials, granular spirit inventory, and bartender shift tracking.
- **Stack:** React Native + Expo + TypeScript, Expo Router (file-based navigation in `app/`), NativeWind v4 (Tailwind utility syntax for native views), `expo-location`, and `expo-font`.
- **Backend Dependency:** Loosely coupled REST client pointing to `fts-venue-service` (`EXPO_PUBLIC_API_BASE_URL`, defaulting to `http://localhost:8080` locally).
- **Core Screens (from FTS Mobile App Design):**
    1. `app/index.tsx` — **Location Permission Gate:** "FIND WHAT'S POURING RIGHT NOW" with `Use my location` (`expo-location`) and `Pick a neighborhood instead` (defaults to Inglewood, CA `33.9617, -118.3531`).
    2. `app/(tabs)/live.tsx` — **Live Now (Home):** Calls `GET /api/v1/venues/live`, renders 1 card per venue sorted by `distanceInMiles`, List/Map toggle, and empty state (`NOTHING POURING RIGHT NOW` with `Widen to 15 miles` and `Browse all spots nearby`).
    3. `app/venues/[id].tsx` — **Venue Detail:** Deep-linkable screen calling `GET /api/v1/venues/{id}/live`, showing address, distance, mini-map, Directions action, and active `RUNNING NOW` specials.
    4. `components/FilterSheet.tsx` — **Filter Bottom Sheet:** `1–100 mi` radius slider mapped to `radiusInMiles`, client-side filter chips (`Everything`, `Happy hour`, `Specials`, `Ending soon`), and manual Dark/Light theme toggle.
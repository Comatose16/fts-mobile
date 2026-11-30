# Engineering Conventions — For The Streets (Mobile App)

## React Native & Expo Rules
- **Primitives Only:** Always use React Native components (`View`, `Text`, `Pressable`, `FlatList`, `Modal`, `SafeAreaView`) and NativeWind `className` utilities. Never use HTML elements (`div`, `span`, `button`, `p`) or Vite/React DOM libraries.
- **Navigation & Deep Links:** Use Expo Router (`expo-router`) in `app/`. Live venues and specials are populated from `GET /api/v1/venues/live` via `VenuesContext`; `app/venues/[id].tsx` reads the selected venue from that live feed and falls back to `GET /api/v1/venues/{id}` + `GET /api/v1/venues/{id}/events` if a deep link or Nearby selection is not currently in the `/live` payload.
- **Type Safety:** Keep API interfaces in `src/types/api.ts` aligned with `fts-venue-service` OpenAPI schemas (`/v3/api-docs`). Never use `any`.

## Design System & Business Logic (`src/theme/theme.ts`)
- **Typography:** Load `Anton` (display headers, venue names, distance figures) and `Public Sans` (body copy, pills, metadata) via `expo-font`.
- **Color Palette:**
    - Dark Theme (Default): Near-black canvas `#0D0C0A`, elevated card `#161512`, subtle border `#262420`, primary text `#FAF9F5`, muted text `#9C988E`.
    - Light Theme (User-toggled in Filter Sheet, no auto-switching): Warm paper canvas `#FAF9F5`, white card `#FFFFFF`.
    - Brand Accents: Amber `#F2A541` (primary buttons, active badges, distance highlight) and Coral-Red `#FF6A58` (`Ending Soon` urgency tier).
- **Urgency Rule:** Backend `eventType` values are strictly `HAPPY_HOUR` and `SPECIAL`. Compute the red `Ending Soon` badge client-side from `endTime` (when `< 60 minutes` remain before `endTime`).

## Git & Agent Guardrails
- **Branches:** `feature/FTS-{n}-{slug}`, `bugfix/FTS-{n}-{slug}`
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`)
- **Safety:** Never commit `.env` files with secrets (use `.env.template` and `EXPO_PUBLIC_*` vars). Never `git push --force` on `main` or `develop`.
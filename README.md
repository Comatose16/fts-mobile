# For The Streets — Mobile (`fts-mobile`)

Hyper-local Inglewood, CA mobile discovery app for live Happy Hours and Specials, built with **React Native**, **Expo**, **TypeScript**, **Expo Router**, and **NativeWind v4** (mobile-only, deployed independently from `venue-service` via EAS).

## Quick Start

1. Copy the environment template and point it to your `venue-service` API:
   ```bash
   cp .env.template .env
   ```
   - iOS Simulator: `EXPO_PUBLIC_API_BASE_URL=http://localhost:8080`
   - Android Emulator: `EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8080`
   - Physical phone (Expo Go): `EXPO_PUBLIC_API_BASE_URL=http://<YOUR_LAN_IP>:8080`

2. Install dependencies and launch Metro:
   ```bash
   npm install
   npx expo start
   ```

## Scripts

- `npm start` — Start Expo Metro bundler
- `npm run ios` — Open in iOS Simulator
- `npm run android` — Open in Android Emulator
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm test` — Run unit tests (`src/__tests__/`)

## Independent Deployment (EAS)

Configure `eas.json` profiles (`development`, `preview`, `production`) with each environment's `EXPO_PUBLIC_API_BASE_URL`:
```bash
npx eas build --profile preview --platform android
npx eas build --profile production --platform all
```

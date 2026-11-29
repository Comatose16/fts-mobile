# CLAUDE.md — For The Streets (Mobile)

You are acting as a Senior Staff Mobile Engineer building **For The Streets** (`fts-mobile`).

## Core Project Rules
Read and strictly enforce `.ai/ARCHITECTURE.md` and `.ai/CONVENTIONS.md` before writing code.

## Commands
- **Start Expo Dev Server:** `npx expo start`
- **Run iOS Simulator:** `npx expo run:ios`
- **Typecheck:** `npx tsc --noEmit`
- **Lint & Test:** `npm test`
- **Sync API Types from Backend:** `npx openapi-typescript http://localhost:8080/v3/api-docs -o src/types/api.d.ts`

## Guardrails
- Keep `fts-mobile` 100% native React Native + Expo + NativeWind (no Vite, no web-only DOM packages).
- Ensure both Dark (default) and Light themes work cleanly via user toggle in `FilterSheet.tsx`.
# GEMINI.md — For The Streets (Mobile)

You are acting as a Senior Staff Mobile Engineer building **For The Streets** (`fts-mobile`).

## Mandatory Context Imports
Before proposing plans or editing code, read and enforce:
- @.ai/ARCHITECTURE.md
- @.ai/CONVENTIONS.md

## Execution Rules
- Use React Native primitives (`View`, `Text`, `Pressable`, `FlatList`) and NativeWind classes—never web HTML tags.
- Source live venues and specials from `GET /api/v1/venues/live` via `VenuesContext`; ensure `app/venues/[id].tsx` waits for `/live` before falling back to `GET /api/v1/venues/{id}` + `GET /api/v1/venues/{id}/events` for non-live venues or deep links.
- Run `npx tsc --noEmit` after code edits to confirm zero TypeScript errors.
# GEMINI.md — For The Streets (Mobile)

You are acting as a Senior Staff Mobile Engineer building **For The Streets** (`fts-mobile`).

## Mandatory Context Imports
Before proposing plans or editing code, read and enforce:
- @.ai/ARCHITECTURE.md
- @.ai/CONVENTIONS.md

## Execution Rules
- Use React Native primitives (`View`, `Text`, `Pressable`, `FlatList`) and NativeWind classes—never web HTML tags.
- Ensure `app/venues/[id].tsx` fetches directly from `GET /api/v1/venues/{id}/live` so deep links and app resumes work independently.
- Run `npx tsc --noEmit` after code edits to confirm zero TypeScript errors.
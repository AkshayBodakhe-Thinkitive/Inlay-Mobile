@AGENTS.md

# Inlay

Expo (SDK 58) + React Native 0.88 + TypeScript app using React Navigation 7. Created with `create-expo-app`, then reset and restructured to `docs/project-arch/app-base-structure-template.md`. See [SETUP.md](SETUP.md) for how the project was created. Extra background and reference files live in [docs/REFERENCE.md](docs/REFERENCE.md) — read it only when a task needs it.

## Stack

- Expo SDK 58, React 19.3, React Native 0.88, React Compiler enabled
- React Navigation 7 (native stack + bottom tabs) — navigators in `src/navigation/`
- TypeScript (strict), Reanimated 4, Gesture Handler, Safe Area Context
- Node 20.19.x was used at scaffold time (some Metro packages prefer Node >= 22.13 and warn)

## Project Layout

| Path | Purpose |
|------|---------|
| `index.ts` / `App.tsx` | Entry point and providers |
| `src/navigation/` | Root/Auth/App navigators and `types.ts` |
| `src/shared/` | Code used by 2+ features (api, components, config, constants, hooks, i18n, store…) |
| `src/features/<name>/` | One folder per product area (screens, components, hooks, services, types, mock) |
| `assets/` | `fonts/` (Inter), `images/` (logo mark, splash mark) |
| `app.json` | Expo config (name, scheme `inlay`, plugins, experiments) |

## Conventions

- Add packages with `npx expo install <pkg>`, never plain `npm install`, so versions match the SDK.
- Read `process.env` only in `src/shared/config/env.ts`; only services check `USE_MOCK`; feature flags (`ENABLE_*`) are checked at entry points only. See README.
- `shared/` never imports from `features/`; screens call hooks → services, never axios directly.
- Server data is loaded with TanStack Query: hooks call `useQuery`/`useMutation` with the **service function** as `queryFn`/`mutationFn` (so mock mode keeps working). Build query keys under `QUERY_ROOTS` in `src/shared/api/queryKeys.ts`, and invalidate the affected roots after a write. Don't use the Kubb-generated API code from hooks or screens: only services call it. Never persist the query cache to disk (health data), and call `clearQueryCache()` on sign-out.
- Offline and server errors: hooks spread `useLoadState(query)` (gives `loading`, `failed`, `problem`, `retry`), and a screen shows `<LoadProblem problem fallback onRetry />` where its data would be, never "Loading…" forever. A failed save shows `problemMessage(error, fallback)` ("You're offline…", "Can't reach the server…", or the fallback). Writes are never queued. `ConnectionGate` (App.tsx) covers the app with "No internet connection" when nothing has loaded, and shows the offline bar otherwise.
- Platform-specific files use suffixes: `.web.tsx`, `.ios.tsx`, `.android.tsx`.
- Take colors and fonts from `src/shared/constants`, not hard-coded values.
- Do not hand-edit `ios/` or `android/` (they are generated; configure via `app.json` / config plugins).

## Commands

```bash
npm start            # expo start (dev server)
npm run ios          # open in iOS simulator
npm run android      # open in Android emulator
npm run web          # run in browser
npm run lint         # expo lint
npx tsc --noEmit     # typecheck
npx expo-doctor      # diagnose config/dependency issues
npm run reset-project  # wipe starter code into /example and leave a blank app (destructive)
```

## User Story Tracking (mandatory)

Development is tracked per Jira user story in [docs/JIRA/milestone-1-progress.md](docs/JIRA/milestone-1-progress.md). The stories and their text are in [docs/JIRA/milestone-1-mobile-tickets.md](docs/JIRA/milestone-1-mobile-tickets.md).

- **Whenever you build or finish work for a user story, update the tracker in the same change.** Turn the matching ⬜ into ✅ in the **Static UI** column (screens built, mock data is fine) or the **BE integration** column (works against the real API, `USE_MOCK` off). Update the counts in the Progress tables and the Notes column too.
- Mark ✅ only when the whole story is done for that column. A partly built story stays ⬜, and Notes says what is left.
- If the work doesn't match a story in the tracker, say so instead of guessing. When work starts on a Milestone 2 or 3 story, add a section for it to the tracker first.
- Mention the stories you updated in the change summary.

### API integration tracking

The backend contract and its status live in `docs/BE_docs/`: [milestone-1-api-reference.md](docs/BE_docs/milestone-1-api-reference.md) (what each API takes and returns) and [milestone-1-api-integration.html](docs/BE_docs/screens/milestone-1-api-integration.html) (each screen next to its APIs, with a status per API).

- **When a screen is wired to an API, set that API's value in the HTML's `status-map` block** (near the top of the file): `"mocked"` when the UI calls it through the service layer with mock data, `"integrated"` when it works against the real backend (`USE_MOCK` off). Never mark an API `"integrated"` without testing it with mock mode off.
- When every API of a story is `"integrated"`, also mark the story's **BE integration** column ✅ in the progress file.
- If the request or response shape changes, edit the contract in `docs/BE_docs/_source/` (`contract_*.py`, `screens_data.py`) and regenerate with `PYTHONDONTWRITEBYTECODE=1 python3 docs/BE_docs/_source/build.py`. Don't hand-edit the generated reference or the HTML's contract data. Regenerating keeps the statuses.
- Add a new API or screen there too, so the backend team and the tracker stay in step with the app.
- **Every API integration updates the milestone progress in the same change**, even when the story isn't finished: the story's Notes in [docs/JIRA/milestone-1-progress.md](docs/JIRA/milestone-1-progress.md) say which APIs are wired, what was tested against the real backend, and what is left.
- **Every API wired to the real backend gets a copy-paste curl** in [docs/BE_docs/api-curls.md](docs/BE_docs/api-curls.md) (Postman: Import → Raw text), in the same change: the request with `{{baseUrl}}` and placeholder values, the success response, and the error codes. Never put real patient data or tokens in it. Update the file when a request changes, and the base URL there when the dev backend moves.

## Definition of Done

- `npm run lint` and `npx tsc --noEmit` both pass
- Tested on at least one native platform (iOS or Android) and web if the change touches shared UI
- The user story tracker is updated (see above)

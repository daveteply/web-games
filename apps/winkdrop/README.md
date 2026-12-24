# Winkdrop 😉✨

Welcome to **Winkdrop** — a playful emoji tile-swapping and match-3 puzzle game powered by Angular 22 and `@web-games/shared` inside the `web-games` Nx monorepo.

---

## 🕹️ Gameplay

- Swap adjacent tiles on the 7×5 grid by swiping **up, down, left, or right** (touch or mouse pointer drag).
- Match **3 or more identical emojis** in a row (horizontal or vertical) to clear tiles, trigger cascading drops, and score time/length/cascade bonuses.
- Complete match sets to advance through levels, each drawing a fresh cohesive emoji set.
- Use the **Hint button** if you get stuck (for a small score deduction).
- When no valid moves remain, the game finishes with a **Game Over** summary dialog.

---

## 🎨 Shared Monorepo Capabilities

Winkdrop shares cross-game infrastructure from [**@web-games/shared**](../../libs/shared/README.md):

- **Shared Unicode Emoji Dataset & Profiling (`EmojiDataService`)**: Loads the workspace's shared `assets/emoji-data.json` dataset on app startup, detects the host device's maximum supported Unicode Emoji version (`E1.0`–`E16.0`) via 2D canvas canary checks to prevent unsupported tofu glyphs, and samples cohesive level pools with Fisher-Yates shuffling.
- **Native Web Audio API Engine (`AudioEngineService`)**: Powers all 9 sound effects with decoded buffer caching, tab-visibility muting, autoplay gesture unlock, and ascending musical pitch scaling (`NOTE_MIN=48` to `NOTE_MAX=71`) across cascading tile removals.
- **Prefix-Isolated Storage (`StorageService`)**: Persists preferences under the `winkdrop_` storage prefix so data stays isolated from other games in the monorepo.

---

## 🏗️ Project Structure

- **`src/main.ts` & `src/app/app.config.ts`**: Standalone Angular 22 bootstrap, router configuration, `@web-games/shared` providers, and emoji dataset preloader.
- **`src/app/intro/`**: Welcome screen with instructions and Play CTA.
- **`src/app/game/`**: Grid models, match/potential solver (`GameService`), pointer gesture recognizer (`GameGestures`), swap/hint animations (`GameInteractionsService`), cascading tile removal (`TileRemoveService`), timer & bonus scoring (`ScoringService`), splash notifications, and Game Over dialog.
- **`src/app/services/`**: Winkdrop `AudioService` adapter and track manifest (`audio-data.ts`).
- **`public/`**: Static fonts (`Orbitron`, `Material Icons`), sound effects (`audio/`), and icons/logos.

See also: [apps/winkdrop-e2e](../winkdrop-e2e/README.md) for the Playwright E2E test suite.

---

## 💻 Commands

- **Serve Dev**: `npx nx serve winkdrop` (or `npm run start:winkdrop`, `http://localhost:4201`)
- **Build Production**: `npx nx build winkdrop` (or `npm run build:winkdrop` → `dist/apps/winkdrop/browser`)
- **Run Unit Tests**: `npx nx test winkdrop`
- **Lint**: `npx nx lint winkdrop`
- **Run E2E Tests**: `npx nx e2e winkdrop-e2e` (or `npm run e2e:winkdrop`)

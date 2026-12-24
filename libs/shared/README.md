# @web-games/shared 🛠️📦

Renderer-agnostic cross-game services, audio engine, emoji profiling, color palettes, persistence, i18n, and utilities shared across all games in the monorepo (zero WebGL / Three.js dependency).

## Overview

`@web-games/shared` provides services and utilities reusable by any game (WebGL, 2D/DOM, or WebGPU):

- **Emoji Processing (`emoji/emoji-support.ts`, `emoji/emoji-data.service.ts`)**: Unicode 1.0–16.0 device canary detection, missing-glyph/tofu filtering, dataset loading/caching, PRNG-backed random selection, and 2D canvas glyph rendering.
- **Color Schemes (`theming/color-schemes.ts`)**: Curated 6-color high-contrast palettes (`COLOR_SCHEMES`) and metadata types (`ColorSchemeData`, `ColorSchemeMeta`).
- **Web Audio Engine (`audio/audio-engine.service.ts`)**: Manifest-driven Web Audio API engine with independent SFX/music gain channels, decoded buffer caching, autoplay gesture unlock, tab-visibility muting, persistent volumes, and musical pitch scaling.
- **Persistence (`persistence/save-state.service.ts`, `services/storage/storage.service.ts`)**: Prefix-isolated `localStorage` wrapper and generic typed `SaveStateService` checkpoint persistence.
- **Web Share (`share/web-share.service.ts`)**: Web Share API / Clipboard / file-download export workflow with cached image loading.
- **PRNG (`prng.ts`) & Shuffle (`array-shuffle.ts`)**: Deterministic pseudo-random number generator (Mulberry32) and Fisher-Yates array shuffling.
- **Language & Localization (`language.service.ts`, `language.model.ts`)**: DI-configurable multi-locale browser detection, persistent language selection, `Intl` number/date formatting, and `@jsverse/transloco` state synchronization.
- **Analytics (`analytics-manager.ts`)**: DI-configured Mixpanel telemetry dispatcher (`provideAnalytics`).
- **Haptics (`haptics-manager.ts`)**: Web Vibration API integration (`provideHaptics`).
- **High Scores (`high-score-manager.ts`)**: DI-configured persistent top-N high score tracking (`provideHighScores`).
- **PWA Install (`pwa-install.ts`)**: Service worker and `beforeinstallprompt` lifecycle management.
- **App Visibility (`app-visibility.ts`)**: Page visibility monitoring for automatic pausing and background muting.
- **Version Metadata (`version.ts`)**: Cache-safe build-time `APP_VERSION` injected via `@angular/build` `--define=__APP_VERSION__` (`tools/set-version.js`), defaulting to `'dev'` in unit tests without mutating tracked files.
- **Shared Assets (`assets/`)**: Compiled Unicode emoji dataset (`assets/emoji-data.json`, updated via `npm run update-emoji` and monthly scheduled GitHub Action), shared sound effects (`assets/audio/`), and shared fonts (`assets/fonts/material-icons.woff2`) copied into each game app's `/assets/` output.

## Testing & Linting

- **Test**: `npx nx test shared`
- **Lint**: `npx nx lint shared`

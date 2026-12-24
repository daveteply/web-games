# @web-games/ui 💎🧩

Renderer-agnostic shared shell UI components, dialogs, and design tokens reusable across all games in the monorepo (zero WebGL / Three.js dependency).

## Overview

`@web-games/ui` (`scope:shared`, `type:ui`, selector prefix `wg`) contains common game shell UI powered by Angular Material and `@web-games/shared`:

- **App Shell Configuration (`app-shell.config.ts`)**: `provideAppShell({ appName, appIconUrl })` and `provideUserSettingsHooks(...)` for game-specific branding, audio previews, and optional tutorial controls.
- **`InstallPwaDialog` (`wg-install-pwa`)**: Brand-parameterized cross-platform PWA installation dialog (native prompt, iOS Safari guide, and generic browser fallback).
- **`UserSettings` (`wg-user-settings`)**: Tabbed preferences dialog covering language selection, SFX/Music volume controls (via `AudioEngineService`), haptics toggle, optional tutorial hint controls, high score reset, and factory reset.
- **`HighScores` (`wg-high-scores`)**: Locale-formatted top-N high score list.
- **`ProgressBar` (`wg-progress-bar`)**: Reusable progress bar with optional remaining-count overlay and configurable i18n key.
- **`TextZoom` / `ZoomChar` (`wg-text-zoom`, `wg-zoom-char`)**: Pure CSS GPU-composited animated score/value typography (zero `tween.js` or WebGL loop dependency).
- **`DialogNotifyService`**: Shared dialog notification stream.
- **Design Tokens (`styles/_style-values.scss`)**: Shared responsive layout SCSS variables.

## Testing & Linting

- **Test**: `npx nx test shared-ui`
- **Lint**: `npx nx lint shared-ui`

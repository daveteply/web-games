# Web Games 🕹️✨

An **Nx Monorepo** hosting standalone web games powered by Angular 22, TypeScript 6, and shared renderer-agnostic game libraries (`@web-games/shared` and `@web-games/ui`).

---

## 🎮 Games

| Game            | Description                                                                                                                                                                         | Play / Docs                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **🎲 Rikkle**   | Immersive 3D cylindrical puzzle game powered by Angular 22, Three.js (WebGL), and the Web Audio API. Spin interlocking 3D wheels, align matches, and trigger explosive power moves. | [Play Rikkle](https://rikkle.app) · [App README](apps/rikkle/README.md) · [E2E Suite](apps/rikkle-e2e/README.md) |
| **😉 Winkdrop** | Fast-paced emoji tile-swapping match-3 puzzle game with device-aware Unicode emoji profiling, melodic Web Audio cascades, and smooth pointer/touch gestures.                        | [App README](apps/winkdrop/README.md) · [E2E Suite](apps/winkdrop-e2e/README.md)                                 |

---

## 🏛️ Monorepo Architecture

```
web-games/
├── apps/
│   ├── rikkle/                  # Rikkle Angular 22 PWA Application Shell (port 4200)
│   ├── rikkle-e2e/              # Rikkle Playwright E2E Test Suite
│   ├── winkdrop/                # Winkdrop Angular 22 Application Shell (port 4201)
│   └── winkdrop-e2e/            # Winkdrop Playwright E2E Test Suite
│
├── libs/
│   ├── shared/                  # Cross-Game Emoji, Color Schemes, Web Audio Engine, Storage, Analytics, Haptics
│   ├── shared-ui/               # Cross-Game Shell UI Components, Settings, PWA Install, High Scores, Styles
│   ├── engine/                  # Rikkle Pure TS Game Engine, Match & Gravity Solvers, Rules
│   ├── audio/                   # Rikkle Web Audio Soundscape Adapter
│   ├── state/                   # Rikkle Angular Signals GameStateStore, SaveGame & Feature Flags
│   ├── graphics/                # Rikkle Three.js 3D WebGL Rendering, Shaders, Particles
│   └── ui/                      # Rikkle Gameplay HUD, Dialogs & Controls
│
└── tools/
    ├── emoji/                   # Shared Unicode Emoji Dataset Generator
    └── set-version.js           # Cache-safe Build-Time Version Injector
```

### Shared Libraries

- 🛠️ [**@web-games/shared**](libs/shared/README.md): Renderer-agnostic emoji profiling, shared Unicode dataset (`libs/shared/assets/emoji-data.json`), color schemes, Web Audio engine, deterministic PRNG, i18n language service, prefix-isolated storage, telemetry, and generic save/share utilities.
- 🧩 [**@web-games/ui**](libs/shared-ui/README.md): Cross-game shell UI (`InstallPwaDialog`, `UserSettings`, `HighScores`, `ProgressBar`, `TextZoom`) and shared design tokens.

### Game-Specific Libraries & Documentation

- 🎲 **Rikkle**: [App README](apps/rikkle/README.md) · [@rikkle/engine](libs/engine/README.md) · [@rikkle/audio](libs/audio/README.md) · [@rikkle/state](libs/state/README.md) · [@rikkle/graphics](libs/graphics/README.md) · [@rikkle/ui](libs/ui/README.md) · [Feature Flags](libs/state/src/lib/feature-flags/README.md) · [E2E](apps/rikkle-e2e/README.md)
- 😉 **Winkdrop**: [App README](apps/winkdrop/README.md) · [E2E](apps/winkdrop-e2e/README.md)

---

## 💻 Developer Guide

### Prerequisites

- Node.js `22.x` & npm `10.x` (or VS Code DevContainer environment)
- Playwright system dependencies (installed automatically in the DevContainer)

### Development Servers

```bash
# Rikkle (http://localhost:4200)
npm run start:rikkle
# or: npx nx serve rikkle

# Winkdrop (http://localhost:4201)
npm run start:winkdrop
# or: npx nx serve winkdrop
```

### Production Builds

```bash
npm run build:rikkle       # Build Rikkle -> dist/apps/rikkle/browser
npm run build:winkdrop     # Build Winkdrop -> dist/apps/winkdrop/browser
npm run build              # Build all applications
```

### Unit Tests, Linting & Formatting

```bash
npm test                   # Run unit tests across all apps and libraries (Vitest)
npm run lint               # Run ESLint & @nx/enforce-module-boundaries across all projects
npm run format             # Format workspace files with Prettier
npm run format:check       # Verify Prettier formatting
```

Run targets for a single project:

```bash
npx nx test winkdrop
npx nx test rikkle
npx nx test shared
npx nx lint winkdrop
```

### End-to-End (E2E) Tests

```bash
npm run e2e:rikkle         # Run Rikkle Playwright E2E tests (port 4200)
npm run e2e:winkdrop       # Run Winkdrop Playwright E2E tests (port 4201)
npm run e2e                # Run all Playwright E2E test suites
```

### Tooling & Project Graph

```bash
npm run graph              # Open interactive Nx dependency graph
npm run update-emoji       # Refresh shared libs/shared/assets/emoji-data.json
```

---

## 🚀 CI/CD & Deployment

- **Pull Request CI** ([.github/workflows/pr-build.yml](.github/workflows/pr-build.yml)): Automatically runs `nx affected` for linting, formatting, Vitest unit tests, production builds, and Playwright E2E tests.
- **Monthly Emoji Refresh** ([.github/workflows/update-emoji-data.yml](.github/workflows/update-emoji-data.yml)): Checks for Unicode emoji dataset updates and opens a PR when `libs/shared/assets/emoji-data.json` changes.
- **Vercel Hosting**: Each game is deployed as an independent Vercel project connected to this repository (Root Directory left blank so Nx runs at workspace root), using per-app build commands (`npm run build:rikkle` / `npm run build:winkdrop`), output directories (`dist/apps/<app>/browser`), and `npx nx-ignore <app>` as the Ignored Build Step.

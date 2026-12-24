# Rikkle 🎲✨

Welcome to the sights and sounds of **Rikkle**!

**Rikkle** is an immersive, web-based 3D cylindrical puzzle game powered by Angular 22, Three.js (WebGL), and the Web Audio API inside the `web-games` Nx monorepo. Spin interlocking 3D wheels, align matching textures and geometries, trigger explosive power moves, and enjoy dynamic soundscapes as you climb through procedural difficulty levels.

🌐 **Play Rikkle now!** [https://rikkle.app](https://rikkle.app)

---

## 🎮 Key Game Features & Mechanics

- 🔄 **3D Cylindrical Grid Gameplay**: Rotate individual wheels in 360° space across vertical and horizontal cylinder orientations to find and align matching game pieces.
- 🎨 **Procedural Materials & Geometries**: Levels alternate between cubic, cylindrical, and dodecahedron geometry types, accompanied by procedurally styled materials (`ColorBumpShape`, `ColorBumpMaterial`, `Emoji`, and `Color`), device-aware Unicode 1.0–16.0 emoji profiling, and difficulty-tinted ambient starfield backdrops.
- 🌌 **Dynamic Gravity System**: Higher difficulty tiers introduce vertical gravity effects (Down, Up, or Mix) where remaining pieces fall or rise to fill cleared spaces and new pieces spawn dynamically.
- 💥 **Explosive Power Moves**: Unlock directional power-ups (Horizontal/Vertical Spins and Mix moves) as well as radial Bomb moves ("Kaboom!") with spark emitter particle effects to clear tight spots.
- ✨ **Dynamic Removal, Celebration & Transition Animations**: Multiple procedural piece removal effects (Fade, Implode/Pop, Explode/Scatter, Vortex/Spiral, Gravitational Drop), level transition styles (Radial Assemble, Spiral Vortex, Scatter Snap, Cascade Wave), confetti burst celebrations, and in-situ 3D floating reward text with black outlines.
- 📈 **Dynamic Level Scaling**: Texture complexity ramps up from 6 base textures up to 9 as difficulty tiers increase, testing recognition and strategic move planning.
- 🌐 **Multi-Language Localization (i18n)**: Localized in English, German, Spanish, French, and Japanese via `@jsverse/transloco` with automatic browser locale detection, locale-aware number/date formatting, and multilingual 3D WebGL splash typography (`NotoSansJP`).
- 🏆 **Social Victory Card Sharing**: Generate and share custom high-DPI canvas victory cards featuring level statistics and randomized localized social text via the Web Share API or clipboard/image download fallbacks.
- 🎵 **Web Audio API Soundscape & Haptics**: Features musical note scale escalation on long chain matches, directional match sounds, audio panic cues when low on moves, haptic feedback pulses on mobile, and randomized level music with independent SFX and Music volume controls.
- 💎 **Glassmorphic UI & Visual Polish**: Built with purple glassmorphic UI panels (`backdrop-filter` glass design), Three.js edge outline and custom shockwave/tension post-processing passes, smooth camera transition animations, tabbed user settings, and adaptive field-of-view scaling for mobile and desktop screens.
- 📱 **Progressive Web App (PWA)**: Full PWA support with service worker offline caching, responsive touch/drag controls, and instant installability.
- 💾 **State Persistence**: Automatic game saving and local high score tracking allow you to resume your game anytime using deterministic PRNG seeds.

---

## 🏛️ Application Shell & Domain Libraries

`apps/rikkle` is the top-level Angular 22 PWA shell. It boots the Angular runtime, configures global providers and routing, registers service worker caching, and serves static WebGL textures, localization bundles, and audio files.

### Project Structure

- **`src/main.ts`**: Angular bootstrap entry point and service worker registration.
- **`src/app/`**: Root component (`app.ts`), lazy route configurations (`app.routes.ts`), Transloco i18n HTTP loader (`transloco-loader.ts`), and global application providers (`app.config.ts`).
- **`src/styles.scss`**: Global SCSS reset, Material 3 theme, font loading, and glassmorphism styling tokens.
- **`public/`**: Web manifest (`manifest.webmanifest`), offline service worker (`sw.js`), app icons, splash screens, localization bundles (`assets/i18n/*.json`), 3D typeface fonts (`fonts/typeface/`), and audio/texture assets.

### Domain Documentation

- 🎲 [**@rikkle/engine**](../../libs/engine/README.md): Pure TypeScript match-finding, gravity resolution, and rules engine.
- 🎵 [**@rikkle/audio**](../../libs/audio/README.md): Native Web Audio API soundscape adapter, tone generator, and volume controls.
- ⚡ [**@rikkle/state**](../../libs/state/README.md): Angular Signals reactive store managing score, progression, and game state transitions.
- 🎨 [**@rikkle/graphics**](../../libs/graphics/README.md): Three.js WebGL scene, lighting model, post-processing shaders, victory card sharing, and procedural canvas textures.
- 💎 [**@rikkle/ui**](../../libs/ui/README.md): Glassmorphic HUD, Angular Material 3 dialogs, and game controls.
- 🕹️ [**Feature Flags & Cheat Codes**](../../libs/state/src/lib/feature-flags/README.md): Developer URL parameters, console helpers (`window.rikkle`), and keyboard overrides.
- 🎭 [**apps/rikkle-e2e**](../rikkle-e2e/README.md): Playwright E2E test suite.

---

## 💻 Commands

- **Serve Dev**: `npx nx serve rikkle` (or `npm run start:rikkle`, `http://localhost:4200`)
- **Build Production**: `npx nx build rikkle` (or `npm run build:rikkle` → `dist/apps/rikkle/browser`)
- **Run Unit Tests**: `npx nx test rikkle`
- **Lint**: `npx nx lint rikkle`
- **Run E2E Tests**: `npx nx e2e rikkle-e2e` (or `npm run e2e:rikkle`)

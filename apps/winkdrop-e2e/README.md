# Winkdrop End-to-End Tests 🎭😉

Playwright automated browser test suite for Winkdrop.

## Overview

`apps/winkdrop-e2e` runs automated headless browser simulations against the Winkdrop dev server (`http://localhost:4201`) validating end-to-end user journeys:

- Intro screen rendering, Winkdrop branding, and shared `/assets/emoji-data.json` delivery
- Zero console errors, uncaught page errors, or failed same-origin asset requests
- Navigating to `/game` and rendering a populated 7×5 emoji tile grid (35 tiles)
- Pointer drag/swipe interactions and Hint activation on the board
- Confirm-navigation dialog flow when returning home from an active game

## Commands

- **Run E2E Tests**: `npx nx e2e winkdrop-e2e` (or `npm run e2e:winkdrop`)
- **Lint**: `npx nx lint winkdrop-e2e`

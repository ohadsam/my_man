# Testing
- npm run check, npm test (unit), npm run e2e (Playwright + axe he/en light/dark + 320 px), Android unit tests + lint in CI.
- Unit: tests/model.test.js (sanitising, operations, search), i18n parity, version, docs file map. E2E journey also produces screenshots: `SHOTS_DIR=dir npm run e2e` (locally add `CHROMIUM_PATH=/opt/pw-browsers/chromium` in the sandbox).
- Art (0.9.0): e2e checks that the idle animation's frames really advance, a ring renders once, the motion switch removes sprites, the gallery passes axe at 320 px, and that an English-locale phone still starts in Hebrew/RTL. `node scripts/perf-art.mjs` measures fps/long tasks/memory. `docs/ART_REPORT.json` holds keying fringe counts.

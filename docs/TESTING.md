# Testing
- npm run check, npm test (unit), npm run e2e (Playwright + axe he/en light/dark + 320 px), Android unit tests + lint in CI.
- Unit: tests/model.test.js (sanitising, operations, search), i18n parity, version, docs file map. E2E journey also produces screenshots: `SHOTS_DIR=dir npm run e2e` (locally add `CHROMIUM_PATH=/opt/pw-browsers/chromium` in the sandbox).

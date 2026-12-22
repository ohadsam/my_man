# myMan - context
Status: planning (no code yet). Read docs/REQUESTS.md (ledger) and docs/ARCHITECTURE.md.
Audience: the owner (Hebrew first, RTL; English equal), Android phone. Rules: owner's standing rules from .claude/skills/release-checklist (to be copied and specialised).
Next: bootstrap skeleton + CI green on empty app, then contacts store, widget, management UI.

## File map
- web/js/app.js entry · util.js (h, setChildren) · i18n.js (he/en) · appVersion.js · web/sw.js · web/theme-boot.js
- scripts/: bump-version.mjs, static-checks.mjs, serve.mjs · tests/: version.test.js, docs.test.js, i18n.test.js, e2e.mjs
- android/app/src/main/kotlin/com/ohadsam/myman/: MainActivity.kt (WebView shell), SmokeTest.kt

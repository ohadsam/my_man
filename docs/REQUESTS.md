# REQUESTS - owner's ledger (never drop an item)

Status: [ ] planned · [~] in progress · [x] done · [!] limited (see note)

## Core
- [~] R1 (first widget built, needs phone check) Native Android app; central home-screen widget of favourite people (Kotlin widget + JS-wrapped WebView management UI).
- [~] R2 (avatars, unlimited list, contact photos via bridge done; needs a phone check) Unlimited favourites, scrollable; contact photo if exists, else chosen avatar (custom avatar pack).
- [ ] R3 ChatGPT prompts for logo, avatars, animations (docs/prompts/, PENDING_CHATGPT_PROMPTS.md).
- [ ] R4 Very beautiful, very easy management; consistent design language.
- [~] R5 (default per person + links done; WhatsApp call/video open the chat; widget pending) Per-person quick actions: call, WhatsApp chat/call/video, SMS, e-mail; per-person default + alternatives.
- [ ] R6 In-app: management, settings, global search, views, colours, backgrounds.
- [~] R7 (encrypted store, no INTERNET, strict link allow-list done; biometric lock + encrypted export pending) High security/privacy (no INTERNET permission by default, encrypted store, optional biometric lock).
- [ ] R8 GitHub Actions build; repo ohadsam/myMan.
- [ ] R9 Copy release-checklist + app-development skills from other repos, specialised here.

## Added in message 2
- [ ] R10 Multiple widgets, each with its own design; manage them.
- [~] R11 (encrypted backup + restore + merge + share done in 0.5.0; widget designs/settings not yet part of it) Export / import, share, and device-to-device migration of contacts, favourites, settings, widgets.
- [x] R12 Several favourite groups: tabs in the app, and tabs or collapsible folders in the widget (code-verified, phone check pending). (family, friends, work...), navigable: tabs inside widget or collapse/expand (group-by).
- [~] R13 (0.6.0: header search button + voice + command parser he/en; phone check pending, in-app global search still to do) Search in widget: typed or voice; "call Moshe" understood and executed from favourites.
- [~] R14 (0.7.0 built; phone check pending, auto-start with car Bluetooth not done) Driving mode: large, minimal, voice-first.
- [~] R15 (0.8.0 built; first real update can only be proven when a newer release exists; phone check pending) Auto update check + download/install updates from our GitHub releases.
- [ ] R16 Published in the store OS APPs & Downs (catalog entry, kept current each release).
- [!] R17 Truecaller integration - no public API: see ARCHITECTURE decision D5.
- [!] R18 Per-person indicators: missed call / SMS / WhatsApp message waiting - see decision D4.

## Added in message 3
- [x] R19 (0.4.0, phone check pending) Inside the widget: per-topic sub-groups as tabs OR collapse/expand folders (group-by), user's choice per widget.
- [x] R20 (done in 0.2.0) In the app: edit, pick, manage and move people between groups easily - by drag-and-drop AND by an opening burger (overflow) menu per person (move to group, change action, remove).

## Added in message 4
- [x] R21 (0.4.0, phone check pending) Inside the widget, each contact row has a simple burger menu: pick the action to run for that contact now, and a "make this the default" choice (otherwise a one-off). Default action stays what a tap on the row runs.

## Decisions to confirm
- WhatsApp numbers: a number starting with a single 0 is treated as Israel (+972). Make the country configurable in settings (pending).
- Updates default: daily automatic check is ON (owner asked for automatic checks); it only contacts GitHub and sends nothing personal; switch in Settings.
- R22 (0.9.0) Final ChatGPT art delivery integrated: 24 characters, 36 animations, 12 layer kits, 8 effects, 8 rings, 4 pick-me; Hebrew default language. Phone check pending.
- R10 (0.10.0 built, phone check pending) Multiple widgets with different designs: manager + 7 looks + sizes + pinned group + title + saved designs (in backup). Not done: arbitrary colour picker, per-widget background image.
- R18 (0.11.0 built, phone check pending) Indicators for missed calls, SMS and WhatsApp per person: number + sparkle, in app and widget, settings to choose what to show/hide, per-person hide, opt-in. Limits: WhatsApp/SMS counts come from notifications (only while a notification is showing, matched by contact name or number; group chats and unsaved senders are not counted); missed-call count is the dialer's 'new' missed calls; the widget refreshes on those notifications or every 30 min.
- R23 (0.11.0) Permissions screen listing every permission with its state.

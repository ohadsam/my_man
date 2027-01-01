# REQUESTS - owner's ledger (never drop an item)

Status: [ ] planned · [~] in progress · [x] done · [!] limited (see note)

## Core
- [~] R1 (first widget built, needs phone check) Native Android app; central home-screen widget of favourite people (Kotlin widget + JS-wrapped WebView management UI).
- [~] R2 (avatars, unlimited list, contact photos via bridge done; needs a phone check) Unlimited favourites, scrollable; contact photo if exists, else chosen avatar (custom avatar pack).
- [x] R3 (done) ChatGPT prompts for logo, avatars, animations (docs/prompts/, PENDING_CHATGPT_PROMPTS.md); the final delivery was integrated in 0.9.0.
- [~] R4 (illustrated cast, rings, effects, widget looks done; phone check pending) Very beautiful, very easy management; consistent design language.
- [~] R5 (default per person + links done; WhatsApp call/video open the chat; widget pending) Per-person quick actions: call, WhatsApp chat/call/video, SMS, e-mail; per-person default + alternatives.
- [~] R6 (language, animation switch, widget manager, indicators, permissions screen done; in-app search done in 0.12.0; day/night mode + 7 accent colours in 0.15.0 (free colour or background picture for the whole app deliberately not offered: readability cannot be guaranteed)) In-app: management, settings, global search, views, colours, backgrounds.
- [~] R7 (encrypted store, INTERNET only for updates, strict link allow-list done; app lock with the phone's own unlock done in 0.12.0 (phone check pending); encrypted export done (R11)) High security/privacy (INTERNET only for updates permission by default, encrypted store, optional biometric lock).
- [x] R8 (done) GitHub Actions build (web checks, Kotlin tests, lint, signed APK, GitHub Release); repo ohadsam/my_man.
- [x] R9 (done) release-checklist + app-development skills copied and specialised (.claude/skills).

## Added in message 2
- [~] R10 (0.10.0 built, phone check pending) Multiple widgets, each with its own design (7 looks, row size, one group, title); manager + saved designs. Own colour and background picture added in 0.14.0 (phone check pending).
- [~] R25 (0.13.0, phone check pending) Permissions: one screen listing every capability's permission with Allow + a direct link to change it in the phone settings, and a warning on the main screen when an enabled feature lacks its permission.
- [x] R24 (this release, phone check pending) WhatsApp country code configurable (default +972).
- [~] R11 (encrypted backup + restore + merge + share done in 0.5.0; saved widget designs are part of it (0.10.0); live per-widget settings are not (ids differ per phone)) Export / import, share, and device-to-device migration of contacts, favourites, settings, widgets.
- [x] R12 Several favourite groups: tabs in the app, and tabs or collapsible folders in the widget (code-verified, phone check pending). (family, friends, work...), navigable: tabs inside widget or collapse/expand (group-by).
- [~] R13 (0.6.0: header search button + voice + command parser he/en; phone check pending; in-app global search done in 0.12.0) Search in widget: typed or voice; "call Moshe" understood and executed from favourites.
- [~] R14 (0.7.0 built; 0.13.0: several cars with name/icon/device, saved + editable + in the backup, background watcher like findMyCar -> notification -> one tap; driving screen deliberately has NO animation: moving pictures distract a driver; fully automatic start is blocked by Android 10+; phone check pending) Driving mode: large, minimal, voice-first.
- [~] R15 (0.8.0 built; first real update can only be proven when a newer release exists; phone check pending) Auto update check + download/install updates from our GitHub releases.
- [x] R16 (done, updated every release) Published in the store OS APPs & Downs (catalog entry, kept current each release).
- [!] R17 Truecaller integration - no public API: see ARCHITECTURE decision D5.
- [~] R18 (0.11.0 built, phone check pending) Per-person indicators for missed calls, SMS and WhatsApp: number + sparkle, in app and widget; settings choose what to show/hide, per-person hide; opt-in, counts only. Limits: messages are counted only while their notification is showing; matched by contact name or number; group chats and unsaved senders are not counted.

## Added in message 3
- [x] R19 (0.4.0, phone check pending) Inside the widget: per-topic sub-groups as tabs OR collapse/expand folders (group-by), user's choice per widget.
- [x] R20 (done in 0.2.0) In the app: edit, pick, manage and move people between groups easily - by drag-and-drop AND by an opening burger (overflow) menu per person (move to group, change action, remove).

## Added in message 4
- [x] R21 (0.4.0, phone check pending) Inside the widget, each contact row has a simple burger menu: pick the action to run for that contact now, and a "make this the default" choice (otherwise a one-off). Default action stays what a tap on the row runs.

## Decisions to confirm
- WhatsApp numbers: a number starting with a single 0 is treated as Israel (+972). Make the country configurable in settings (pending).
- Updates default: daily automatic check is ON (owner asked for automatic checks); it only contacts GitHub and sends nothing personal; switch in Settings.
- R22 (0.9.0) Final ChatGPT art delivery integrated: 24 characters, 36 animations, 12 layer kits, 8 effects, 8 rings, 4 pick-me; Hebrew default language. Phone check pending.
- R23 (0.11.0) Permissions screen listing every permission with its state.

## Added in message 5 (all built in 0.16.0, phone check pending for the Android parts)
- [~] R26 Quick dial: long-press an action button for every way to reach the person; launcher shortcuts for up to four favourites.
- [~] R27 Emergency button: red widget + sheet (call, location by SMS/WhatsApp), contact chosen in Settings; nothing is sent automatically.
- [~] R28 Widgets in several sizes: large, small (2x2), wide (4x2).
- [~] R29 Last action in driving mode: one "again" button.
- [~] R30 Seasonal / holiday themes (automatic by the Hebrew calendar or chosen).
- [~] R31 Faces on the card (surprised when something waits, smile on tap) for the 12 characters that have expressions; not in the widget.
- [x] R32 Soft sounds with an off switch.
- [x] R33 Text size (normal / large / extra large).
- [~] R34 TalkBack support: spoken names for every control (tested in the browser; a real TalkBack session on a phone is still needed).
- [~] R35 Backup to Google Drive: through the phone's file picker (no Google account or network code in MyMan).
- [x] R36 Family and sharing: send the app, share/import a widget design, setup file for a relative.
- [x] R37 (0.17.0) Birthdays per person with a greeting offer on the day.
- [x] R38 (0.17.0) "What MyMan keeps" screen with delete-all.
- [x] R39 (0.17.0) First-run welcome.
- [x] R42 (0.18.0) Card "not spoken for X days" (opt-in, call-log dates only). R43 Action by time of day (morning/evening per person). R44 One-person widget with the character's expression/photo. R45 "Who waited for me" widget (missed callers, tap = call back). R46 Pick-me animations for the 20 characters without one: all 20 done (0.18.1 and 0.18.2): every one of the 24 characters has a pick-me. R47 Owner asked to skip a third language.
- [x] R51 (0.20.0) Whole-app UI/UX redesign: clear navigation (People / Widgets / Settings), professional look, grouped Settings. R52 Global search (people, groups, settings). R53 People: see everyone, sort, several groups in parallel, drag between groups, collapse, compact, clearer buttons with collapsible menus. R54 Add-widget wizard with live preview per kind/size (ideas from ClockWise), honest pin feedback + manual steps, tip card, long-press icon shortcuts. R55 Emulator tests in CI. (Real-launcher and real-phone behaviour: owner to confirm.)
- [x] R50 (0.19.1) APK installable despite Play Protect: standard build without notification access, separate full build.
- [x] R48 (0.19.0) Stack widget. R49 Store-wide "what's new" page: already exists in the store since its 1.5.50 (`#/news`, every app's notes newest first + one-tap WhatsApp to the family); this ledger had wrongly listed it as not built.
- [ ] Not built: R17 Truecaller (no public API; owner agreed to skip).
- [x] R40 (0.17.1) The 12 static characters now have idle/happy/tap animations (all 24 animated). Their pick-me and expression sets were not requested.
- [x] R41 (0.17.3) Face expressions for the 12 characters animated in batch 2: all 12 done (duck-ninja completed in 0.17.4).

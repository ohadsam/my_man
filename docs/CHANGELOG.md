# Changelog

## 0.20.0
- **New navigation.** A bottom bar with three places - **People**, **Widgets**, **Settings** - and a **search** button in the header that finds people, groups and every setting (Hebrew or English, e.g. "backup" or "גיבוי"). Settings is now a grouped list of big rows (People and groups / Look and language / Calls and messages / Driving / Your data / About); each row opens a sheet. The Android back button closes the open sheet, then goes back to People.
- **People screen.** Three views: tabs (one group at a time), **all groups** (every group as a collapsible section; the collapse is remembered) and **columns** (up to three groups side by side; drag a person from one column to another). **Sort** (manual, A-Z, Z-A, newest), **compact** density (targets stay 44 px), a quick filter, an add button that is always in reach, and a cleaner card. The person menu is a tidy sheet: big Call / WhatsApp / Edit buttons and collapsible sections for the rest. View choices are per device and not part of the backup.
- **Widgets screen with a live preview.** Choose the kind (large 4x3, wide 4x2, small 2x2, one person, stack, missed calls, emergency) and see how it will look at its real size with your own people; pick look, size, group and title; press **Add to home screen**. MyMan asks the launcher, applies the chosen look when the widget arrives and says when it landed. If the launcher does not offer the dialog (some Xiaomi/Huawei/Samsung settings) four short manual steps appear. A tip card on the People screen points to it until the first widget exists.
- **Long-press the app icon:** "Widgets" (opens the Widgets screen) and "Add person" join "Driving mode". The app reopens on the right screen even if it was already open.
- **Tests.** e2e rewritten for the new screens (navigation, search he/en, sections/columns/sort/compact, drag between groups, widget wizard and pin feedback, back button). New unit tests (`viewprefs`, `destinations`, `PinLogicTest`, Robolectric pin flow). New **emulator job** in CI (`ui-tests.yml`, Android 14): registered providers, shortcuts, screens through the real WebView, screenshots as an artifact. Real-launcher pinning and Play Protect can still only be seen on a phone.

## 0.19.1
- **Fix: Google Play Protect blocked the install** ("app blocked to protect the device"). The standard `myman.apk` no longer declares notification access (the thing Play Protect objects to). It counts missed calls only; the SMS/WhatsApp message counts are in a separate **full** build `myman-full.apk` (same release), which follows its own updates. In the standard build Settings shows a short hint instead of the message options.

## 0.19.0
- **Stack widget** (Manage widgets -> Add a stack widget): a stack of faces you swipe through, everyone or one folder (up to 20 people); the face shows the character's expression (surprised when something waits) or the contact's photo, one tap runs that person's action for the time of day.

## 0.18.2
- "Pick me" animations for the last twelve characters: **all 24 characters now have one** (idle, happy, tap, pick me, and a face set). Checked against the delivery: 176 files match their SHA-256, and the first and last frame of every strip are pixel-identical to the idle ends (0 differing pixels in all 12). No existing animation was changed this time.

## 0.18.1
- "Pick me" animations for eight more characters: grandpa, teen painter, dragonfly fairy, dragon cub, camera alien, backpack inventor, shell otter, golden retriever (12 of 24 now have one; steps 3 to 5 for the other 12 are still to come). Their first and last frames are pixel-identical to the idle ends (checked against the original delivery). The teen painter's four strips were re-cropped with a slightly wider frame (same drawings, same size) so her raised-brush pose is not cut off. New `scripts/add-pickme.py`.

## 0.18.0
- **Who did I not speak with:** optional card on the home screen, "You have not spoken with Dana for 20 days", with one button for her action and "Later" (hides it for today). Settings -> Remind me who I have not spoken with: off / 7 / 14 / 30 days. Off by default; reads only the date of the last call from the call log (needs that permission).
- **Action by time of day:** in a person's menu, "Action by time of day": a different action in the morning (5:00 to 12:00) and in the evening/night (18:00 to 5:00), e.g. WhatsApp in the morning, call in the evening. The action button, the widget and its tap follow it. Unset = the usual action.
- **Two new widgets** (Manage widgets): *One person* (a big face, one tap; the character looks surprised when something waits for you, calm otherwise, or the contact's photo) and *Who waited for me* (up to three people with missed calls, one tap calls back; says how to switch it on when call indicators are off).
- Docs: prompt for "pick me" animations of the 20 characters that have none (`docs/prompts/MYMAN_PICKME_PROMPT.md`).

## 0.17.4
- Face expressions for the duck ninja too: **all 24 characters now have them** (blink, smile, surprised "oh").

## 0.17.3
- Face expressions for five more characters: astronaut, retro pilot, panda, owl professor and axolotl. 23 of 24 characters now have them; only the duck ninja does not (two of its face pieces were missing from ChatGPT's delivery, so it keeps its still picture and animations). The panda has no raised brows (none exist in its kit).

## 0.17.2
- Face expressions (blink, smile, surprised "oh" when something waits) for six more characters: mum, dad, doctor-friend, mermaid, forest elf, cloud witch (12 of 24 now had them, now 18). New `scripts/add-expressions.py` brings in layer kits without rebuilding all art. The other six kits are still to come.

## 0.17.1
- **All 24 characters are now animated** (idle, happy and tap): 12 new ones (mum with the tote, dad at the barbecue, doctor-friend, mermaid, forest elf, cloud witch, astronaut, duck ninja, retro pilot, panda, owl professor, axolotl). The new ones have no expression set or pick-me animation (the first 12 keep theirs). The art gallery copes with characters without expressions. Added `scripts/add-animation.py` to bring in animation packs without rebuilding everything.

## 0.17.0
- **Birthdays**: an optional birthday (day and month only) per person; on the day a banner offers a greeting button (WhatsApp when available) and a cake appears next to the name; banner also lists the next three days.
- **What MyMan keeps** (Settings): a plain-words list of what is stored and what never happens, and a two-tap "delete all my data".
- **First-run welcome**: three short steps, shown once while the list is empty.
- Fix: the bell effect now only plays on the update banner, not on other banners.

## 0.16.0
- **Text size** (Settings -> App look): normal / large / extra large; the whole app scales, no sideways scrolling.
- **Soft sounds**: tiny synthesised tones on taps, poking a character and saving; one switch turns them off. No audio files.
- **Season and holiday theme**: Hanukkah, Purim, Passover, Rosh Hashana, Sukkot, New Year, winter, summer. Taken from the phone's own Hebrew calendar (automatic) or chosen by hand; an emoji, a coloured line under the header and one friendly effect per visit. Decoration only.
- **Faces on the card**: the 12 characters with expressions look surprised when a missed call or message waits for that person; tapping the action makes them smile.
- **Family and sharing** (Settings): send the app to a relative with download steps; share a saved widget design as a pasteable code (and add one you received); prepare a password-protected setup (people, groups, designs) for a relative and import one you received. Cars, permissions and contact links are never included.
- **Quick dial**: long-press a person's action button to see every way to reach them; long-press the MyMan icon on the home screen for one-tap shortcuts to up to four favourites.
- **Emergency**: choose an emergency contact in Settings and add the red "Emergency" widget. Tapping it offers: call, send my location by SMS, send it on WhatsApp. Nothing is sent by itself; location is optional and only from the phone's last known position.
- **Widget sizes**: the widget picker now offers Large (as before), Small (2x2) and Wide (4x2); small ones start compact and in folders.
- **Driving mode**: one big "again" button for the last thing done from the driving screen.
- **Backup to a file or Google Drive**: the encrypted backup can be saved through the phone's own file picker (Drive appears there if installed) and restored from a file. MyMan has no Google account or network code of its own.
- **TalkBack**: a test now checks that every control has a spoken name; decoration is hidden from screen readers.
- Not done on purpose: no animation in driving mode (driver safety); expressions are not shown in the widget (it only has still pictures).

## 0.15.0
- App look (Settings -> App look): day/night mode (follow the phone, light, dark) and seven main colours. A colour list, not a free picker, so text always stays readable: a test checks every colour for contrast in light and dark.
## 0.14.0
- Widgets: your own background colour (any colour; the text turns light or dark by itself so it stays readable) and your own background picture (chosen from the phone, cropped to the widget's shape and darkened a little). Both are in Settings -> Manage widgets, per widget; saved designs keep the colour (a picture stays on this phone and is not part of designs or the backup). Removing a widget deletes its picture.
## 0.13.0
- The app name is written "MyMan" everywhere (screens, manifest, Android label, texts, docs). The two logo lockup images were re-drawn by ChatGPT with "MyMan" (docs/prompts/MYMAN_LOCKUP_FIX_PROMPT.md).
- My cars (Settings -> My cars): add as many cars as you have (up to 10). Each has a name, an icon and the paired Bluetooth device that means "I am in this car"; tap a car to edit or delete it. Cars are saved with everything else (encrypted, and in the backup; a car restored on a new phone matches by device name until you pick the device again). When the phone connects to a car's device, a notification "Connected: <car>" appears and one tap opens driving mode; each car can switch that off. Built the way findMyCar does it: a small background service (with its own notification) that also checks the connected devices every minute as a safety net, and comes back after a reboot. Android does not let an app open a screen by itself from the background, so it is a tap, not automatic.
- Permissions screen now covers everything: contacts, call log, notification access, Bluetooth, notifications, running in the background, installing updates and the app lock. Every row has "Change in settings" that opens the right phone page (also after you said "no" and Android stopped asking), plus a button for the app's whole settings page.
- A warning bar on the main screen when a feature you turned on (missed-call or message indicators, a car) is missing its permission, with a button to the Permissions screen.

## 0.12.0
- WhatsApp country code is now a setting (Settings -> "Country code for WhatsApp", default 972): a number starting with 0 gets it, a number starting with + is never changed. Works in the app, widget, search and driving mode.
- Restoring a backup with "add to what is there" now also brings saved widget designs (names that already exist are kept as they are); your own settings stay.
- App lock (Settings -> Permissions -> App lock): MyMan opens only after the phone's own unlock (fingerprint, face, PIN or pattern); it asks again after 30 seconds away. While it is on, screenshots and the recent-apps picture show nothing of the app. The widget and driving mode are not locked on purpose.
- Search box on the main screen (appears from 4 people): finds people in every group by name (with or without niqqud) or phone digits; clearing it brings the groups back.
- Widget tests that run without a phone (Robolectric): every layout inflates and every look, size, mode and indicator combination draws in CI.

## 0.11.0
- Call and message indicators (off by default): a red number and a sparkle on the person's picture, and a line such as "2 missed, 1 SMS, 3 WhatsApp", in the app and in the widget.
- You choose what to count (missed calls, SMS, WhatsApp), whether to show the number, the sparkle or both, and you can hide indicators for a single person from their burger menu.
- Only counts are kept: message text is never read, saved or sent. Missed calls need the call-log permission; messages need notification access. Both are asked only when you turn the feature on.
- New "Permissions" screen in Settings: every permission, why it is needed and whether it is on, with a button to change it.
- Long names now wrap to two lines instead of being cut off.
- Fixes found by the release review: "Save as design" now has its own name field (it silently did nothing on the phone before), the widget set-up screen only accepts this app's widgets, and message counting refreshes the widget only when a count changes.

## 0.10.0
- Widget manager (Settings -> Manage widgets): every widget on the home screen gets its own design (7 looks: follow phone, light, dark, sunset, ocean, forest, glass), row size (regular or compact), a single group or all groups, tabs or folders view, and an optional title.
- A live preview in the app shows the widget's look before you save it.
- Adding a widget now opens the manager right away so you can style it; "Add a widget to the home screen" is also in the manager.
- Saved designs: keep a look as a design and apply it to any widget later. Designs are part of the encrypted backup, so they move with you to a new phone.

## 0.9.0
- Hebrew is now the default language on every phone, English is one choice away in Settings (Language). The Android texts follow the same rule.
- The full illustrated cast is alive: the 12 animated characters idle in the list and in the editor, tap the preview to see them react, and the editor plays a happy or "pick me" animation when you choose a character.
- Profile rings: 8 frames (laurel, neon, vines, stars, clouds, circuit, pearls, watercolour) around any avatar or contact photo, in the app and in the widget.
- Effects: confetti when you add someone, hearts when you change a default action, sparkles when you choose a character, a bell when an update is waiting, plus music notes, coffee steam and snowflakes in the gallery.
- Settings: switch character animation off, and a gallery that shows every character, state, expression, effect and ring so the art can be checked on the phone.
- Respects "reduce motion" and battery: nothing moves while the page is hidden or off-screen. The widget shows still characters (Android widgets cannot play animation reliably).

## 0.8.1
- New avatars: the 24 illustrated characters (everyday people, fantasy, cosmic and tech, animals) replace the first simple set in the picker. People without a chosen avatar get one automatically (always the same for the same name). The old simple avatars stay valid so nothing saved breaks.

## 0.8.0
- Updates from inside the app: a daily automatic check (can be switched off in Settings) and a "Check for update" button; when a newer version exists a banner offers "Download and install". The file comes only from this app's GitHub releases, is verified against its published SHA-256 and is installed by Android's installer over the existing app (your data stays).
- New permissions, used only for this: Internet and "install apps". The app screens themselves still cannot load anything from the network.

## 0.7.0
- Driving mode: a dark, high-contrast full screen with one huge Speak button and big buttons for the people marked "Show in driving mode" (set in each person's menu; the first people are shown until you mark any). One tap runs the default action; "call Moshe" works by voice, and an unclear name shows the closest few to pick. The screen stays on. Open it from the widget header (car), the app header, or the long-press shortcut on the app icon.
- App icon: the real MyMan icon (adaptive, with a single-colour themed version).

## 0.6.0
Widget search and voice: a search button in the widget header opens a small window where you type or speak "call Moshe" / "תתקשר למשה" / "whatsapp Dana" / "שלח הודעה לדנה" (Hebrew and English). A clear match runs at once, otherwise the matches are listed to tap. The Pages deployment workflow was removed (MyMan is an Android app; the page was never published).

## 0.5.0
Settings with encrypted backup and device transfer: one password-protected text (AES-256-GCM, PBKDF2) holds all people, groups and settings; copy or share it, and restore on the new device either by adding to what is there (people matched by phone number) or by replacing everything; contact photos are re-linked by phone number on Android. Wrong password or damaged text is explained, never crashes.

## 0.4.0
Home-screen widget: a resizable, scrolling list of favourites with round photos/avatars, dark/light by system theme; two views per widget (tabs per group, or collapsible folders) switched from the widget header; tap a person to run their default action; burger on each row opens a menu to pick any action now and optionally make it the default. The app re-reads data when it returns to the front, so a default changed from the widget is never overwritten.

## 0.3.0
Android bridge: state is stored encrypted (Android Keystore, AES-256-GCM) instead of localStorage; "From contacts" picker (permission asked only when tapped, with an explanation) with contact photos; tapping a person's action (call / SMS / e-mail / WhatsApp chat) opens the dialer/app through a strict link allow-list. Avatars V2 design prompt added (not yet integrated).

## 0.2.0
People and groups: add, edit and remove people, group tabs (family / friends / work by default), per-person default action, drag and drop (also onto a tab) plus keyboard reordering, burger menu per person (default action, move to group, edit, remove), group manager (add, rename, recolour, reorder, delete without losing people). 20 avatars + 6 fallbacks from the ChatGPT kit. Data kept on the device and sanitised on every read.

## 0.1.0
Skeleton: web shell (he/en), service worker, CI, Android WebView shell. No features yet.

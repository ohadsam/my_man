# Architecture (plan)

Two parts, one APK, package `com.ohadsam.myman` .
- **Widgets** - Kotlin `AppWidgetProvider` + `RemoteViewsService` (scrollable), several providers/sizes, each instance bound to a "widget profile" (design, groups, view).
- **Management UI** - vanilla-JS PWA in `web/` inside a WebView (asset loader, CSP 'self', no network) + one `NativeBridge`.
- **Store** - JSON in app-private storage, encrypted with Android Keystore (AES-GCM). Avatars/photos stay on device.

## Decisions / honest limits
- D1 Widget cannot be a WebView -> native Kotlin.
- D2 Contacts: READ_CONTACTS (runtime, explained). Photos from ContactsContract.
- D3 Actions: tel:/sms:/mailto: intents; WhatsApp via wa.me / ContactsContract data rows (chat, voice, video rows of WhatsApp). Direct auto-dial needs CALL_PHONE (optional, off by default; default = open dialer).
- D4 Indicators: missed calls via READ_CALL_LOG (optional). SMS/WhatsApp waiting via NotificationListenerService (optional, only counts per contact, never stores message text, off by default). No reading of WhatsApp databases.
- D5 Truecaller: no public API for third parties. Offer: action "open in Truecaller" (intent/deep link if installed) and caller-ID stays with Truecaller itself. Verify on a real device before promising more.
- D6 Voice search: android.speech.SpeechRecognizer (may use Google online recognition - disclosed; offline where the device supports it). Parsing "call Moshe" is local, pure, unit-tested (he + en), fuzzy match over favourites.
- D7 Driving mode: big-target view, voice-first, no typing; optional auto-start via Bluetooth car/Android Auto detection (later).
- D8 Updates: check GitHub Releases (needs INTERNET, so a separate, opt-in, allow-listed update check; the web UI itself still has no network). Verified sha256, PackageInstaller update with the same key.
- D9 Migration: versioned encrypted export file (password), share via share sheet; contacts matched by phone number (normalised) / lookup key, since contact IDs differ between devices.
- D10 Store: entry in os_app_store web/data/apps.json each release.
- D11 Widget row burger (R21): RemoteViews cannot show popup menus, so the burger opens a small translucent native `ActionMenuActivity` (dialog theme) over the home screen, listing the person's available actions with a "set as default" toggle; the choice runs now and, if toggled, is saved to the encrypted store and the widget refreshes. Row tap = default action. Big targets, Hebrew/RTL.
- D12 Implemented 0.3.0: NativeBridge (loadState/saveState encrypted via SecureStore, openUri through the UriPolicy allow-list tel/sms/smsto/mailto/wa.me, contacts search + photo, permission event). Permissions: READ_CONTACTS (runtime) only; no INTERNET. Link building lives in JS (actions.js, unit-tested), Kotlin only validates.
- D13 Widget 0.4.0: AppWidgetProvider + RemoteViewsService list; all list taps go through the translucent ActionActivity trampoline (activity launches from a widget tap are allowed; a broadcast is not reliable for that); header commands use explicit immutable broadcasts; the widget reads the same encrypted state as the app; the app re-reads it on resume.
- D14 Backup 0.5.0: text format MYMAN1:base64(JSON{iter,salt,iv,ciphertext}); PBKDF2-SHA256 310k iterations, AES-256-GCM via WebCrypto; import always sanitised; merge matches people by the last 9 digits of a phone number. Bridge additions: shareText (cap 400 KB), findContactKey (re-link photos).
- D15 Voice 0.6.0: SearchActivity uses the system RecognizerIntent (no RECORD_AUDIO permission in myMan; the system recogniser may use an online service, disclosed in the guide). Parsing is local and pure (VoiceCommand.kt, JVM-tested). Pages workflow removed - the web UI only runs inside the app.
- D16 Driving mode 0.7.0: native DrivingActivity (no WebView, programmatic big-target UI, FLAG_KEEP_SCREEN_ON) reading the same encrypted state; `drive` flag per person; voice via the same VoiceCommand parser. It never auto-places a call (tel: opens the dialer). Not yet: auto-start by car Bluetooth / Android Auto.
- D17 Updates 0.8.0: INTERNET + REQUEST_INSTALL_PACKAGES are declared and used only by Updater.kt (api.github.com + github.com release assets of ohadsam/my_man, URL allow-listed in UpdateLogic); the WebView has blockNetworkLoads=true. Flow: GitHub release JSON -> download myman.apk + .sha256 -> SHA-256 check -> PackageInstaller session -> system confirmation. Same shared signing key keeps data. Updating the store text: it no longer says 'no internet permission'.

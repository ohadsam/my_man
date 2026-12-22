# myMan — final QA report

**Status: all seven stages produced.** Concept #2 was selected without a user vote per the instruction to continue automatically.

## Technical verification
- All PNGs opened and decoded; specified canvas dimensions and counts checked.
- All keyed assets are opaque with exact #FF00FF at the four corners. All character and motion frame artwork is within its boundaries; individual avatar and sprite shoulder baselines were checked. Edge anti-aliasing may contain blended magenta pixels; use a chroma key with despill.
- Adaptive foreground bounding box: (108, 108, 324, 328) (central 288 px safe zone: 72–360).
- Themed PNG has transparency and a single filled compound path in SVG.
- 48 icons: XML parsed; 24×24 viewBox; allowed path elements, 3 px currentColor strokes, each ≤5 KB. The duplicated shield request is resolved as plain shield and shield-check.
- Motion: 6 IDLE strips × 8 frames, 6 HAPPY strips × 8 frames, 1 effect × 12 frames = 108 frames. Durations 1200 / 1000 / 1200 ms.

## Art direction limitations and changes
- Original hand-authored vector shapes; not photoreal, no third-party logos. Color palette and 3-unit strokes are applied consistently, with skin, hair, neutral and accessory tones added. Character artwork uses 256-unit design space, yielding ~6 px outlines at final 512 px; the 24×24 UI icons have literal 3 px strokes. Illustrations emphasize clean flat two-tone shadow over long shadows and smooth gradients (wallpapers/logo have gradients). Age distinctions are approximate and deliberately stylized.
- Model sheet and production grid contain the same authoritative 20 drawings. Asymmetric accessories and hand waves can be mirrored; no text is inside illustrations. Lockups only use lettering, a standard bold typeface.
- Initial review improved logo contrast on gradient, simplified monochrome shape, differentiated age details, changed HAPPY to a still raised-hand start + gentle continuous wave, removed the unintended 49th icon.
- Registration: shoulders and canvas locked; head tilt and breathing intentionally move head only. The happy loop depicts a small waving gesture rather than bouncing/jumping. Animation is discrete 8-frame sampling and not a continuous interpolated video. Device-level Android integration and chroma-key removal were not tested.
- Visual spot checks covered logo concept board, model sheet, icon sheet, sample motion, selected logo, lockup, monochrome, onboarding, empty state and driving background. File checks are exhaustive; visual review is not a substitute for human artistic approval.

## Per-file inventory
Sizes are bytes. This inventory lists all creative assets and supporting files before the generation of the report and manifest themselves.

| File | Bytes | Dimensions | Known issue / note |
|---|---:|---|---|
| 01-concepts/concept-1-app.png | 29225 | 512×512 | No file-level issue found |
| 01-concepts/concept-1-dark.png | 19234 | 512×512 | No file-level issue found |
| 01-concepts/concept-1-light.png | 15462 | 512×512 | No file-level issue found |
| 01-concepts/concept-1-mono.png | 15859 | 512×512 | No file-level issue found |
| 01-concepts/concept-2-app.png | 31035 | 512×512 | No file-level issue found |
| 01-concepts/concept-2-dark.png | 20855 | 512×512 | No file-level issue found |
| 01-concepts/concept-2-light.png | 16201 | 512×512 | No file-level issue found |
| 01-concepts/concept-2-mono.png | 17228 | 512×512 | No file-level issue found |
| 01-concepts/concept-3-app.png | 31854 | 512×512 | No file-level issue found |
| 01-concepts/concept-3-dark.png | 22025 | 512×512 | No file-level issue found |
| 01-concepts/concept-3-light.png | 17207 | 512×512 | No file-level issue found |
| 01-concepts/concept-3-mono.png | 17733 | 512×512 | No file-level issue found |
| 01-concepts/concept-4-app.png | 28663 | 512×512 | No file-level issue found |
| 01-concepts/concept-4-dark.png | 18885 | 512×512 | No file-level issue found |
| 01-concepts/concept-4-light.png | 15014 | 512×512 | No file-level issue found |
| 01-concepts/concept-4-mono.png | 16130 | 512×512 | No file-level issue found |
| 01-concepts/concept-5-app.png | 31489 | 512×512 | No file-level issue found |
| 01-concepts/concept-5-dark.png | 21823 | 512×512 | No file-level issue found |
| 01-concepts/concept-5-light.png | 17156 | 512×512 | No file-level issue found |
| 01-concepts/concept-5-mono.png | 17709 | 512×512 | No file-level issue found |
| 01-concepts/concept-6-app.png | 30309 | 512×512 | No file-level issue found |
| 01-concepts/concept-6-dark.png | 20263 | 512×512 | No file-level issue found |
| 01-concepts/concept-6-light.png | 15673 | 512×512 | No file-level issue found |
| 01-concepts/concept-6-mono.png | 16581 | 512×512 | No file-level issue found |
| 01-concepts/concept-sheet.png | 374890 | 1600×2400 | No file-level issue found |
| 02-logo/adaptive-background.png | 7724 | 432×432 | No file-level issue found |
| 02-logo/adaptive-foreground.png | 14533 | 432×432 | Magenta must be keyed before integration |
| 02-logo/app-icon.png | 31035 | 512×512 | No file-level issue found |
| 02-logo/lockup-dark.png | 24074 | 1000×300 | Typeface is bold DejaVu Sans, not custom lettering |
| 02-logo/lockup-light.png | 18640 | 1000×300 | Typeface is bold DejaVu Sans, not custom lettering |
| 02-logo/share-card.png | 60922 | 1200×630 | No file-level issue found |
| 02-logo/splash.png | 131838 | 1080×1920 | No file-level issue found |
| 02-logo/themed-icon.png | 6269 | 432×432 | Black single silhouette on transparent background |
| 02-logo/themed-icon.svg | 470 | 432×432 | No file-level issue found |
| 03-model-sheet/closers-model-sheet.png | 494221 | 2560×2048 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatar-order.json | 285 | — | No file-level issue found |
| 04-avatar-pack/avatars/adult-beard.png | 26150 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/adult-curls.png | 25663 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/adult-kippah.png | 25940 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/adult-neutral.png | 27236 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/adult-short.png | 24120 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/adult-wave.png | 25462 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/astronaut.png | 37804 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/cat.png | 26451 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/fox.png | 27776 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/grandma.png | 32162 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/grandpa.png | 28280 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/kid-bob.png | 28907 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/kid-curls.png | 31024 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/ninja.png | 22925 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/panda.png | 24814 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/robot.png | 23415 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/superhero.png | 27889 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/teen-cap.png | 24490 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/teen-glasses.png | 27244 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars/wizard.png | 30179 | 512×512 | Vector illustration: 3 design-unit outline renders about 6 px at 512 px; ages are stylized |
| 04-avatar-pack/avatars-grid.png | 494221 | 2560×2048 | No file-level issue found |
| 04-avatar-pack/badges/camera.png | 2848 | 128×128 | No file-level issue found |
| 04-avatar-pack/badges/chat.png | 3074 | 128×128 | No file-level issue found |
| 04-avatar-pack/badges/envelope.png | 2934 | 128×128 | No file-level issue found |
| 04-avatar-pack/badges/favourite.png | 3744 | 128×128 | No file-level issue found |
| 04-avatar-pack/badges/phone.png | 3600 | 128×128 | No file-level issue found |
| 04-avatar-pack/badges/vip.png | 3384 | 128×128 | No file-level issue found |
| 04-avatar-pack/fallback-grid.png | 84274 | 3072×512 | No file-level issue found |
| 04-avatar-pack/fallbacks/family-blob.png | 19423 | 512×512 | No file-level issue found |
| 04-avatar-pack/fallbacks/family-round.png | 16571 | 512×512 | No file-level issue found |
| 04-avatar-pack/fallbacks/friends-blob.png | 19547 | 512×512 | No file-level issue found |
| 04-avatar-pack/fallbacks/friends-round.png | 16619 | 512×512 | No file-level issue found |
| 04-avatar-pack/fallbacks/work-blob.png | 19152 | 512×512 | No file-level issue found |
| 04-avatar-pack/fallbacks/work-round.png | 16347 | 512×512 | No file-level issue found |
| 05-motion/adult-wave-happy.png | 195511 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/adult-wave-idle.png | 166457 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/astronaut-happy.png | 307157 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/astronaut-idle.png | 278925 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/cat-happy.png | 201350 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/cat-idle.png | 173851 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/fox-happy.png | 211272 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/fox-idle.png | 181610 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/motion-manifest.json | 2892 | — | No file-level issue found |
| 05-motion/robot-happy.png | 204362 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/robot-idle.png | 178355 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/tap-heart-burst.png | 181606 | 6144×512 | 12-frame discrete effect; blank endpoints |
| 05-motion/wizard-happy.png | 246875 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 05-motion/wizard-idle.png | 218827 | 4096×512 | 8-frame discrete motion; HAPPY uses a held wave with subtle motion |
| 06-ui-art/driving-mode.png | 85387 | 1080×1920 | No file-level issue found |
| 06-ui-art/empty-states/no-favourites.png | 16166 | 600×400 | No file-level issue found |
| 06-ui-art/empty-states/no-permission.png | 19571 | 600×400 | No file-level issue found |
| 06-ui-art/empty-states/no-results.png | 17382 | 600×400 | No file-level issue found |
| 06-ui-art/onboarding/add-widget.png | 35777 | 800×800 | No file-level issue found |
| 06-ui-art/onboarding/pick-people.png | 42055 | 800×800 | No file-level issue found |
| 06-ui-art/onboarding/set-actions.png | 41016 | 800×800 | No file-level issue found |
| 06-ui-art/onboarding/voice-search.png | 42595 | 800×800 | No file-level issue found |
| 06-ui-art/wallpapers/aurora-coral.png | 20024 | 800×400 | No file-level issue found |
| 06-ui-art/wallpapers/charcoal.png | 19602 | 800×400 | No file-level issue found |
| 06-ui-art/wallpapers/midnight-violet.png | 21499 | 800×400 | No file-level issue found |
| 06-ui-art/wallpapers/mint-breeze.png | 21338 | 800×400 | No file-level issue found |
| 06-ui-art/wallpapers/paper-white.png | 17255 | 800×400 | No file-level issue found |
| 06-ui-art/wallpapers/sunset-amber.png | 19089 | 800×400 | No file-level issue found |
| 07-icons/add-person.svg | 305 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/bell-badge.svg | 311 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/bell.svg | 266 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/burger-menu.svg | 240 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/call-missed.svg | 288 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/call.svg | 300 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/car.svg | 292 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/chat-bubble.svg | 299 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/check.svg | 229 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/chevrons.svg | 249 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/close.svg | 235 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/compact.svg | 245 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/delete.svg | 278 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/download.svg | 251 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/drag-handle.svg | 230 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/edit.svg | 266 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/export.svg | 256 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/filter.svg | 242 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/folder-open.svg | 262 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/folder.svg | 238 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/grid.svg | 285 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/group.svg | 356 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/heart.svg | 284 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/icon-sheet.png | 45800 | 960×720 | No file-level issue found |
| 07-icons/image.svg | 297 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/import.svg | 259 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/info.svg | 279 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/list.svg | 272 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/lock.svg | 269 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/mail.svg | 246 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/mic.svg | 304 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/moon.svg | 251 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/palette.svg | 328 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/person.svg | 289 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/phone-transfer.svg | 276 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/plus.svg | 231 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/search.svg | 270 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/settings.svg | 354 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/share.svg | 356 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/shield-check.svg | 274 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/shield.svg | 255 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/sms.svg | 261 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/sort.svg | 266 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/star.svg | 273 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/sun.svg | 340 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/tab.svg | 247 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/update.svg | 249 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/video.svg | 299 | 24×24 | Outline uses stroke=currentColor and fill=none |
| 07-icons/widget.svg | 249 | 24×24 | Outline uses stroke=currentColor and fill=none |
| README.md | 1216 | — | No file-level issue found |
| palette.json | 241 | — | No file-level issue found |
| preview.html | 6990 | — | No file-level issue found |

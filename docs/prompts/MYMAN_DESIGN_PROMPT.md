# MyMan - full design kit prompt (paste into ChatGPT as is, one stage at a time)

```
You are the art director and illustrator for "MyMan", an Android app: a beautiful home-screen widget of my favourite people (family, friends, work) with quick actions (call, WhatsApp, video, SMS, e-mail), tabs/folders, voice search and a driving mode. Audience: me and my loved ones, Hebrew-first (RTL). Personality in three words: WARM, CLOSE, EFFORTLESS.

HARD RULES (apply to everything)
- Original work only. No real people, no real brands/logos (no WhatsApp/Truecaller marks), no text or letters inside the art (the app adds text), nothing photoreal.
- One consistent family: flat duotone illustration, soft gradients, rounded shapes (squircle ~20% radius), 3 px round-cap strokes, soft long shadows, friendly proportions.
- Palette (light / dark): Ink #1B1F3B / #F2F3FA, Surface #FFFFFF / #14172B, Primary coral #FF6B57, Calm teal #1FB5A8, Spark amber #FFC857, Violet #7B61FF, Success #2BB673, Alert #E5484D. Group colours: family=coral, friends=violet, work=teal.
- Backgrounds for characters: FLAT PURE MAGENTA #FF00FF (no gradients, no shadow on it, no transparency) so I can key it out.
- Motion: calm, loops >= 800 ms (ideal 1200 ms), ease-in-out, first frame must be a still pose, never flashing; I will add a "calm animations" switch.
- Right-to-left safe: no directional asymmetry that breaks when mirrored, except where I say.

DELIVER IN STAGES. After each stage stop and wait for me to type "continue". At the end of each stage list honestly anything off-model, clipped or inconsistent.

STAGE 1 - LOGO CONCEPTS
Give 6 logo concepts for "MyMan": a symbol that fuses a person/heart/hand-wave with a circle of close friends or a home-screen widget tile. Show each on light and dark, as a 512x512 app icon on a coral->amber gradient squircle, and as a one-colour mark. Wait for me to choose.

STAGE 2 - LOGO FINAL
For the chosen concept: (a) Android adaptive icon foreground (432x432, content inside the central 288 px safe zone, magenta background) + background layer as a separate flat/gradient image; (b) monochrome themed-icon version (single shape); (c) lockup symbol + the word "MyMan" (Latin letters allowed ONLY here), light and dark; (d) 1080x1920 splash; (e) 1200x630 share card.

STAGE 3 - AVATAR STYLE SHEET
Create the avatar world "the Closers": a cast of friendly characters, head-and-shoulders, big warm eyes, simple shapes. Make a model sheet of 12 characters: diverse ages (kid, teen, adult, grandparent), skin tones, hair (incl. curls, hijab-free neutral, kippah, glasses, beard, cap), plus 8 cool special ones: astronaut, ninja, robot, cat, fox, panda, wizard, superhero (all original, no known characters). Same line weight and lighting for all.

STAGE 4 - AVATAR PACK
Produce the avatars from stage 3 as a grid sheet: 20 avatars total (the 12 + 8 specials), each 512x512 on magenta, centred, same scale, shoulders cut at the same baseline. Plus 6 neutral "initial-less" fallback avatars: abstract colour blobs with a smiling face in each group colour. Also 6 "badge" overlays (heart for favourite, star for VIP, phone, chat bubble, camera, envelope) as 128x128 on magenta.

STAGE 5 - ANIMATIONS (sprite strips)
For 6 of the avatars (astronaut, cat, robot, fox, wizard, one adult): an IDLE loop of 8 frames (blink + gentle breathing + slight head tilt, ~1200 ms) and a HAPPY loop of 8 frames (wave/jump, ~1000 ms) as horizontal strips, 512 px per frame, magenta background, exact registration (identical baseline, scale and centre between frames; no cross-dissolve). Also a 12-frame "tap ripple/heart burst" effect strip on magenta.

STAGE 6 - UI ART
(a) Widget backgrounds: 6 soft abstract wallpapers (aurora coral, midnight violet, mint breeze, sunset amber, paper white, charcoal), 800x400, calm, text-safe in the centre, no objects. (b) Driving-mode scene: night road, minimal, dark, 1080x1920, low contrast so big white buttons pop. (c) Empty states: "no favourites yet", "no results", "no permission": 3 illustrations 600x400 on magenta. (d) Onboarding: 4 illustrations 800x800 on magenta (pick people, set actions, add the widget, voice search).

STAGE 7 - ICON SET
48 UI icons as clean SVG (24x24 grid, 3 px stroke... use only path, circle, rect, g, defs, linearGradient; fill "currentColor"; <= 5 KB each): call, call-missed, whatsapp-like chat bubble (generic, NOT the WhatsApp logo), video, sms, mail, truecaller-like shield (generic, no brand), mic, search, star, heart, folder, folder-open, tab, drag-handle, burger-menu, edit, delete, share, export, import, phone-transfer, lock, shield, car, sun, moon, palette, image, widget, plus, check, close, chevrons, bell, bell-badge, settings, info, update, download, group, person, add-person, sort, filter, grid, list, compact.

FINAL REPORT
Give a table of every delivered file name, size, and any problem you know of.
```

Notes for Claude when results arrive: validate in an empty dir (`python3 -I`), key magenta out, check registration, SVG allowed elements, size budget; integrate into `design/` + `web/art/` + Android `res/`; update DESIGN_LANGUAGE, PENDING_CHATGPT_PROMPTS, CONTEXT, CHANGELOG.

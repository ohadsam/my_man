# myMan - avatars V2 (rich illustrated characters + real animation) - paste into ChatGPT, one stage at a time

Why V2: V1 (flat, 3-unit outline, simple shapes) was judged too plain. V2 asks for a hand-illustrated, dimensional, personality-driven style, plus a stronger animation method (full-frame sprite loops with exact registration AND a layered cut-out kit so the app can animate more).

```
You are a senior character artist and animator creating the hero cast for "myMan", a beautiful Android app where a person keeps their favourite people as characters on a home-screen widget. Each favourite gets one avatar (when there is no contact photo). These must feel SPECIAL, collectible and full of personality - like characters from a premium illustrated storybook / animated film - not clip-art, not flat icons.

ART DIRECTION (strict, identical for every character)
- Style: lush hand-painted digital illustration, "storybook gouache meets soft 3D". Dimensional shading with soft volumes, warm key light from upper-left, cool rim light from lower-right, subtle ambient occlusion, gentle painterly texture on clothes/fur/hair (visible but delicate brush grain). Rich colour with controlled saturation, glowing highlights in the eyes, tiny catchlights, soft subsurface warmth on skin and ears.
- Expressive faces: big, deeply detailed eyes (iris gradients, lashes, wet highlights), micro-expressions, asymmetric smiles, character in every pose. Slightly stylised proportions (large head ~1/2.2 of body height, small hands), appealing and kind.
- Every character has: a SIGNATURE PROP (guitar, telescope, book, paintbrush, coffee cup, football...), a SIGNATURE ACCESSORY (scarf, glasses, headphones, pins, crown...), 2-3 hero colours from the myMan palette plus one surprising accent colour. Clothing with real design (patterns, stitching, folds), not flat blocks.
- Framing: 3/4 bust to waist, facing slightly left, hands/prop visible, centred, with generous margin so nothing is clipped, 1024x1024 canvas.
- Palette anchors: coral #FF6B57, teal #1FB5A8, amber #FFC857, violet #7B61FF, ink #1B1F3B, with natural skin/fur/hair colours added freely.
- Hard rules: original characters only (no existing franchises, no celebrity likeness, no real brands/logos), no text/letters anywhere, nothing photoreal, no gore/weapons (the ninja gets a harmless scarf and a rubber-ducky at most), family friendly, respectful diverse representation (skin tones, ages, body types, abilities; kippah/headscarf/turban/glasses/hearing aid/cane variants allowed and treated with dignity).
- BACKGROUND: perfectly flat pure magenta #FF00FF everywhere outside the character, no shadow cast on it, no magenta in the character itself, crisp clean edges (I will chroma-key). Also provide a SOFT GROUND-SHADOW as a separate image (black 35% ellipse on magenta) so the app can add it.

DELIVER IN STAGES. After each stage stop and wait for my "continue". At the end of each stage honestly list anything inconsistent, clipped, off-style or unsure.

STAGE 1 - STYLE TEST (3 characters)
Make three test characters to lock the style: (1) "Grandma Rina" - elegant older woman, silver bob, round rhinestone glasses, knitted scarf in teal and amber, holding a steaming tea cup; (2) "Dev" - young man with curls, headphones around neck, hoodie with embroidered patches, holding a skateboard; (3) a fox "Fennec" in a tiny explorer jacket holding a lantern. Show each large, plus 3 expression variants each (happy, surprised, thinking). Wait for approval.

STAGE 2 - THE CAST (24 characters, 4 worlds of 6)
World A "Everyday" (people, warm, real-life): older man with guitar, mum with a tote bag and sun hat, teenage girl with paint-stained overalls and brush, dad with BBQ apron and tongs, football kid with ball and braces, doctor-friend with stethoscope and kind eyes.
World B "Fantasy": young wizard with star-map robe and floating book, fairy with dragonfly wings and lantern, friendly dragon cub with tiny scarf, mermaid with pearl headset, forest elf musician with a flute, cloud-witch with a teapot and broom.
World C "Cosmic & Tech": astronaut with glowing visor reflecting a planet, little robot with expressive screen-eyes and a flower, friendly alien with three antennae and a camera, cyber-ninja with glowing scarf and rubber duck, retro pilot with goggles and a paper plane, inventor with mechanical backpack.
World D "Animals": cat in a barista apron, panda with bamboo flute, owl professor with tiny glasses and book, otter holding a shell phone, axolotl with a flower crown, golden retriever in a bandana.
Deliver a labelled model sheet (all 24, same scale/lighting) and then a 6x4 production grid: each cell 1024x1024 on magenta. Name them with ids (kebab-case, e.g. grandma-rina, dev, fennec) and give me the id list as JSON.

STAGE 3 - SIGNATURE ANIMATIONS (full-frame sprite loops)
For 12 of the cast (choose the 12 most characterful, 3 from each world), produce:
 - IDLE loop, 12 frames, 1600 ms: breathing, blinks (frames 6-7), slight head tilt, prop micro-motion, fabric/hair/fur secondary motion with proper overlap and follow-through (real animation principles, not a slideshow).
 - HAPPY loop, 12 frames, 1200 ms: a joyful reaction that fits the character (the guitarist strums, the fox swings the lantern, the robot's screen shows a heart, the dragon puffs a heart-shaped smoke).
 - TAP reaction, 8 frames, 700 ms, ends where it begins: a quick delighted "pop" (squash & stretch) and a sparkle.
Format: each animation as ONE horizontal strip PNG, frames 640x640 (downscaled from 1024 art), magenta background, EXACT registration: identical canvas, scale, ground line and horizontal centre in every frame; the base never drifts; the first frame is the calm still pose and the loop is seamless. No cross-dissolves/morphs: every frame must be a clean drawn pose. Include a JSON manifest {id, state, frames, durationMs, frameSize}.

STAGE 4 - LAYERED CUT-OUT KIT (for in-app live animation)
For the same 12 characters, deliver separate layers on magenta (1024x1024, same registration so they stack exactly): body+clothes, back-hair/ears, head-base, eyes-open, eyes-closed, mouth-closed, mouth-open-smile, mouth-"oh", brows-neutral, brows-raised, front-hair/hat, left arm+prop, right arm. Fill hidden areas behind overlapping parts (so rotating an arm shows no holes). This lets the app blink and lip-flap while the user speaks a voice command.

STAGE 5 - EXTRAS
(a) 8 effect strips, 512x512 frames on magenta: confetti burst, heart burst, sparkles, bell ring, missed-call sparkle, music notes, coffee steam, snowflakes (8 frames each). (b) 8 premium round profile frames/rings, 512x512 on magenta, with the inner hole filled magenta - tell me the hole diameter (gold laurel, neon, vines, stars, clouds, circuit, pearls, watercolour splash). (c) A "pick me" animation: the character steps forward and gives a small wave, 12 frames, for 4 characters.

FINAL REPORT
A table of every file (name, size, pixel size, frame count) and an honest list of every known defect (clipped, off-model, magenta contamination, registration drift). If any animation is not seamless, say so.
```

Notes for Claude on delivery: validate in an empty dir (`python3 -I`), key magenta with despill (`scripts/make-avatars.py`), verify registration by diffing the ground line/centre across frames, downscale strips to <= 160 px frames (WebP), keep the whole kit <= 2.5 MB for the APK; integrate the layered kit with a small rig only if the sprite loops are not enough. Update `DESIGN_LANGUAGE.md` ("Avatars V2: storybook gouache").

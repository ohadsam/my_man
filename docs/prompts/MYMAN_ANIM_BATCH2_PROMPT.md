# MyMan - Stage 3 CONTINUATION: signature animations for the remaining 12 characters

(Paste this into the same ChatGPT chat that made the first 12 animations. Attach: everything in this ZIP + the original high-resolution packages listed at the end.)

```
CONTINUATION OF STAGE 3 - SIGNATURE ANIMATIONS, BATCH 2 OF 2.

Context: the MyMan cast has 24 production characters. In batch 1 you animated 12 of them (grandpa-guitar, teen-painter, football-kid, young-wizard, dragonfly-fairy, dragon-cub, flower-robot, camera-alien, backpack-inventor, barista-cat, shell-otter, golden-retriever). The 12 characters below are still static. Animate them now with EXACTLY the same method, quality bar, frame counts, timing and file format as batch 1, so they can be dropped into the app next to the others.

CRITICAL - DO NOT REDESIGN ANYONE. Use the attached final static art of each character (1024x1024) as the single source of truth: same face, hair, clothes, colours, prop, accessory, proportions, 3/4 pose and framing. Every frame must be recognisably the same character. The small images in static-references/ are only identity thumbnails; the true art is in the original *-static packages I attached.

THE 12 CHARACTERS (id - what it is - ideas for the HAPPY loop; keep them in character, family friendly, no text, no brands)
Everyday
1. mum-tote - mum with a tote bag and sun hat - HAPPY: laughs, tips her sun hat, a flower pops out of the tote.
2. dad-bbq - dad in a BBQ apron with tongs - HAPPY: flips a little heart-shaped patty / clicks the tongs proudly, a puff of friendly smoke.
3. doctor-friend - kind doctor-friend with stethoscope - HAPPY: warm wave, taps the stethoscope that glows with a tiny heart.
Fantasy
4. pearl-mermaid - mermaid with pearl headset - HAPPY: tail flick, pearls on the headset shimmer, a bubble heart rises.
5. forest-elf - forest elf musician with a flute - HAPPY: plays a short tune, music notes float, a leaf spins.
6. cloud-witch - cloud-witch with teapot and broom - HAPPY: teapot pours a rainbow-tinted steam, broom hops.
Cosmic & Tech
7. planet-astronaut - astronaut with glowing visor reflecting a planet - HAPPY: thumbs-up, the visor reflection sparkles, tiny floating bubble of stars.
8. duck-ninja - cyber-ninja with glowing scarf and rubber duck - HAPPY: scarf whips in a flourish, the rubber duck squeaks (little squeak lines, no text).
9. retro-pilot - retro pilot with goggles and a paper plane - HAPPY: throws the paper plane, it loops and returns, goggles flash.
Animals
10. bamboo-panda - panda with a bamboo flute - HAPPY: plays a happy note, ears wiggle, bamboo leaf drifts.
11. owl-professor - owl professor with tiny glasses and a book - HAPPY: pushes glasses up with a wing, book pages flutter, a tiny light bulb sparkle.
12. flower-axolotl - axolotl with a flower crown - HAPPY: gills wave, petals fall from the crown, a bubble pops into a heart.

FOR EACH CHARACTER DELIVER 3 ANIMATIONS (identical spec to batch 1)
- IDLE: 12 frames, total 1600 ms. Breathing, blinks (around frames 6-7), a slight head tilt, prop micro-motion, secondary motion (fabric, hair/fur, scarf, gills) with overlap and follow-through. Real animation principles, not a slideshow. Calm still pose on frame 1, seamless loop.
- HAPPY: 12 frames, total 1200 ms. The joyful reaction described above, fitting the character. Starts and ends on the calm pose, seamless.
- TAP: 8 frames, total 700 ms, ends exactly where it began. A quick delighted "pop" (squash & stretch) plus a sparkle.

FORMAT (identical to batch 1)
- Each animation = ONE horizontal strip PNG, every frame 640x640 (downscaled from 1024 art), pure flat magenta #FF00FF background, NO magenta anywhere inside the character, crisp clean edges (I chroma-key offline). Name: <id>-idle.png, <id>-happy.png, <id>-tap.png.
- EXACT REGISTRATION: identical canvas, scale, ground line and horizontal centre in every frame; the base never drifts (max 1 px). The first frame is the calm still pose and equals the static art. Every frame is a clean drawn pose: NO cross-dissolves, morphs or blur-blends.
- Per character also deliver: a GIF preview of each strip, and a JSON manifest {id, state, frames, totalMs, frameMs:[...]} (see spec/example-timing-manifest.json for the exact shape and the kind of per-frame timings used in batch 1).
- Do not change the static art. Do not invent new props or accessories.

PACKAGING (so I can integrate it exactly like the first batch)
One ZIP per character, named myMan-03-13-mum-tote-animation.zip ... myMan-03-24-flower-axolotl-animation.zip (numbers 13..24 in the order of the list above), each containing: the 3 strips, the 3 GIF previews, a manifest.json and a short README with honest notes. Plus one index file myMan-03B-INDEX.json listing every file with size, pixel size, frame count and SHA-256.

QUALITY GATE AND HONESTY
Before delivering, self-check every strip: frame count, 640x640 frames, registration (ground line and centre), the loop seam (last frame to first), magenta contamination inside the character, off-model drift of face/hair/prop between frames. List every defect and every frame you are not sure about, honestly. If a loop is not seamless or a character drifts off-model, say so and fix it before delivering. Deliver in 4 steps of 3 characters (one world at a time) and stop after each step for my "continue".
```

## Attach these too (original high-resolution packages from the first delivery)
- myMan-02-01-everyday-static.zip  -> mum-tote, dad-bbq, doctor-friend
- myMan-02-02-fantasy-static.zip   -> pearl-mermaid, forest-elf, cloud-witch
- myMan-02-03-cosmic-tech-static.zip -> planet-astronaut, duck-ninja, retro-pilot
- myMan-02-04-animals-static.zip   -> bamboo-panda, owl-professor, flower-axolotl
- Style/motion examples from batch 1 (optional but recommended): myMan-03-01-grandpa-guitar-animation.zip and myMan-03-10-barista-cat-animation.zip (this ZIP also contains small examples in style-references/).

# MyMan - 05D "pick me", STEPS 3, 4 AND 5 (the last 12 characters)

(Paste into the same ChatGPT chat that delivered 05D steps 1-2. Attach everything in "myMan-pickme-345-references.zip" and, for each step, the animation ZIPs of its characters: myMan-03-NN-<id>-animation.zip.)

```
05D PICK ME - CONTINUATION: STEPS 3, 4 AND 5 (12 characters). Same method, format and quality as steps 1-2 (the delivered dragon-cub is attached as the example).

STEP 3: mum-tote, dad-bbq, doctor-friend, pearl-mermaid
STEP 4: forest-elf, cloud-witch, planet-astronaut, duck-ninja
STEP 5: retro-pilot, bamboo-panda, owl-professor, flower-axolotl
Do one step at a time and stop after each for my "continue".

PER CHARACTER
- ONE strip: 12 frames of 640x640 laid out horizontally (7680x640), 1500 ms total (125 ms per frame), one-shot, no loop. RGBA PNG (authoritative) plus the RGB-on-#FF00FF partner, a preview GIF (12 frames, 1500 ms), a contact sheet JPG, manifest.json (id, state "pick-me", frames 12, durationMs 1500, frameSize 640, loop false), QC-REPORT.md and inventory.json with SHA-256 of every file.
- Frame 0 = EXACTLY the first frame of that character's idle animation and frame 11 = EXACTLY the last frame of idle. They are attached as idle-endpoints/<id>-idle-frame00.png and -frame11.png (magenta RGB, 640x640), and also inside the animation ZIPs. Copy those pixels unchanged: no redraw, no resizing, no re-keying.
- The 10 frames between them: a clear, friendly "pick me!" moment drawn from your native high-resolution art, with the same costume, props, lighting, scale and registration. The baseline (feet/bottom line) and the horizontal centre must not drift more than 1 px between frames, and NOTHING may leave the 640x640 frame or touch its edge. Make the gesture readable at 96 px and different for each character, for example: a wave, a happy hop, lifting the prop towards the viewer, a wink with a sparkle, a bounce. Only use body parts that are visible (they are cut at the waist/chest). Keep each character's personality: duck-ninja a quick playful flourish, retro-pilot a toss of the paper plane, bamboo-panda a tune on the flute, owl-professor a flourish of the quill, flower-axolotl a happy wiggle with the flower, forest-elf a little melody on the flute, cloud-witch a wave with the teapot, planet-astronaut a thumbs-up, pearl-mermaid a pluck of the harp, doctor-friend a wave of the pen, dad-bbq a flourish with the tongs, mum-tote a tip of the hat.
- No morphing, no cross-dissolve, no duplicated frames, no code-generated deformation. Family friendly, no text, no brands.
- IMPORTANT (this was a problem once): keep every pose inside the area the idle frames already use plus about 20 px, so the app does not have to re-crop the character's other animations. Report the bounding box of the largest pose next to the idle bounding box.

QC BEFORE DELIVERING (report honestly)
1. Frame 0 and frame 11 differ from the idle ends by 0 pixels (state the count).
2. Baseline/centre drift, canvas-edge contact, near-magenta foreground pixels (R/B >= 245 and G <= 10 with alpha > 127), RGB equals RGBA over magenta.
3. List every weakness. If a gesture is not good enough, redo it instead of delivering.

PACKAGING (keep each ZIP well under 20 MB)
Two characters per ZIP, as in steps 1-2: myMan-05D-pickme-steps3-5-CLAUDE-part-01.zip ... part-06.zip (part-01 = mum-tote + dad-bbq, 02 = doctor-friend + pearl-mermaid, 03 = forest-elf + cloud-witch, 04 = planet-astronaut + duck-ninja, 05 = retro-pilot + bamboo-panda, 06 = owl-professor + flower-axolotl). Same folder layout as before: stage5/pick-me/<id>/..., plus README-CLAUDE.md, MASTER-QC.json and FILE-INDEX-05D.json covering these 12 characters. Do not repeat the 8 characters already delivered.
```

## What is in the reference ZIP
- idle-endpoints/: frame 00 and frame 11 of the idle animation of each of the 12 characters (the exact first and last frame of the pick-me).
- example-delivered-dragon-cub/: one delivered result (manifest, QC report, RGBA strip, preview GIF, contact sheet) to copy the format from.

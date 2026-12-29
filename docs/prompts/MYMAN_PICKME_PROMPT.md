# MyMan - "pick me" animations for the 20 characters that have none

(Paste into the ChatGPT chat that made the animations. Attach: the ZIP "myMan-pickme-references.zip" from this folder, plus the animation ZIPs of the characters of each step: myMan-03-NN-<id>-animation.zip.)

```
PICK-ME ANIMATIONS - 20 CHARACTERS, FIVE STEPS OF FOUR.

What it is: a short, cheerful one-shot "pick me!" moment (the character gets the person's attention), played in the app when you open a contact's card. Four characters already have it (football-kid, young-wizard, flower-robot, barista-cat): copy EXACTLY their method, format and quality. The barista-cat example (manifest, QC report, RGBA strip, preview GIF, contact sheet) is attached.

THE 20 CHARACTERS (4 per step; do one step per ZIP, then stop for my "continue")
Step 1: grandpa-guitar, teen-painter, dragonfly-fairy, dragon-cub
Step 2: camera-alien, backpack-inventor, shell-otter, golden-retriever
Step 3: mum-tote, dad-bbq, doctor-friend, pearl-mermaid
Step 4: forest-elf, cloud-witch, planet-astronaut, duck-ninja
Step 5: retro-pilot, bamboo-panda, owl-professor, flower-axolotl

SPEC PER CHARACTER (same as the existing four)
- ONE strip of 12 frames, each frame 640x640, laid out horizontally: 7680x640. Duration 1500 ms in total (125 ms per frame). One-shot, not a loop.
- Frame 0 = EXACTLY the first frame of that character's existing idle animation (the app enters from the calm pose) and frame 11 = EXACTLY the last frame of idle (it leaves back to calm). Reuse the pixels from the attached animation ZIP; do not redraw them.
- The 10 frames in between: a clear, friendly "pick me" gesture that fits the character and keeps the same costume, props, lighting, scale and registration (baseline and horizontal centre do not drift more than 1 px between frames). Make the gesture readable at 96 px: for example waving a hand or paw, hopping, lifting the prop towards the viewer, a happy bounce, a wink with a sparkle. Avoid anything that needs a body part that is not visible (the characters are cut at the waist/chest).
- Each pose must be drawn properly from your native high-resolution art (no morphing, no cross-dissolve, no code-generated deformation, no duplicated frames).
- Two versions of the strip: RGBA PNG (authoritative) and RGB PNG on pure #FF00FF with no magenta anywhere in the art. Plus a preview GIF (12 frames, 1500 ms) and a contact sheet JPG.
- Family friendly, no text, no brands.

QC BEFORE DELIVERING (report honestly)
1. Frame 0 and frame 11 match the idle endpoints pixel for pixel (state the count of differing pixels).
2. Baseline/centre drift, no canvas clipping, no near-magenta foreground, RGB equals the RGBA over magenta.
3. List any weakness. If a gesture is not good enough, redo it instead of delivering.

PACKAGING
One ZIP per step, each well under 20 MB (4 strips of about 4.5 MB RGBA + 4 MB magenta is too big: deliver the RGBA strip, the preview GIF, manifest.json and QC-REPORT.md for each character, and put the magenta strips in a second ZIP if you want to include them. The app only needs the RGBA strips). Name: myMan-05D-pickme-step1.zip ... step5. Folder layout like the barista-cat example: stage5/pick-me/<id>/<id>-pick-me-rgba.png, manifest.json, QC-REPORT.md, <id>-pick-me-preview.gif. Finally one JSON index with size and SHA-256 of every file.
```

## Notes
- The app only plays pick-me where the gallery shows it today; if you want it on the contact card too, tell me later (it is a small change).
- If a step comes back with problems in one character, send only that character again.

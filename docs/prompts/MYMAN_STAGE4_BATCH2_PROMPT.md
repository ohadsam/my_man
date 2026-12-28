# MyMan - Stage 4 CONTINUATION: layered face kits for the other 12 characters

(Paste into the same ChatGPT chat that made the first Stage 4 kits. Attach everything in the ZIP "myMan-stage4-batch2-references.zip" plus the original high-resolution static packages listed at the end.)

```
CONTINUATION OF STAGE 4 - LAYERED CUT-OUT KIT, BATCH 2 OF 2.

Context: in batch 1 you made layered kits for 12 characters (grandpa-guitar, teen-painter, football-kid, young-wizard, dragonfly-fairy, dragon-cub, flower-robot, camera-alien, backpack-inventor, barista-cat, shell-otter, golden-retriever). The app now has idle/happy/tap animations for ALL 24 characters, but only those 12 have face layers. The 12 below still have none. Make their kits with EXACTLY the same method, layer names, registration and file format as batch 1. A complete example kit (barista-cat) and the runtime-policy.json / README from batch 1 are attached: copy their structure and naming exactly.

WHAT THE APP USES THEM FOR (so you know what must be perfect): swapping the face on the card: neutral, blink (eyes-closed), smile (mouth-open-smile) and surprised "oh" (mouth-oh + brows-raised). Nothing else is animated from the layers: all joint rotations stay locked at 0 degrees, so do not spend effort on articulated motion, but DO fill hidden areas behind eyes/mouth/brows so a swap never shows a hole or a double face.

THE 12 CHARACTERS (use the final STATIC art of each, 1024x1024, as the single source of truth - do not redesign anything)
Everyday: mum-tote, dad-bbq, doctor-friend
Fantasy: pearl-mermaid, forest-elf, cloud-witch
Cosmic & Tech: planet-astronaut, duck-ninja, retro-pilot
Animals: bamboo-panda, owl-professor, flower-axolotl

PER CHARACTER (same as batch 1)
- Canvas 1024x1024, ALL layers registered on the same canvas and origin, never centred or stretched individually.
- Layers: body+clothes, back-hair/ears, head-base, eyes-open, eyes-closed, mouth-closed, mouth-open-smile, mouth-oh, brows-neutral, brows-raised, front-hair/hat (or accessory in front), left-arm+prop, right-arm (left/right as seen by the viewer, like batch 1). Add a tail/extra layer only if the character has one (axolotl gills/tail, panda none). If a layer does not exist anatomically (for example brows on a character without brows, hat on a character without one), include a transparent N/A placeholder like batch 1 and say so.
- Variant groups: eyes, mouth, brows - exactly one active at a time; defaults eyes-open, mouth-closed, brows-neutral.
- Each layer in two versions: alpha PNG (RGBA) and magenta PNG (#FF00FF background, no magenta in the art). Alpha PNG is authoritative.
- Fill occluded areas behind overlapping parts. Eyes/mouth/brows layers must align pixel-exactly with the head-base so the neutral assembly equals the static art (state this check and its result in the QC).
- manifest.json per character with the same schema as the example (id, stage, canvas, layers with zOrder, group, variantGroup, default, pivotPx, boundsInclusive, alpha, magenta path, groups, rotationConvention, registration). Pivot points may be approximate; say they are.
- No crossfades: every state is a clean whole-layer swap. Family friendly, no text, no brands. Do not change the static art.

QC YOU MUST DO BEFORE DELIVERING (and report honestly)
1. Reassemble neutral, blink, smile and oh for every character and show a contact sheet.
2. Check neutral == static art (difference should be near zero), no holes when swapping, no magenta fringe, nothing touching the canvas edge.
3. List every defect and every N/A slot. If something is not good enough, fix it instead of delivering it.

PACKAGING
Deliver in TWO ZIPs of six characters each (about 10-12 MB each, so it works under any upload limit): myMan-04B-everyday-fantasy-runtime.zip (mum-tote, dad-bbq, doctor-friend, pearl-mermaid, forest-elf, cloud-witch) and myMan-04C-cosmic-animals-runtime.zip (planet-astronaut, duck-ninja, retro-pilot, bamboo-panda, owl-professor, flower-axolotl). Same folder layout as batch 1: stage4/<id>/alpha/*.png, stage4/<id>/magenta/*.png, stage4/<id>/manifest.json, README-CLAUDE.md, QC-REPORT.md, integration-policy.json. Also give me ONE updated runtime-policy.json that lists all 24 characters (the 12 old + these 12; keep the old entries exactly as they were), and one index JSON with size, pixel size and SHA-256 of every file.
If your limits allow ZIPs larger than 20 MB, tell me, but keep to the two-ZIP split anyway.

Deliver in 2 steps (the 6 characters of one ZIP at a time) and stop after each for my "continue".
```

## Attach these too (original high-resolution static packages)
- myMan-02-01-everyday-static.zip -> mum-tote, dad-bbq, doctor-friend
- myMan-02-02-fantasy-static.zip -> pearl-mermaid, forest-elf, cloud-witch
- myMan-02-03-cosmic-tech-static.zip -> planet-astronaut, duck-ninja, retro-pilot
- myMan-02-04-animals-static.zip -> bamboo-panda, owl-professor, flower-axolotl
- Optional: myMan-04-animals-runtime.zip (contains the full barista-cat example kit; a copy is also in this ZIP under example-kit-barista-cat/).

## Optional later (not needed now): pick-me animations for the 12 new characters
Only shown in the gallery. If you want them later, ask for 12-frame, 1500 ms pick-me strips like the batch 1 pick-me files (football-kid, young-wizard, flower-robot, barista-cat were the examples).

# MyMan - duck-ninja: the two missing face pieces (Stage 4 completion)

Paste into the same ChatGPT chat that produced the duck-ninja partial kit (the one marked "do not integrate"). Attach duck-ninja-static-alpha.png and DEFERRED.json from this folder, and your own partial duck-ninja kit (myMan-stage4-batch2-duck-ninja-PARTIAL-runtime.zip).

```
COMPLETE THE DUCK-NINJA STAGE 4 KIT - only the two missing pieces.

You delivered the duck-ninja layered kit without `mouth-oh` and `brows-raised`, so the app could not use it (DEFERRED.json attached). Everything else in the kit was fine: do NOT change, redraw or re-export any layer that already exists. Create only:
1. mouth-oh   - a small round surprised "oh" mouth that replaces mouth-closed (same variant group "mouth").
2. brows-raised - the eyebrows lifted higher than brows-neutral (same variant group "brows").

Rules (same as every other kit):
- Canvas 1024x1024, same registration/origin as all other duck-ninja layers, never centred or stretched on its own. Match the drawing style, outline weight, colours and lighting of the existing duck-ninja mouth and brows exactly. Use the attached static art as the identity reference. Do not change the static art.
- Each in two versions: alpha PNG (RGBA, authoritative) and magenta PNG (#FF00FF background, no magenta in the art). Fill whatever the new shape uncovers so a swap never shows a hole or a double face.
- Add both layers to duck-ninja/manifest.json with the same schema as the neighbouring layers (id, zOrder identical to the matching neutral layer, group, variantGroup, default false, pivotPx, boundsInclusive, alpha, magenta), and update integration-policy.json and inventory.json.
- Do NOT use crossfade, morph or code-generated deformation of the existing mouth/brows if it shows; draw them properly.

QC before delivering (report honestly):
1. Reassemble neutral, blink, smile and oh and show a contact sheet.
2. Neutral must still equal the static art (0 changed pixels), oh must differ only in the face area, no canvas-edge contact, no near-magenta foreground pixels, RGB partner equals alpha over magenta.
3. List every defect. If it is not good enough, fix it instead of delivering.

PACKAGING: ONE ZIP, well under 20 MB: myMan-04D-duck-ninja-runtime.zip with the complete duck-ninja kit (all layers, old and new, in stage4/duck-ninja/alpha, magenta, manifest.json, README-CLAUDE.md, QC-REPORT.md, integration-policy.json, inventory.json) plus the short index entry (size, pixel size, SHA-256 of each file).
```

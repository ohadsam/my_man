# Independent myMan QA — Stage 2 & 3

12 source ZIPs checked CRC; 36 strips / 384 positions; 324 unique selected source PNG files (27 per character), all selected source dimensions 1254×1254. File dimensions independently verified, generation provenance based on producer reports. 36 states all correct dimensions, distinctive intermediate frames (only endpoints reused), same initial pose across each character’s 3 states, correct GIF timing, no canvas-edge clipping, exact magenta at all four corners. Baseline range 0–1 pixels. Horizontal silhouette center changes can reflect intentional prop/wing/arm motion, not necessarily base drift. No Android device playback performed.

| Character | Max baseline shift px | Max silhouette center range px | Near-magenta flagged px/frame (max) | Visual notes |
|---|---:|---:|---:|---|
| camera-alien | 1 | 1.5 | 530 | Three antennae and camera retained. Camera lift clear, flash small; near-magenta edge pixels. |
| shell-otter | 1 | 10.0 | 676 | Shell retained beside ear, grin and paw gesture. Whisker edge pixels; quick pop/settle. |
| teen-painter | 0 | 32.5 | 2102 | Clear brush gestures and blink. Curl, brush angle and palette drift; notable near-magenta edge pixels. |
| backpack-inventor | 0 | 1.0 | 0 | Glasses, clockwork bird and backpack retained. Bird motion very subtle; face/props show small drawing variations. |
| barista-cat | 0 | 36.5 | 0 | Cup presentation, tails and blink clear. Tail/hand silhouette changes noticeably; fast tap. |
| dragon-cub | 0 | 11.5 | 0 | Heart puff, flower and scarf retained. Quick expression and tail/wing shifts. |
| dragonfly-fairy | 0 | 9.0 | 0 | Modest clothing, four wings and lantern retained. Wing flutter and tap peak have brisk transitions. |
| flower-robot | 1 | 34.5 | 0 | Heart display and flower offer clear. Antenna comes close to top in tap; abrupt pop and small flower variations. |
| football-kid | 0 | 25.5 | 0 | Clear raised-fist celebration; football and backpack retained. Subtle idle and rapid arm movement. |
| golden-retriever | 1 | 18.0 | 858 | Ball retained, clear ear bounce. Fur edges and ear motion vary; brisk transitions. |
| grandpa-guitar | 1 | 1.0 | 6 | Clear blink and two strums. Minor finger/string variation and abrupt grin closure. |
| young-wizard | 0 | 8.0 | 0 | Floating book and sparkles visible. Page turn subtle; minor book perspective variation. |

## Remaining issues
- Magenta-like threshold (R>215, B>215, G<65 but not pure magenta) flags painter, alien, otter, retriever, and very few pixels on guitarist. These are largely candidate fringe/antialias pixels, not definitive contamination. Do not remove purple foreground indiscriminately. Original magenta PNGs unchanged; offline keying and test on dark/light UI needed.
- Independently drawn frames exhibit micro-variation in textures, accessory shape and facial detail; brief happy/tap changes can look abrupt. Baseline is stable but exact horizontal anchor cannot be inferred from moving silhouette bounds. No perfect seamlessness claim.
- Robot tap antenna approaches the margin; no clipping found.
- Stage 4 and 5 are not yet produced. Stage 1 is style exploration, not included in production packs.
- Visual review done using all strip frames at 120px with approved static reference. Original producer reports provide additional detailed review.
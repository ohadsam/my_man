# myMan — Stage 4 central acceptance and Claude handoff
Date: 2026-12-25
Scope: 12 characters; independent decoding, format/background/bounds validation, reconstruction of neutral, blink, open-smile and surprise, visual review of dark-background preview. Not an Android/device test or full articulated motion certification. All release limb/head angles intentionally locked at 0.

## Results
- 12 character sets, 162 layer slots, 324 runtime PNGs; all pairs RGB/RGBA 1024×1024. Two transparent N/A slots (alien hat, retriever left arm) intentionally included for schema compatibility. All other slots contain artwork.
- Every alpha-zero pixel in RGB partner exactly #FF00FF; alpha-to-magenta recomposition matches within 2 channel values for every pixel. No alpha extents touching canvas edges. No missing required IDs or incorrect variant defaults.
- All 36 expression swaps produce distinct pixels; dark-background contact proof reviewed. No apparent clipping or major visual assembly defect at preview scale. Retriever ball disappears on speech variants rather than animated release.
- Robot original manifest reported tighter bounds than nonzero alpha; normalized 13 bounds only, artwork unchanged.
- Camera alien contains 5 near-magenta foreground pixels (R/B ≥245, G ≤10, alpha >127); others have none by this strict test. Subtle pink/purple fringe may remain especially hair/fur; checks cannot certify all edge color. No automatic repaint.
- Original source QC documents retained; source-reported IoU and rotation trials were not independently repeated against native masters.

## Known motion limitations
| Character | Experimental endpoint range (L/R degrees; NOT release approval) | Defect/limit |
|---|---|---|
| flower-robot | ±10 / ±10 | Slight arm silhouette/shading drift, LED glow reduced; shoulder overlaps at larger angles. Normalized manifest bounds. |
| backpack-inventor | ±0 / ±0 | Mechanical bird two-hand contact fails at small angles; lock arms. |
| barista-cat | ±3 / ±3 | Small seams at tail/shoulder, fur/whisker fringe possible. |
| camera-alien | ±0 / ±0 | Camera two-hand grip restricted; hat N/A. Five near-pure-magenta foreground pixels across two layers. |
| dragon-cub | ±5 / ±5 | Tail/wings fixed; horn/fin occlusion approximated. |
| dragonfly-fairy | ±3 / ±3 | Four wings in one layer; sleeve/wing seams at larger angles. |
| football-kid | ±0 / ±0 | Ball and strap contact break at ±10°; neutral only. |
| golden-retriever | ±0 / ±0 | Left arm N/A; ball in default mouth variant disappears on speech; no drop animation. Foreleg can protrude; lock. |
| grandpa-guitar | ±0 / ±0 | Guitar two-hand contact; cardigan seams/holes; ±1° strumming arm conditional only. |
| shell-otter | ±3 / ±5 | Shell/cheek contact constrains arm; reconstructed fur seam possible. |
| teen-painter | ±0 / ±0 | Hidden shoulders incomplete; sleeve/waist notches at ±10°, possible hair fringe. |
| young-wizard | ±5 / ±5 | Shoulder seams and book/finger collision at large angles. |

## Integration
- Extract all runtime ZIPs into one root. Use stage4/<id>/manifest.json; sort ascending zOrder; for each variant group activate exactly one alternative. Non-variant default=false stays inactive. Do not assume identical z-order across characters or infer left/right from screen position.
- Use alpha PNG directly, common full 1024×1024 coordinates. Do not crop or rescale parts independently or key magenta in app.
- For speech use mouth-closed / mouth-oh / mouth-open-smile; on retriever use mouth-ball only at rest, mouth-closed during speech. Never overlay mouth variants. Robot is digital LED face.
- All release independent transforms at zero; shared whole-character transform can move all layers together. Independent joint motion needs further art/QA. Per-character ranges are static trials, not continuous proof.
- Use Stage 3 full-frame strips for substantial actions. Stage 4 is for blinking and simple lip flap, not arbitrary IK/limb rotation.
- Original source archives and proofs remain in separate user-uploaded archives plus flower-robot pilot. Superseded alien and inventor versions excluded. These are not duplicated in runtime.
- All ZIPs independently extractable, each below 20,000,000 bytes.
- Remaining: Stage 5 effects, profile rings, pick-me animations; final consolidated report; Android integration and animation timing tests.

# myMan — original art kit

Chosen concept 2: Close Heart. Concept sheet rows 1–6; columns light, dark, app, one-colour.

The Closers model sheet and avatar grid: 5 columns × 4 rows; reading order left-to-right in each row for deterministic slicing. See avatar-order.json. Individual avatar PNGs have matching 512×512 canvas and shoulder baseline at y=448. All character, overlay, empty-state and onboarding files use the #FF00FF key.

Motion strips are rendered frames, not cross-dissolves. See motion-manifest.json for frame timing and slicing. First frame is a resting pose for IDLE, a still waving pose for HAPPY (effect first and last blank). Happy is a gentle wave with a smile, not a jump, to keep baseline fixed.

Icons are 24×24 SVG with currentColor strokes and no branded graphics. Directional icons (chevrons, export/import) are semantic and can be mirrored when appropriate. The duplicated shield request is interpreted as two distinct variants.

Android integration: use adaptive foreground keyed to transparent before combining with the separate background; the source background is intentionally magenta. The themed icon uses black on transparency. Lockup text is allowed only in the lockups.

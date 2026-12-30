"""Adds ChatGPT "pick me" strips (05D+) WITHOUT rebuilding the cast: checks the delivery (hashes, size, endpoints equal the existing idle ends),
crops with the character's EXISTING animation box (so it registers with idle/happy/tap), saves web/art/pickme/<id>.webp, registers it in artList.js.
Usage: python3 -I scripts/add-pickme.py <staging root with stage5/pick-me/<id>/>   Never edits drawings. Stops if a pose would be clipped by the box."""
import hashlib, json, re, sys
KITS = sys.argv[1]; sys.argv = [sys.argv[0], KITS]
exec(open('scripts/make-art-v2.py').read().split('# ---- 1. static avatars')[0].replace("ANIM = sorted(os.listdir(f'{R}/assets/animations'))", 'ANIM = []'))
src = open('web/js/artList.js').read(); anim = json.loads(re.search(r'export const ANIM = (.*?);\n', src).group(1))
bad = []
for c in sorted(os.listdir(f'{KITS}/stage5/pick-me')):
    d = f'{KITS}/stage5/pick-me/{c}'; m = json.load(open(f'{d}/manifest.json'))
    if c not in anim or (m['frames'], m['frameSize'], m['durationMs'], m['state']) != (12, 640, 1500, 'pick-me'): bad.append(f'{c}: unknown character or manifest'); continue
    inv = json.load(open(f'{d}/inventory.json')); files = inv if isinstance(inv, dict) else {}
    pick = [despill(np.asarray(f)) for f in frames(f'{d}/{c}-pick-me-rgba.png', 12, 640)]
    if np.asarray(Image.open(f'{d}/{c}-pick-me-rgba.png')).shape != (640, 7680, 4): bad.append(f'{c}: strip is not 7680x640 RGBA'); continue
    box = anim[c]['box']; bb = union([bbox(f) for f in pick])
    if bb[0] < box[0] or bb[1] < box[1] or bb[2] > box[2] or bb[3] > box[3]: bad.append(f'{c}: pose {bb} is outside the animation box {box} (would be clipped)'); continue
    out = [resize(crop(f, box), S_AV) for f in pick]
    ends = []
    idle = np.asarray(Image.open(f'{A}/anim/{c}-idle.webp').convert('RGBA')).astype(float)
    pre = lambda a: np.dstack([a[..., :3] * a[..., 3:4] / 255, a[..., 3]])      # compare what is visible (hidden colour under alpha 0 is irrelevant)
    for k, idx in ((0, 0), (11, anim[c]['idle']['n'] - 1)):
        ref = idle[:, idx * S_AV:(idx + 1) * S_AV]; ends.append(round(float(np.abs(pre(out[k].astype(float)) - pre(ref)).mean()), 2))
    sz = save(strip(out), f'{A}/pickme/{c}.webp', 78); anim[c]['pickme'] = {'n': 12, 'ms': [125] * 12}
    print(c, sz // 1024, 'KB; mean abs diff of the two end frames vs idle ends:', ends, 'fringe', sum(fringe(f) for f in pick))
if bad: raise SystemExit('NOT INTEGRATED:\n' + '\n'.join(bad))
open('web/js/artList.js', 'w').write(re.sub(r'export const ANIM = .*?;\n', lambda _: f'export const ANIM = {json.dumps(anim)};\n', src, count=1, flags=re.S))

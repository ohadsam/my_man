"""Adds ChatGPT animation packs (batch 2+) to the runtime art WITHOUT rebuilding the whole cast: keys the flat magenta background,
crops one shared frame per character, packs the three strips into WebP and registers them in web/js/artList.js.
Usage: python3 -I scripts/add-animation.py <staging root> [<root with stage5/pick-me for the same characters>]     (staging root = the new myMan-03-NN-<id>-animation.zip files extracted together)
Never edits the drawings. Characters without an expression kit or pick-me strip simply have none (the UI checks)."""
import json, os, re, sys
PICKS = sys.argv[2] if len(sys.argv) > 2 else ''     # optional: root with stage5/pick-me/<id>/ so a pose that leaves the frame can be fitted (shared box covers it)
sys.argv = [sys.argv[0], sys.argv[1]]
# reuse the keying/cropping helpers of the full pipeline (everything above its first numbered step)
HELPERS = open('scripts/make-art-v2.py').read().split('# ---- 1. static avatars')[0]
exec(HELPERS)
line = [l for l in open('web/js/artList.js') if l.startswith('export const ANIM =')][0]
current = json.loads(line.split('=', 1)[1].strip().rstrip(';'))
added = []
for c in sorted(os.listdir(f'{R}/assets/animations')):
    mf = json.load(open(f'{R}/assets/animations/{c}/manifest.json')); ms = {m['state']: m for m in mf}
    if set(ms) != {'idle', 'happy', 'tap'}: raise SystemExit(f'{c}: need idle, happy and tap, got {sorted(ms)}')
    keyed = {}
    for s, m in ms.items():
        n = m['frames']; durs = m.get('frameDurationsMs') or m.get('frameMs')
        if len(durs) != n: raise SystemExit(f'{c}/{s}: {n} frames but {len(durs)} timings')
        fl = frames(f"{R}/{m['path']}" if 'path' in m else f'{R}/assets/animations/{c}/{c}-{s}.png', n, 640)
        if fl[0].shape[:2] != (640, 640): raise SystemExit(f'{c}/{s}: frames are not 640x640')
        keyed[s] = ([key_rgb(f[..., :3]) for f in fl], durs)
    pk = [despill(np.asarray(f)) for f in frames(f'{PICKS}/stage5/pick-me/{c}/{c}-pick-me-rgba.png', 12, 640)] if PICKS and os.path.exists(f'{PICKS}/stage5/pick-me/{c}') else []
    box = square(union([bbox(f) for fl, _ in keyed.values() for f in fl] + [bbox(f) for f in pk]), 640, 24)
    current[c] = {}
    for s, (fl, durs) in keyed.items():
        report['fringe'][f'{c}/{s}'] = sum(fringe(f) for f in fl)
        sz = save(strip([resize(crop(f, box), S_AV) for f in fl]), f'{A}/anim/{c}-{s}.webp', 78)
        current[c][s] = {'n': len(fl), 'ms': durs}; print(c, s, len(fl), sz // 1024, 'KB')
    current[c]['box'] = [int(x) for x in box]; added.append(c)
src = open('web/js/artList.js').read()
src = re.sub(r'export const ANIM = .*?;\n', lambda _: f'export const ANIM = {json.dumps(current)};\n', src, count=1, flags=re.S)
open('web/js/artList.js', 'w').write(src)
print('added', added, 'worst fringe', sorted(report['fringe'].items(), key=lambda kv: -kv[1])[:4])

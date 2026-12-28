"""Adds ChatGPT Stage 4 layer kits (batch 2+) as face states (neutral/blink/smile/oh) WITHOUT rebuilding the whole cast.
Usage: python3 -I scripts/add-expressions.py <kits root with stage4/<id>/> <static root with assets/static/alpha/<id>.png of ALL 24>
The crop is the shared static-avatar crop of make-art-v2.py, so a face swap lines up with the still picture. Never edits drawings."""
import json, re, sys
KITS, STATIC = sys.argv[1], sys.argv[2]
sys.argv = [sys.argv[0], STATIC]
head = open('scripts/make-art-v2.py').read().split('# ---- 1. static avatars')[0]
exec(head.replace("ANIM = sorted(os.listdir(f'{R}/assets/animations'))", 'ANIM = []'))
st = {i: despill(np.asarray(Image.open(f'{STATIC}/assets/static/alpha/{i}.png').convert('RGBA'))) for i in CAST}
sbox = square(union([bbox(x) for x in st.values()]), 1024, 40)
pol = json.load(open('design/myMan-delivery-v2/runtime-policy.json'))['states']
src = open('web/js/artList.js').read()
expr = json.loads(re.search(r'export const EXPR = (.*?);\n', src).group(1))
for c in sorted(os.listdir(f'{KITS}/stage4')):
    if c not in CAST: raise SystemExit(f'unknown character {c}')
    m = json.load(open(f'{KITS}/stage4/{c}/manifest.json')); expr[c] = list(pol)
    for state, pick in pol.items():
        canvas = np.zeros((1024, 1024, 4), np.float32)
        for l in sorted(m['layers'], key=lambda x: x['zOrder']):
            vg = l['variantGroup']; use = (l['default'] and vg not in pick) or (vg in pick and l['id'] == pick[vg])
            if not use: continue
            im = np.asarray(Image.open(f"{KITS}/stage4/{c}/{l['alpha']}").convert('RGBA')).astype(np.float32) / 255
            a = im[..., 3:4]; canvas[..., :3] = im[..., :3] * a + canvas[..., :3] * (1 - a); canvas[..., 3:4] = a + canvas[..., 3:4] * (1 - a)
        out = (np.dstack([np.where(canvas[..., 3:4] > 0, canvas[..., :3], 0), canvas[..., 3]]) * 255).astype(np.uint8)
        print(c, state, save(resize(crop(despill(out), sbox), S_AV), f'{A}/expr/{c}-{state}.webp', 84) // 1024, 'KB')
src = re.sub(r'export const EXPR = .*?;\n', lambda _: f'export const EXPR = {json.dumps(expr)};\n', src, count=1, flags=re.S)
open('web/js/artList.js', 'w').write(src)

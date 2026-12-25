"""Builds ALL runtime art of the V2 cast from the ChatGPT delivery (never edits the drawings: only keys the flat magenta
background, crops to one shared frame per character, downsizes and packs into WebP).
Usage: python3 -I scripts/make-art-v2.py <staging root>      (staging root = all 26 packs + master index extracted together)
Writes web/art/{avatars,anim,expr,effects,rings,pickme}/*.webp, web/js/avatarList.js, web/js/artList.js and docs/ART_REPORT.json."""
import json, os, sys
import cv2, numpy as np
from PIL import Image
R = sys.argv[1]; A = 'web/art'; S_AV = 192; S_FX = 256
MAG = np.array([255, 0, 255], np.float32)
WORLDS = [['grandpa-guitar', 'mum-tote', 'teen-painter', 'dad-bbq', 'football-kid', 'doctor-friend'],
 ['young-wizard', 'dragonfly-fairy', 'dragon-cub', 'pearl-mermaid', 'forest-elf', 'cloud-witch'],
 ['planet-astronaut', 'flower-robot', 'camera-alien', 'duck-ninja', 'retro-pilot', 'backpack-inventor'],
 ['barista-cat', 'bamboo-panda', 'owl-professor', 'shell-otter', 'flower-axolotl', 'golden-retriever']]
CAST = [i for w in WORLDS for i in w]
ANIM = sorted(os.listdir(f'{R}/assets/animations'))
report = {'fringe': {}, 'bytes': {}}

def key_rgb(rgb):
    """Magenta background -> alpha. Only background that touches the border (or big enclosed pockets) is removed, so purple/pink
    clothing is safe; a thin anti-alias band next to the background gets soft alpha + despill."""
    a = rgb.astype(np.float32)
    d = np.linalg.norm(a - MAG, axis=2)
    core = (d < 40).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(core, connectivity=4)
    bg = np.zeros(core.shape, bool)
    h, w = core.shape; border = set(lab[0].tolist() + lab[-1].tolist() + lab[:, 0].tolist() + lab[:, -1].tolist())
    for i in range(1, n):
        if i in border or st[i, cv2.CC_STAT_AREA] >= 150: bg |= lab == i
    band = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~bg
    m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255.0, 0, 1)
    alpha = np.ones(core.shape, np.float32); alpha[bg] = 0
    soft = 1 - np.clip((m - 0.2) / 0.6, 0, 1); alpha[band] = soft[band]
    a_ = np.maximum(alpha, 1e-3)[..., None]
    un = np.clip((a - (1 - a_) * MAG) / a_, 0, 255)
    out = np.where(band[..., None], un, a)
    out[bg] = 0
    return np.dstack([out, alpha * 255]).astype(np.uint8)

def despill(rgba):
    """Alpha inputs: remove magenta tint from semi-transparent edge pixels only."""
    r = rgba.astype(np.float32); al = r[..., 3]
    edge = (al > 0) & (al < 250)
    spill = np.clip(np.minimum(r[..., 0], r[..., 2]) - r[..., 1], 0, 255)
    k = np.where(edge, 0.8, 0.0) * np.where(spill > 40, 1, 0)
    r[..., 0] -= spill * k * 0.5; r[..., 2] -= spill * k * 0.5
    r[..., :3] = np.clip(r[..., :3], 0, 255)
    return r.astype(np.uint8)

def fringe(rgba):
    """Count visible (alpha>100) pixels that look like the key colour: the QC number for edge contamination."""
    r = rgba.astype(np.float32); m = (np.minimum(r[..., 0], r[..., 2]) - r[..., 1]) / 255
    edge = (r[..., 3] > 100) & (r[..., 3] < 255)
    return int(((m > 0.45) & edge & (r[..., 0] > 200) & (r[..., 2] > 200)).sum())

def resize(rgba, size):
    p = rgba.astype(np.float32); p[..., :3] *= p[..., 3:4] / 255        # premultiplied resize = no dark/pink halos
    p = cv2.resize(p, (size, size), interpolation=cv2.INTER_AREA)
    al = p[..., 3:4]; p[..., :3] = np.where(al > 0, p[..., :3] * 255 / np.maximum(al, 1e-3), 0)
    return np.clip(p, 0, 255).astype(np.uint8)

def bbox(rgba):
    ys, xs = np.where(rgba[..., 3] > 8)
    return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else None

def union(boxes):
    b = [x for x in boxes if x]; return (min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b))

def square(box, canvas, pad):
    l, t, r, b = box; side = min(canvas, max(r - l, b - t) + pad); cx, cy = (l + r) // 2, (t + b) // 2
    x = min(max(0, cx - side // 2), canvas - side); y = min(max(0, cy - side // 2), canvas - side); return (x, y, x + side, y + side)

def crop(rgba, box): return rgba[box[1]:box[3], box[0]:box[2]]
def frames(path, n, fs): im = np.asarray(Image.open(path)); return [im[:, i * fs:(i + 1) * fs] for i in range(n)]
def save(arr, path, q=80):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(arr, 'RGBA').save(path, 'WEBP', quality=q, alpha_quality=88, method=6); return os.path.getsize(path)
def strip(fr): return np.concatenate(fr, axis=1)
def rgba_of(a): return a if a.shape[2] == 4 else np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])

# ---- 1. static avatars: one shared crop for the whole cast (keeps relative sizes) ----
st = {i: despill(np.asarray(Image.open(f'{R}/assets/static/alpha/{i}.png').convert('RGBA'))) for i in CAST}
sbox = square(union([bbox(x) for x in st.values()]), 1024, 40)
for i, im in st.items():
    report['fringe'][f'static/{i}'] = fringe(im)
    save(resize(crop(im, sbox), S_AV), f'{A}/avatars/{i}.webp', 86)

# ---- 2. animated characters: keyed strips, one shared crop per character, frames registered ----
anim = {}
for c in ANIM:
    ms = {m['state']: m for m in json.load(open(f'{R}/assets/animations/{c}/manifest.json'))}
    pm = json.load(open(f'{R}/stage5/pick-me/{c}/manifest.json')) if os.path.isdir(f'{R}/stage5/pick-me/{c}') else None
    keyed = {s: [key_rgb(f) for f in frames(f"{R}/{m['path']}", m['frames'], 640)] for s, m in ms.items()}
    pick = None
    if pm:
        pick = [despill(np.asarray(f)) for f in frames(f'{R}/stage5/pick-me/{c}/{c}-pick-me-rgba.png', 12, 640)]
    allf = [f for fl in keyed.values() for f in fl] + (pick or [])
    box = square(union([bbox(f) for f in allf]), 640, 24)
    anim[c] = {}
    for s, fl in keyed.items():
        report['fringe'][f'{c}/{s}'] = sum(fringe(f) for f in fl)
        sz = save(strip([resize(crop(f, box), S_AV) for f in fl]), f'{A}/anim/{c}-{s}.webp', 78); report['bytes'][f'anim/{c}-{s}'] = sz
        anim[c][s] = {'n': ms[s]['frames'], 'ms': ms[s]['frameDurationsMs']}
    if pick:
        report['fringe'][f'{c}/pickme'] = sum(fringe(f) for f in pick)
        save(strip([resize(crop(f, box), S_AV) for f in pick]), f'{A}/pickme/{c}.webp', 78); anim[c]['pickme'] = {'n': 12, 'ms': [125] * 12}
    anim[c]['box'] = [int(x) for x in box]

# ---- 3. expressions assembled from the layer kits (neutral / blink / smile / oh), same crop as the static avatars ----
pol = json.load(open(f'{R}/stage4-index/runtime-policy.json'))['states']; expr = {}
for c in ANIM:
    m = json.load(open(f'{R}/stage4/{c}/manifest.json')); expr[c] = list(pol)
    for state, pick in pol.items():
        canvas = np.zeros((1024, 1024, 4), np.float32)
        for l in sorted(m['layers'], key=lambda x: x['zOrder']):
            vg = l['variantGroup']; use = (l['default'] and vg not in pick) or (vg in pick and l['id'] == pick[vg])
            if not use: continue
            im = np.asarray(Image.open(f"{R}/stage4/{c}/{l['alpha']}").convert('RGBA')).astype(np.float32) / 255
            a = im[..., 3:4]; canvas[..., :3] = im[..., :3] * a + canvas[..., :3] * (1 - a); canvas[..., 3:4] = a + canvas[..., 3:4] * (1 - a)
        out = (np.dstack([np.where(canvas[..., 3:4] > 0, canvas[..., :3], 0), canvas[..., 3]]) * 255).astype(np.uint8)
        save(resize(crop(despill(out), sbox), S_AV), f'{A}/expr/{c}-{state}.webp', 84)

# ---- 4. effects (alpha strips) and profile rings ----
fx = json.load(open(f'{R}/stage5/effects-manifest.json')); effects = {}
for e in fx:
    fr = [despill(f) for f in frames(f"{R}/stage5/{e['alpha']}", e['frames'], 512)]
    save(strip([resize(f, S_FX) for f in fr]), f"{A}/effects/{e['id']}.webp", 80)
    effects[e['id']] = {'n': e['frames'], 'ms': e['durationMs'], 'loop': bool(e['loop'])}
rings = []
for r in json.load(open(f'{R}/stage5/rings-manifest.json')):
    save(resize(despill(np.asarray(Image.open(f"{R}/stage5/{r['alpha']}").convert('RGBA'))), S_AV), f"{A}/rings/{r['id']}.webp", 84)
    rings.append(r['id'])
RING_HOLE = round(294 / 512, 4); RING_UNDERLAY = round(336 / 512, 4)

# ---- 5. generated lists ----
old = json.load(open('design/myMan-kit/04-avatar-pack/avatar-order.json'))
fallbacks = sorted(f[:-5] for f in os.listdir(f'{A}/avatars') if f.endswith('.webp') and f[:-5].endswith(('-blob', '-round')))
open('web/js/avatarList.js', 'w').write('// GENERATED by scripts/make-art-v2.py - do not edit.\n' + f'export const AVATARS = {json.dumps(CAST)};\nexport const LEGACY = {json.dumps(old)};\nexport const FALLBACKS = {json.dumps(fallbacks)};\n')
open('web/js/artList.js', 'w').write('// GENERATED by scripts/make-art-v2.py - do not edit.\n' + f'export const ANIM = {json.dumps(anim)};\nexport const EXPR = {json.dumps(expr)};\n'
  f'export const EFFECTS = {json.dumps(effects)};\nexport const RINGS = {json.dumps(rings)};\nexport const RING_HOLE = {RING_HOLE};\nexport const RING_UNDERLAY = {RING_UNDERLAY};\n')
tot = {d: sum(os.path.getsize(f'{A}/{d}/{x}') for x in os.listdir(f'{A}/{d}')) // 1024 for d in ('avatars', 'anim', 'expr', 'effects', 'rings', 'pickme')}
report['totalsKB'] = tot; report['worstFringe'] = sorted(report['fringe'].items(), key=lambda kv: -kv[1])[:8]
json.dump(report, open('docs/ART_REPORT.json', 'w'), indent=1); print(tot, report['worstFringe'][:5])

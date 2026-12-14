"""透過スプライトを共通の枠で切り抜いて、エンジン用の meta.json を書く。
   usage: spritemeta.py <撮ったPNGのフォルダ> <出力フォルダ> <基準の立ち姿の名前>
   standH＝基準の体の高さ(px)。エンジンの chr(name,{h}) は h をこの高さに合わせて拡大縮小する"""
import json, os, sys
from PIL import Image
import numpy as np
SRC, DST, REF = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/', sys.argv[3]
os.makedirs(DST, exist_ok=True)
names = sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.png'))
ims = {n: Image.open(SRC + n + '.png').convert('RGBA') for n in names}
x0 = y0 = 10**9; x1 = y1 = 0
for n, im in ims.items():
    a = np.asarray(im)[:, :, 3]
    ys, xs = np.where(a > 6)
    x0 = min(x0, xs.min()); x1 = max(x1, xs.max()); y0 = min(y0, ys.min()); y1 = max(y1, ys.max())
pad = 8
x0 = max(0, x0 - pad); y0 = max(0, y0 - pad); x1 += pad; y1 += pad
W, H = x1 - x0, y1 - y0
meta = {'w': int(W), 'h': int(H), 'sprites': {}}
def body(n):
    a = np.asarray(ims[n].crop((x0, y0, x1, y1)))[:, :, 3]
    ys, xs = np.where(a > 200)
    return xs, ys
xs, ys = body(REF)
meta['standH'] = int(ys.max() - ys.min())
foot = ys > ys.max() - 25
meta['ax'] = float(xs[foot].mean()); meta['ay'] = float(ys.max())
for n in names:
    m = {}
    if n.startswith('phone_') or n.startswith('prop_'):
        xs, ys = body(n); m = {'ax': float(xs.mean()), 'ay': float(ys.max())}
    meta['sprites'][n] = m
    ims[n].crop((x0, y0, x1, y1)).save(DST + n + '.png')
json.dump(meta, open(DST + 'meta.json', 'w'), indent=1)
print(meta['w'], meta['h'], meta['standH'], meta['ax'], meta['ay'], len(names))

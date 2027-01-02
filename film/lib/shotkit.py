"""カットを描くための共通の枠（引数・カメラ・動き・書き出し）。各回の scene.py の先頭で exec する"""
import sys, os, argparse, time
from airport import *
import numpy as np, timeline
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, default=d, type=ty) for k, d, ty in (('shot', '', str), ('from', 0, int), ('to', -1, int), ('out', '/tmp/o', str), ('samples', 64, int), ('scale', 1.0, float), ('step', 1, int), ('cover', 0, int))]
a = vars(ap.parse_args(sys.argv[1:])); SH = next(s for s in timeline.shots if s['n'] == a['shot']); N = SH['b'] - SH['a']; MARK = SH['mark']; F1 = a['to'] if a['to'] >= 0 else N; sn = a['shot']
random.seed(7); reset(); setup(a['samples'], a['scale'], exposure=.1); S = bpy.context.scene; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .5
w = S.world = bpy.data.worlds.new('w'); w.use_nodes = True; BG = w.node_tree.nodes['Background']; BG.inputs[0].default_value = (.02, .025, .032, 1); per = []; G = A + 'gen/'; X = Vector


def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lerp(p, q, t): return tuple(i + (j - i) * t for i, j in zip(p, q))
def fcs(o): return [f for l in o.animation_data.action.layers for s in l.strips for b in s.channelbags for f in b.fcurves]


def go(o, fn, n=N, st=1, ch=('location',)):
    for k in range(-1, n + 2, st): fn(k); [o.keyframe_insert(c, frame=k) for c in ch]
    for f in fcs(o): [setattr(p, 'interpolation', 'LINEAR') for p in f.keyframe_points]


def cam(pos, lens=30, f=4, hand=.003, fo=None, shake=None):
    """pos(k)→(位置, 見る点)。手持ちの揺れ。shake(k)＝衝撃の揺れの大きさ"""
    c = camera(*pos(0), lens, f); r = random.Random(9); J = [[r.uniform(-1, 1) for _ in range(6)] for _ in range(N + 4)]
    def q(k):
        l, t = pos(k); z = [hand * (math.sin(k * .17 + i * 2.1) + .6 * math.sin(k * .41 + i * 1.3)) for i in range(3)]; l = X(l) + X(z); t = X(t) + X(z[::-1]) * .7; h = shake(k) if shake else 0
        if h: j = J[max(0, k)]; l += X(j[:3]) * h; t += X(j[3:]) * h
        aim(c, l, t, hand * 1.5 * math.sin(k * .11)); p = X(fo(k)) if fo else X(pos(k)[1]); c.data.dof.focus_distance = max(.1, (p - l).dot((t - l).normalized())); c.data.dof.keyframe_insert('focus_distance', frame=k)
    go(c, q, ch=('location', 'rotation_euler')); return c


_T = {}


def ptex(key):
    """煙の絵を、この場面の色づくり（AgX・露出）を通したあとの色にして覚えておく"""
    if key in _T: return _T[key]
    import cv2; q, emit, col = key; t = cv2.imread(G + f'd_puff{q}.png', -1).astype('f4') / 255; t = cv2.resize(t, (256, 256), interpolation=cv2.INTER_AREA); rgb = t[..., 2::-1]; lin = np.where(rgb < .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4) * emit * np.array(col, 'f4'); h, w = lin.shape[:2]
    i = bpy.data.images.new('pt', w, h, float_buffer=True); i.pixels.foreach_set(np.concatenate([lin[::-1], np.ones((h, w, 1))], 2).astype('f4').ravel()); f = f"{a['out']}/_t.png"; im = S.render.image_settings; o = im.file_format, im.quality; im.file_format = 'PNG'; i.save_render(f, scene=S); im.file_format, im.quality = o; bpy.data.images.remove(i); d = cv2.imread(f)[..., :3].astype('f4') / 255; os.remove(f); _T[key] = d * t[..., 3:4], t[..., 3]; return _T[key]


def depth():
    """奥行き（1/(1+距離)）をもう1回さっと描く。光る線と虹は数えない"""
    if 'dpt' not in bpy.data.materials:
        m = bpy.data.materials.new('dpt'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear(); c = n.new('ShaderNodeCameraData'); p = n.new('ShaderNodeMath'); p.operation = 'ADD'; p.inputs[1].default_value = 1; v = n.new('ShaderNodeMath'); v.operation = 'DIVIDE'; v.inputs[0].default_value = 1; e = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial'); L.new(c.outputs['View Z Depth'], p.inputs[0]); L.new(p.outputs[0], v.inputs[1]); L.new(v.outputs[0], e.inputs[1]); L.new(e.outputs[0], o.inputs[0]); wd = bpy.data.worlds.new('blk'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[1].default_value = 0
    V = S.view_layers[0]; im = S.render.image_settings; C = S.cycles; w0 = S.world; o = (C.samples, C.use_denoising, C.use_adaptive_sampling, im.file_format, im.quality, C.filter_width); hid = [q for q in S.objects if q.name.startswith(('bow', 'bst', 'dp', 'spk')) and not q.hide_render]; [setattr(q, 'hide_render', True) for q in hid]; f = f"{a['out']}/_d.exr"
    V.material_override = bpy.data.materials['dpt']; S.world = bpy.data.worlds['blk']; C.samples = 6; C.use_denoising = False; C.use_adaptive_sampling = False; im.file_format = 'OPEN_EXR'; im.color_depth = '32'; S.render.filepath = f; bpy.ops.render.render(write_still=True); V.material_override = None; S.world = w0; C.samples, C.use_denoising, C.use_adaptive_sampling, im.file_format, im.quality, _ = o; [setattr(q, 'hide_render', False) for q in hid]
    i = bpy.data.images.load(f); W_, H_ = i.size; b = np.empty(W_ * H_ * i.channels, 'f4'); i.pixels.foreach_get(b); d = b.reshape(H_, W_, -1)[::-1, :, 0]; bpy.data.images.remove(i); os.remove(f); return 1 / np.maximum(d, 1e-6) - 1


def compose(path):
    """水煙・火の板を手前から順に重ねる。物に当たる所はやわらかく消える"""
    import cv2; from dam import SPR
    if not SPR: return
    Z = depth().astype('f4'); im = cv2.imread(path).astype('f4') / 255; H_, W_ = im.shape[:2]; c = S.camera.data; F_ = c.lens / 36 * H_; A_ = np.zeros((H_, W_, 3), 'f4'); T = np.ones((H_, W_), 'f4')
    for z, x, y, w, h, an, d, key in sorted(SPR, key=lambda q: q[0]):
        cx, cy = W_ / 2 + x / z * F_, H_ / 2 - y / z * F_; pw, ph = w / z * F_, h / z * F_; r = .5 * (abs(pw * math.cos(an)) + abs(ph * math.sin(an))), .5 * (abs(pw * math.sin(an)) + abs(ph * math.cos(an))); x0, x1, y0, y1 = max(0, int(cx - r[0])), min(W_, int(cx + r[0]) + 2), max(0, int(cy - r[1])), min(H_, int(cy + r[1]) + 2)
        if x1 <= x0 + 1 or y1 <= y0 + 1: continue
        t = T[y0:y1, x0:x1]
        if t.max() < .012: continue
        ca, sa = math.cos(an), math.sin(an); m = np.array([[ca / pw, -sa / pw, 0], [sa / ph, ca / ph, 0]]) * 256; ox, oy = x0 - cx, y0 - cy; m[0, 2] = 128 + m[0, 0] * ox + m[0, 1] * oy; m[1, 2] = 128 + m[1, 0] * ox + m[1, 1] * oy; C, al = ptex(key); g = cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP; sz = x1 - x0, y1 - y0; cc = cv2.warpAffine(C, m, sz, flags=g); aa = cv2.warpAffine(al, m, sz, flags=g); k = np.clip((Z[y0:y1, x0:x1] - z) / (min(w, h) * .30 + .02) + .5, 0, 1) * d * t; A_[y0:y1, x0:x1] += cc * k[..., None]; t *= 1 - aa * (k / np.maximum(t, 1e-6))
    o = A_ + im * T[..., None]; o += np.random.default_rng(1).normal(0, .004, o.shape[:2])[..., None]; cv2.imwrite(path, (np.clip(o, 0, 1) * 255 + .5).astype('u1'), [cv2.IMWRITE_JPEG_QUALITY, 96])


def finish():
    os.makedirs(a['out'], exist_ok=True); sp = sys.modules['dam'].SPR if 'dam' in sys.modules else None
    if a['cover']: S.render.use_motion_blur = False
    for k in range(a['from'], F1, a['step']):
        if sp is not None: sp.clear()
        S.frame_set(k); [p_(k) for p_ in per]; f = f"{a['out']}/{SH['a'] + k:05d}.jpg"; S.render.filepath = f; t0 = time.time(); bpy.ops.render.render(write_still=True); t1 = time.time()
        if sp: compose(f)
        print('コマ', k, round(t1 - t0, 1), round(time.time() - t1, 1), len(sp or []), flush=True)

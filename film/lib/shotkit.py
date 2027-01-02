"""カットを描くための共通の枠（引数・カメラ・動き・書き出し）。各回の scene.py の先頭で exec する"""
import sys, os, argparse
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


def finish():
    os.makedirs(a['out'], exist_ok=True)
    if a['cover']: S.render.use_motion_blur = False
    for k in range(a['from'], F1, a['step']):
        S.frame_set(k); [p_(k) for p_ in per]; S.render.filepath = f"{a['out']}/{SH['a'] + k:05d}.jpg"; bpy.ops.render.render(write_still=True)

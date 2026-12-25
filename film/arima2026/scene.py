"""1カットぶんを描く。scene.py --shot home2 --from 0 --to 30 --out fr [--samples 14 --scale 1 --step 1]"""
import sys, os, math, argparse, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
ap = argparse.ArgumentParser(); ap.add_argument('--shot'); ap.add_argument('--from', dest='a', type=int, default=0); ap.add_argument('--to', dest='b', type=int); ap.add_argument('--samples', type=int, default=16); ap.add_argument('--scale', type=float, default=1); ap.add_argument('--out', default='fr'); ap.add_argument('--step', type=int, default=1); ap.add_argument('--at', default=''); A = ap.parse_args()
bpy.ops.wm.read_factory_settings(use_empty=True)
import shots as SH, world as W, actor as AC, course as C, horse as HH
S = bpy.context.scene; i = SH.NAME[A.shot]; FPS = 30; near = A.shot in ('gate', 'start', 'back2', 'rep2', 'home1')
W.build(crowd=1.0); gobj = doors = None
if A.shot in ('gate', 'start', 'chute'): gobj, doors = W.gate()
sh = AC.Shared(); act = [AC.Actor(sh, h) for h in AC.CAST]; R = SH.Rc
rg = np.random.default_rng(4)
if A.shot in ('gate', 'start'): q = np.c_[rg.uniform(-3, 42, 26000), rg.uniform(-1, 30, 26000)]; x, y, z, h = C.pos(q[:, 0], q[:, 1]); W.tufts(np.c_[x, y, z])
if A.shot == 'rep2': q = np.c_[rg.uniform(2482, 2515, 26000), rg.uniform(1.5, 27.5, 26000)]; x, y, z, h = C.pos(q[:, 0], q[:, 1]); W.tufts(np.c_[x, y, z])
if A.shot == 'back2':
    u = SH.rt(i, A.a), SH.rt(i, (A.b or SH.N[i])); s0, s1 = [float(SH.at(R['S'], t).max()) for t in u]; n = int(min(60000, (s1 - s0 + 60) * 420)); q = np.c_[rg.uniform(s0 - 48, s1 + 12, n), rg.uniform(-3.6, 8, n)]; x, y, z, h = C.pos(q[:, 0], q[:, 1]); W.tufts(np.c_[x, y, z])
# 蹴り上がる芝と土
NC = 16 * 4 * 3 * 5; tet = np.array([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) * .5; clod = AC.mesh('clod', np.zeros((NC * 4, 3)), [(k * 4 + a, k * 4 + b, k * 4 + c) for k in range(NC) for a, b, c in ((0, 1, 2), (0, 3, 1), (0, 2, 3), (1, 3, 2))], W.randmat('clodm', [W.rgb(84, 66, 42)]) if 0 else AC.simple('clodm', W.rgb(88, 74, 44), .95), False)
crand = rg.normal(size=(NC, 6))


def ground_pitch(s, d): a = C.pos(np.array([s - 1.2, s + 1.2]), np.array([d, d])); return math.atan2(a[2][1] - a[2][0], 2.4)


def state(k, t):
    n = k + 1; s, v = float(SH.at(R['S'][k], t)), float(SH.at(R['V'][k], t)); st = dict(t=t, spd=v, gait={}); fin = float(np.interp(t, [153.6 + k * .05, 157 + k * .1], [0, 1])); push = np.interp(t, [0, .4, 3.0, 5.0], [0, .7, .5, 0]); late = np.interp(s, [1900, 2060, 2200], [0, .55, 1]) if n != 15 else np.interp(s, [1560, 1660, 1780, 1950, 2150], [0, .7, .45, .6, 1]); st['ride'] = float(max(push, late) * (1 - fin)); st['up'] = float(np.interp(t, [156 + k * .12, 160 + k * .1], [0, 1])) * .62
    if 2230 < s < 2485: w = math.sin((t * 1.15 + n * .37) * 2 * math.pi); st['whip'] = max(0, w) ** 2 * (.0 if n in (14,) else 1)
    g = AC.CAST[k]['gait']; f = np.clip(v / 17, .5, 1.05); st['gait'] = dict(stride=g['stride'] * f, neck=g['neck'] - 4 * st['ride'] + 9 * fin, amp=g['amp'] * (.72 + .28 * f), gal=g['gal'] * (.7 + .3 * f))
    if n == 8: r = np.interp(s, [150, 400, 1000, 1300], [0, 9, 7, 0]); st['gait']['neck'] += r; st['gait']['head'] = g['head'] + r * .9         # 行きたがって頭を上げる
    if n in (2, 13) and s > 2200: st['gait']['amp'] = g['amp'] * 1.06; 
    return s, v, st


STAND = [(1.0, 0)]
def world_shape(k, t):
    s, v, st = state(k, t); d = float(SH.at(R['D'][k], t)); d2 = float(SH.at(R['D'][k], t + .1)); ph = float(SH.at(R['ph'][k], t)); V, at = act[k].shape(ph, st); lift = np.interp(t - .05 * (k % 3), [0, .35], [1, 0]) if t < 1 else 0
    if lift > 0:                                                                        # ゲートの中：立っている形と混ぜる
        idle = dict(neck=-6 + 3 * math.sin(t * 1.1 + k), head=2 + 3 * math.sin(t * .7 + k * 2), gal=.03, amp=.1, stride=.1); M = np.tile(np.array([[1., 0, 0], [0, 1, 0]]), (len(HH.BONES), 1, 1)); a = HH.R(-3 + 5 * math.sin(t * .9 + k * 1.7)); J = HH.RJ; M[HH.BI['n1']] = HH.xf(a * .4, J['N0'], J['N0']); n1 = J['N0'] + HH.rot(a * .4) @ (J['N1'] - J['N0']); M[HH.BI['n2']] = HH.xf(a * .8, J['N1'], n1); n2 = n1 + HH.rot(a * .8) @ (J['N2'] - J['N1']); M[HH.BI['n3']] = HH.xf(a, J['N2'], n2); n3 = n2 + HH.rot(a) @ (J['N3'] - J['N2']); M[HH.BI['head']] = HH.xf(a * .7, J['N3'], n3)
        V0 = act[k].shape_from(M, dict(st, ride=.0, spd=1.5)); V = [p * (1 - lift) + q * lift for p, q in zip(V, V0)]
    x, y, z, h = [float(q[0]) for q in C.pos(np.array([s]), np.array([d]))]; yaw = h + math.atan2(d2 - d, max(v * .1, .3)) * (v > 2); _, _, _, h2 = C.pos(np.array([s + 8.]), np.array([d])); dh = (float(h2[0]) - h + math.pi) % (2 * math.pi) - math.pi; roll = -np.clip(dh * .9, -.09, .09) * np.clip(v / 17, 0, 1); return AC.place(V, np.array([x, y, z]), yaw, ground_pitch(s, d), roll), at, (s, d, v)


def clods(t):
    P = np.zeros((NC, 3)); P[:, 2] = -5; j = 0
    for k in range(16):
        ph = float(SH.at(R['ph'][k], t)); v = float(SH.at(R['V'][k], t)); s = float(SH.at(R['S'][k], t)); d = float(SH.at(R['D'][k], t)); L = max(v, 1) / 2.35
        for li, (lg, td) in enumerate(HH.TD.items()):
            for e in range(3):
                q = ph - (td + HH.DUTY); c = math.floor(q) - e; age = (q - c) / 2.35
                for m in range(5):
                    r = crand[(j * 7 + int(c) * 31) % NC]; 
                    if v > 9 and age < 1.0:
                        hx = -1.0 if lg[0] == 'f' else -2.35; X = s - v * age + hx - .55 + v * age * (.30 + .10 * r[0]) - 1.2 * age; zz = .03 + (2.4 + 1.0 * abs(r[1])) * age - 4.9 * age * age
                        if zz > 0 and m < 2 + 3 * (abs(r[2]) > .6): a = C.pos(np.array([X]), np.array([d + (.2 if lg[1] == 'L' else -.2) + r[3] * .5 * age])); P[j] = a[0][0], a[1][0], a[2][0] + zz
                    j += 1
    sz = (.018 + .022 * np.abs(crand[:, 4]))[:, None, None]; return (P[:, None] + tet[None] * sz).reshape(-1, 3)


S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = A.samples; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .03; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 2; S.cycles.glossy_bounces = 2; S.cycles.transmission_bounces = 0; S.cycles.sample_clamp_indirect = 4; S.cycles.caustics_reflective = S.cycles.caustics_refractive = False; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = int(1280 * A.scale) // 2 * 2, int(720 * A.scale) // 2 * 2; S.render.fps = FPS; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .18; S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 95; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .42; S.render.motion_blur_position = 'CENTER'
cd = bpy.data.cameras.new('cam'); cam = W.link(bpy.data.objects.new('cam', cd)); S.camera = cam; cd.clip_start = .1; cd.clip_end = 14000; cam.rotation_mode = 'QUATERNION'
os.makedirs(A.out, exist_ok=True); fr = [int(q) for q in A.at.split(',')] if A.at else range(A.a, A.b or SH.N[i], A.step); spd = SH.SHOTS[i][3]; lastq = None
for f in fr:
    t0 = time.time(); t = SH.rt(i, f); fo = 10 + f
    for g in (-1, 0, 1):
        l, tg, m = SH.cam(i, f + g); q = (Vector(tg) - Vector(l)).to_track_quat('-Z', 'Y'); 
        if lastq and q.dot(lastq) < 0: q.negate()
        lastq = q; cam.location = l; cam.rotation_quaternion = q; cd.lens = m; [cam.keyframe_insert(p, frame=fo + g) for p in ('location', 'rotation_quaternion')]; cd.keyframe_insert('lens', frame=fo + g)
    S.frame_set(fo); h = .008; cl = SH.cam(i, f)[0]
    for k in range(16):
        V, at, inf = world_shape(k, t); V1, _, _ = world_shape(k, t + h); V0, _, _ = world_shape(k, t - h); act[k].put(V, [(b - a) / (2 * h) * spd for a, b in zip(V0, V1)])
    c0 = clods(t); clod.data.vertices.foreach_set('co', c0.astype(np.float32).ravel()); clod.data.update()
    if doors:
        u = np.interp(t, [0, .16], [0, 1]) if t > 0 else 0
        for d_, sg, hh in doors: d_.rotation_euler[2] = hh - sg * u * 1.75
    if gobj and t > 9: [setattr(o, 'hide_render', True) for o in gobj]
    S.render.filepath = os.path.join(os.path.abspath(A.out), f'{SH.START[i] + f:05d}.jpg'); bpy.ops.render.render(write_still=True); print('Frame', f, round(time.time() - t0, 1), flush=True)

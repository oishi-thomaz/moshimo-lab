"""もしも空港の荷物と一緒に、奥まで流されたら？（実写寄り）
usage: scene.py --shot NAME --from A --to B --out DIR [--samples N --scale S --step K]"""
import sys, os, argparse; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
from airport import *
import numpy as np, timeline
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, default=d, type=ty) for k, d, ty in (('shot', '', str), ('from', 0, int), ('to', -1, int), ('out', '/tmp/o', str), ('samples', 64, int), ('scale', 1.0, float), ('step', 1, int), ('cover', 0, int))]
a = vars(ap.parse_args(sys.argv[1:])); SH = next(s for s in timeline.shots if s['n'] == a['shot']); N = SH['b'] - SH['a']; MARK = SH['mark']; F1 = a['to'] if a['to'] >= 0 else N; sn = a['shot']
random.seed(7); reset(); setup(a['samples'], a['scale'], exposure=.1); S = bpy.context.scene; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .5
w = S.world = bpy.data.worlds.new('w'); w.use_nodes = True; BG = w.node_tree.nodes['Background']; BG.inputs[0].default_value = (.02, .025, .032, 1); per = []; G = A + 'gen/'; X = Vector


def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lerp(p, q, t): return tuple(i + (j - i) * t for i, j in zip(p, q))
def go(o, fn, n=N, st=1, ch=('location',)):
    for k in range(-1, n + 2, st): fn(k); [o.keyframe_insert(c, frame=k) for c in ch]
    for f in fcs(o): [setattr(p, 'interpolation', 'LINEAR') for p in f.keyframe_points]


def fcs(o):
    ac = o.animation_data.action; return [f for l in ac.layers for s in l.strips for b in s.channelbags for f in b.fcurves]


def cam(pos, lens=30, f=4, hand=.003, fo=None):
    """pos(k)→(カメラの位置, 見る点)。手持ちの揺れつき"""
    c = camera(*pos(0), lens, f)
    def q(k):
        l, t = pos(k); z = [hand * (math.sin(k * .17 + i * 2.1) + .6 * math.sin(k * .41 + i * 1.3)) for i in range(3)]; l = X(l) + X(z); t = X(t) + X(z[::-1]) * .7; aim(c, l, t, hand * 1.5 * math.sin(k * .11)); p = X(fo(k)) if fo else t; c.data.dof.focus_distance = max(.1, (p - l).dot((t - l).normalized())); c.data.dof.keyframe_insert('focus_distance', frame=k)
    go(c, q, ch=('location', 'rotation_euler')); return c


def flow(v, y0=0):
    """v＝1コマに進む距離。v が関数なら 位置(k)"""
    e = empty('flow'); p = v if callable(v) else (lambda k: y0 + v * k); go(e, lambda k: setattr(e, 'location', (0, p(k), 0))); e['v'] = 1; return e, p


def hall(y0, y1, lit=5, over=True, pw=34, dark=.35, wx=3.6, hz=4.6, seed=2):
    """荷物の仕分け場。コンクリートの床・鉄骨・上を横切る別のベルト・配管・蛍光灯"""
    L = y1 - y0; c = (y0 + y1) / 2; r = random.Random(seed); fl = pbr('cf', 'concrete_floor_worn_001', (2.4, 2.4), val=.8); wl = pbr('cw', 'concrete_wall_008', (3, 3), val=.75); pt = mat('legp', (.10, .18, .32), .45, noise=.15); ye = mat('yel', (.70, .42, .02), .45, noise=.12); gz = steel('gz', .45, .45)
    quad('fl', (0, c, 0), wx * 2 + .5, L, fl, uvm=True); [quad('wl', (s * wx, c, hz / 2), L, hz, wl, rot=(R(90), 0, R(90 * -s)), uvm=True) for s in (-1, 1)]; quad('ce', (0, c, hz), wx * 2, L, mat('ceil', (.10, .105, .11), .9, noise=.2, nscale=2), rot=(R(180), 0, 0))
    for s in (-1, 1): box('ln', (s * 1.15, c, .004), (.08, L, .004), ye, 0)
    n = int(L / 4)
    for i in range(n + 1):
        y = y0 + i * 4 + 1
        for s in (-1, 1): box('co', (s * (wx - .5), y, hz / 2), (.16, .22, hz), pt, .006); box('cb', (s * (wx - .5), y, .5), (.19, .25, 1.0), ye, .006)
        box('bm', (0, y, hz - .5), (wx * 2, .16, .26), pt, .006)
    for x, z, rr in ((-2.5, 3.5, .09), (-2.25, 3.62, .05), (2.5, 3.7, .12), (2.2, 3.55, .04)): o = lathe('pipe', [(rr, -L / 2), (rr, L / 2)], gz if rr > .06 else ye, (x, c, z), 20); o.rotation_euler = (R(90), 0, 0)
    for s, z in ((1, 3.0), (-1, 2.85)): box('tray', (s * 2.75, c, z), (.42, L, .06), gz, .003)
    if over:
        for i in range(int(L / 9) + 1):                 # 上を斜めに横切るベルト
            y = y0 + 5 + i * 9 + r.uniform(-1, 1); e = empty('ov', (0, y, 2.95 + r.uniform(-.1, .25))); e.rotation_euler = (0, r.uniform(-.10, .10), r.uniform(-.5, .5)); q = [box('ob', (0, 0, 0), (wx * 2, .95, .03), rubber(), .002)] + [box('or', (0, s * .52, .03), (wx * 2, .05, .24), gz, .004) for s in (-1, 1)]; par(e, *q)
            for j in range(3):
                k = suitcase((r.uniform(-2.6, 2.6), 0, .016), r.choice(list(COL)), flow=e, rot=(0, 0, R(90) + r.uniform(-.3, .3)), tag=False)
    quad('en', (0, y1, hz / 2), wx * 2, hz, wl, rot=(R(90), 0, 0), uvm=True); quad('en', (0, y0, hz / 2), wx * 2, hz, wl, rot=(R(90), 0, math.pi), uvm=True)
    for i in range(int(L / lit) + 1):
        y = y0 + i * lit + lit / 2
        for s in (-1, 1): tube((s * (1.75 if hz < 6 else 4.4), y, min(3.35, hz - 1.2) if hz < 6 else hz - .9), 1.25, 0, pw, e=16)
    for i, y in enumerate(np.arange(y0 + 3, y1, 11)): s = 1 if i % 2 else -1; model('utility_box_01', (s * (wx - .12), y, 1.3), R(-90 * s)); model('korean_fire_extinguisher_01', (s * (wx - .25), y + 1.2, 0), R(-90 * s))


def bags(fl, ys, seed=1, x=.12, soft=True):
    r = random.Random(seed); cs = list(COL); r.shuffle(cs); o = []
    for i, y in enumerate(ys):
        h = r.choice((.52, .62, .70)); o.append(suitcase((r.uniform(-x, x), y, BZ), cs[i % len(cs)], h=h, w=h * .68, d=h * .40, flow=fl, rot=(0, 0, r.uniform(-.35, .35) + r.choice((0, math.pi))), soft=soft and r.random() < .3))
    return o


YOU = dict(shoes='shoes02', top=(.60, .60, .59))


def gate(y, sign='sign_in', back=1, W=None):
    """壁と、荷物が入る口（ステンレスの枠）"""
    W = W or mat('panel', (.66, .67, .68), .34, coat=.25); st = steel(); s_ = back
    for s in (-1, 1): box('wl', (s * 3.17, y + .14 * s_, 1.5), (5.0, .16, 3.0), W, .004); box('fr', (s * .645, y + .02 * s_, .92), (.10, .26, 1.02), st, .012, 3); [box('sm', (s * (1.9 + i * 1.25), y + .058 * s_, 1.5), (.006, .004, 3.0), mat('seam', (.05, .05, .05), .8), 0) for i in range(3)]
    box('wt', (0, y + .14 * s_, 2.23), (1.36, .16, 1.55), W, .004); box('frt', (0, y + .02 * s_, 1.385), (1.385, .25, .12), st, .012, 3)
    b = box('sg', (0, y - .02 * s_, 1.98), (1.84, .08, .46), mat('sgb', (.02, .025, .04), .4), .012, 3); q = quad('sgf', (0, y - .065 * s_, 1.98), 1.76, .41, imat(sign, G + sign + '.png', .35, emit=1.5), rot=(R(90), 0, 0 if s_ > 0 else math.pi))


def through(go_, obs, p0, lo, hi):
    """物の高さの地図から、カーテンを毎コマめくる"""
    S.frame_set(0); bpy.context.view_layer.update(); h = hmap(obs, -.7, .7, lo, hi)
    per.append(lambda k: go_(k, lambda x, y: h(x, y - p0(k))))


if sn == 'in':                                  # 0秒＝頭がもうカーテンの中。題名のあいだに足まで飲み込まれる
    V = .50 / 24; fl, p = flow(V); belt(-5, 3.5, fl); y = lying(fl, -.44, **YOU); cs = bags(fl, (-2.55, -3.45, .95), 5); gate(0); cu = curtain(0); through(cu, y.obs + sum((kids(c) for c in cs), []), p, -4.2, 2)
    quad('fl', (0, -4, 0), 16, 10, pbr('gr', 'granite_tile', (1.2, 1.2), rough=.35, val=2.2), uvm=True)
    for s in (-1, 1):                            # 受付の台
        box('ct', (s * 2.1, -1.0, .52), (1.9, 1.5, 1.04), mat('desk', (.10, .16, .28), .35, coat=.3), .02, 3); box('ctt', (s * 2.1, -1.0, 1.06), (2.0, 1.6, .04), mat('dtop', (.72, .72, .70), .25, coat=.3), .012, 3)
    area('soft', (-1.4, -3.2, 3.6), (0, -.6, .5), 2.6, 190, (1, .97, .93)); area('k2', (2.6, -2.2, 3.0), (0, -.5, .5), 1.0, 75, (.85, .92, 1)); area('in', (0, 1.5, .9), (0, 0, .6), .7, 16, (.45, .65, 1))
    cam(lambda k: (lerp((1.02, -2.50, 1.66), (.80, -2.02, 1.50), ease(k / N)), lerp((-.02, -.30, .80), (-.02, -.10, .84), ease(k / N))), 27, 4.5, .002) if not a['cover'] else cam(lambda k: ((.60, -2.62, 1.50), (.02, -.30, 1.13)), 30, 7, 0)
    if a['cover']: [setattr(o, 'hide_render', True) for o in bpy.data.objects if o.name.startswith(('sg', 'sm'))]; area('red', (0, 1.3, 1.0), (0, 0, .6), .8, 30, (1, .12, .04))
elif sn == 'dark':                              # カーテンの内側。足もとから、奥へ続く暗い道
    V = .55 / 24; hall(-2, 46, lit=6, pw=44); fl, p = flow(V); belt(-3, 46, fl); y = lying(fl, 1.35, arms='grip', head_up=-12, **YOU); bags(fl, (3.0, 4.2, 5.6, 7.2, 9), 8); area('ent', (0, -.8, 1.0), (0, 3, .6), 1.0, 60, (1, .93, .82)); S.view_settings.exposure = -.2
    cam(lambda k: ((.34, -.62 + p(k) * .8, 1.36 + .002 * k), (.0, 3.6 + p(k), .86)), 24, 3.5, .004, lambda k: (0, 1.6 + p(k), .7))
elif sn == 'maze':                              # 何段ものベルトが交差する迷路を上から。あなたは真ん中の1本の上
    V = .7 / 24; hall(-9, 13, lit=3, pw=210, over=False, wx=6.5, hz=8.2); fl, p = flow(V); belt(-9, 13, fl, legs=True); y = lying(fl, -1.1, **YOU); bags(fl, (-2.9, -4.2, 1.0, 2.3, 3.9, 5.5), 8); gz = steel('gz', .45, .45); r = random.Random(12)
    for i, (yy, z, rz, sl, x0) in enumerate(((3.6, 1.75, 1.25, .05, 0), (6.6, 2.7, 1.75, -.06, 0), (-4.2, 1.5, 1.40, .0, 0), (1.9, .46, 0, 0, 2.6), (2.0, .46, 0, 0, -2.7), (9.3, 1.6, 1.5, .04, 0), (.0, 2.3, .22, .10, -4.4), (4.0, 2.0, -.16, -.06, 4.5))):
        e = empty('mz', (x0, yy, z)); e.rotation_euler = (sl, 0, rz); par(e, box('mb', (0, 0, -.006), (.9, 15, .012), rubber(), .002), *[box('mr', (s * .50, 0, .04), (.05, 15, .26), gz, .004) for s in (-1, 1)], *[box('my', (s * .50, 0, .175), (.055, 15, .02), mat('yel', (.70, .42, .02), .45), .003) for s in (-1, 1)]); sub = empty('ms'); sub.parent = e; sg = 1 if i % 2 else -1; go(sub, lambda k: setattr(sub, 'location', (0, sg * V * 1.3 * k, 0)))
        for j in range(8): suitcase((r.uniform(-.1, .1), -6 + j * 1.55 + r.uniform(-.3, .3), .004), r.choice(list(COL)), h=r.choice((.52, .62, .7)), flow=sub, rot=(0, 0, r.uniform(-.4, .4)), tag=False)
        if z > 1: [box('ml', (x0 + s * .45 * math.cos(rz) - q_ * math.sin(rz), yy + s * .45 * math.sin(rz) + q_ * math.cos(rz), z / 2), (.07, .07, z), mat('legp', (.10, .18, .32), .45), .004) for s in (-1, 1) for q_ in (-4.5, 4.5)]
    S.view_settings.exposure = .1; cam(lambda k: (lerp((1.3, -3.3, 3.6), (2.3, -4.6, 6.2), ease(k / N)), lerp((0, -.2, .6), (0, 1.6, .9), ease(k / N))), 22, 6, .004)
elif sn in ('scale', 'alarm'):                  # 重さの表示が赤くなる → 非常灯が回っても止まらない
    V = .30 / 24; hall(-6, 18, lit=5, pw=62 if sn == 'scale' else 40); fl, p = flow(V, 0); belt(-6, 18, fl); y = lying(fl, .9 if sn == 'scale' else .2, arms='chest' if sn == 'alarm' else 'side', **YOU); cs = bags(fl, (-1.2, 2.7, 3.8, 5.2), 9)
    gz = steel('gz', .45, .45); gx = 1.25
    for s in (-1, 1): box('po', (s * .78, 1.9, .95), (.08, .10, 1.9), gz, .006)
    box('po2', (0, 1.9, 1.90), (1.64, .12, .10), gz, .006); box('mb', (0, 1.86, 1.56), (.96, .10, .56), mat('sgb', (.02, .025, .04), .4), .015, 3); pn = [quad(n, (0, 1.805, 1.56), .90, .504, imat(n, G + n + '.png', .35, emit=.9), rot=(R(90), 0, 0)) for n in ('w0', 'w1', 'w2')]
    M = MARK[0] if MARK else 0
    def sw(k):
        on = (0 if k < 8 else 1) if k < M else (2 if sn == 'alarm' or (k // 7) % 2 == 0 else 1); [setattr(q, 'hide_render', i != on) for i, q in enumerate(pn)]
    per.append(sw)
    lg = mat('blackpl', (.02, .02, .022), .4); RL = mat('redlamp', (1, .03, .01), .25, emit=3); ls = []
    for x in (-.66, .66):
        o = lathe('bea', [(0, .11), (.035, .105), (.050, .08), (.052, 0)], RL, (x, 1.9, 1.96), 32); lathe('beb', [(.058, .01), (.060, -.015), (0, -.015)], lg, (x, 1.9, 1.96), 32); sl = bpy.data.lights.new('spot', 'SPOT'); sl.energy = 0; sl.color = (1, .03, .01); sl.spot_size = R(75); sl.spot_blend = .6; q = link(bpy.data.objects.new('spot', sl)); q.location = (x, 1.84, 2.02); ls.append((q, x))
    def al(k):
        on = 1 if sn == 'alarm' else ease((k - M) / 6) if M else 0; RL.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .2 + on * (6 + 5 * math.sin(k * .5))
        for q, x in ls: q.data.energy = 420 * on; q.rotation_euler = (R(68), 0, k * .30 + x * 2)
    per.append(al); S.view_settings.exposure = -.05 if sn == 'scale' else -.35
    if sn == 'scale': cam(lambda k: (lerp((.55, -1.55, 1.62), (.30, -1.02, 1.52), ease(k / N)), lerp((0, 1.5, 1.05), (0, 1.8, 1.30), ease(k / N))), 30, 4, .003)
    else: cam(lambda k: (lerp((-.50, -1.75, 1.20), (-.42, -1.35, 1.16), ease(k / N)), lerp((.05, 1.1, 1.05), (.05, 1.4, 1.12), ease(k / N))), 25, 4, .006)
elif sn == 'xin':                               # X線の機械に頭から入る
    V = .48 / 24; hall(-6, 16, lit=5, pw=70); fl, p = flow(V); belt(-6, 16, fl); y = lying(fl, -.95, arms='side', **YOU); cs = bags(fl, (-3.0, -4.1, .9), 11); wp = mat('xbody', (.66, .67, .66), .38, coat=.25, noise=.04); dk = mat('sgb', (.02, .025, .04), .4); YM = 0
    for s in (-1, 1): box('xs', (s * .88, 1.25, .88), (.56, 2.4, 1.76), wp, .05, 5); box('xb', (s * .88, .034, .88), (.50, .03, 1.60), dk, .02, 3)
    box('xt', (0, 1.25, 1.66), (2.32, 2.4, .56), wp, .05, 5); quad('hz', (0, .03, 1.45), 1.2, .15, imat('hazard', G + 'hazard.png', .4), rot=(R(90), 0, 0)); quad('xsg', (0, .035, 1.72), 1.35, .29, imat('xsign', G + 'xsign.png', .4, emit=.5), rot=(R(90), 0, 0))
    for s in (-1, 1): box('hv', (s * .88, .012, 1.15), (.10, .02, .10), mat('xlamp', (.05, .9, .25), .3, emit=7), .02, 3)
    cu = curtain(.12, top=1.36); through(cu, y.obs + sum((kids(c) for c in cs), []), p, -4.9, 2); area('xg', (0, 1.0, 1.25), (0, 0, .5), .7, 16, (.25, .6, 1)); S.view_settings.exposure = 0
    cam(lambda k: (lerp((-1.05, -2.45, 1.50), (-.72, -2.05, 1.34), ease(k / N)), (0, -.30 + .25 * k / N, .90)), 29, 4, .003)
elif sn == 'xray':                              # 検査の画面：透けたスーツケースの列に、ガイコツが1体
    import xray; xray.build(globals())
elif sn in ('accel', 'fast', 'low'):            # 急に速くなる → 時速36km
    v1 = 10 / 24
    pos = {'accel': (lambda k: .5 / 24 * k + (0 if k < 20 else v1 * .5 * (k - 20) ** 2 / 34 if k < 54 else v1 * (k - 37))), 'fast': (lambda k: v1 * k), 'low': (lambda k: v1 * k)}[sn]; T = pos(N) + 30; hall(-4 if sn == 'accel' else -32, T, lit=4.5, pw=72, over=sn != 'low'); fl, p = flow(pos); belt(-T - 2, T, fl); y = lying(fl, 1.2, arms='grip', knee=.15 if sn != 'low' else 0, **YOU); cs = bags(fl, (-1.6, 3.5, 4.7, 6.3, 8), 13)
    if sn == 'accel': cam(lambda k: ((.50 + .1 * ease((k - 20) / 30), -1.05 + p(max(0, k - 2.5)) * 1.0, 1.42 - .15 * ease((k - 15) / 30)), (.0, 3.4 + p(k), .72)), 24, 4, .004, lambda k: (0, 1.0 + p(k), .7))
    elif sn == 'fast': cam(lambda k: ((-.46 + .12 * math.sin(k * .03), 3.15 - .006 * k + p(k), 1.02), (.05, .9 + p(k), .62)), 24, 3.5, .010, lambda k: (0, 1.9 + p(k), .62))
    else: cam(lambda k: ((1.02, 1.95 + .35 * math.sin(k * .03) + p(k), 1.12), (-.12, 1.15 + p(k), .62)), 22, 4, .010)
    S.view_settings.exposure = .05
elif sn in ('tag', 'tag2', 'tag3'):                     # 前の荷物からはがれたタグが飛んできて胸に貼りつく
    v1 = 10 / 24 if sn == 'tag' else 6 / 24; T = v1 * N + 26; hall(-4, T, lit=4.5, pw=74, over=False); fl, p = flow(v1); belt(-T, T, fl); y = lying(fl, 1.2, arms='side', **YOU); cs = bags(fl, (-1.5, 3.3, 4.6, 6.2), 21)
    S.frame_set(0); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); nx, ny = 24, 9; tw, th = .255, .095; cx, cy = .0, 1.52
    top = max((o.matrix_world @ v.co).z for o in [y.cloth.evaluated_get(dg)] for v in o.data.vertices if abs((o.matrix_world @ v.co).x - cx) < .08 and abs((o.matrix_world @ v.co).y - cy - p(-1) * 0) < .12) if 0 else None
    hm = hmap(y.obs, -.5, .5, .2, 2.4, .02); H_ = [[hm(cx + (i / nx - .5) * tw, cy + (j / ny - .5) * th) + .004 for i in range(nx + 1)] for j in range(ny + 1)]; H_ = [[sum(H_[max(0, min(ny, j + b))][max(0, min(nx, i + a_))] for a_ in (-2, -1, 0, 1, 2) for b in (-1, 0, 1)) / 15 + .004 for i in range(nx + 1)] for j in range(ny + 1)]; v = [(0, 0, 0)] * ((nx + 1) * (ny + 1)); f = []; uv = []
    for j in range(ny):
        for i in range(nx): q = [j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i]; f.append(q); uv += [((t % (nx + 1)) / nx, (t // (nx + 1)) / ny) for t in q]
    tg = mesh('tag', v, f, imat('tag', G + 'tag.png', .42, coat=.25), uv, True); tg.modifiers.new('s', 'SOLIDIFY').thickness = .0005; tg.parent = fl; K0 = 46
    def tagf(k):
        u = 1 if sn != 'tag' else max(0, min(1, (k - K0) / 13)); e = ease(u) ; cz = lerp((.30, 3.25, 1.06), (cx, cy, 0), u ** .8); co = []; fl_ = (1 - e)
        for j in range(ny + 1):
            for i in range(nx + 1):
                a_, b_ = (i / nx - .5) * tw, (j / ny - .5) * th; r1 = fl_ * (2.2 * math.sin(k * .55) + 1.3); c_, s_ = math.cos(r1), math.sin(r1); wv = fl_ * .035 * math.sin(i * .5 + k * 1.1); fz = (a_ * s_ + b_ * .8 * fl_ + wv); edge = .006 * (.5 + .5 * math.sin(k * 1.9)) * max(0, i / nx - .8) * 5 * (1 if sn == 'tag' else .4)
                co += [cz[0] + a_ * c_ * e + a_ * c_ * (1 - e), cz[1] + b_ + fl_ * a_ * .4, (cz[2] + fz) * (1 - e) + (H_[j][i] + edge) * e if u >= 1 else max((cz[2] + fz) * (1 - e) + (H_[j][i] + edge) * e, H_[j][i] + .006 + .10 * (1 - u))]
        tg.data.vertices.foreach_set('co', co); tg.data.update(); tg.hide_render = sn == 'tag' and k < K0
    per.append(tagf)
    if sn == 'tag': cam(lambda k: (lerp((-.50, .15 + p(k), 1.30), (-.20, .78 + p(k), 1.20), ease((k - 30) / 35)), lerp((.05, 2.2 + p(k), .72), (0, 1.60 + p(k), .70), ease((k - 30) / 35))), 28, 3.2, .008, lambda k: (0, 1.6 + p(k), .70))
    elif sn == 'tag3': cam(lambda k: (lerp((.28, -1.15 + p(k), 2.05), (.18, -1.55 + p(k), 2.30), ease(k / N)), (.0, 2.1 + p(k), .55)), 25, 5, .006)
    else: cam(lambda k: (lerp((-.06, 1.24 + p(k), 1.17), (-.03, 1.22 + p(k), 1.14), ease(k / N)), (0, 1.53 + p(k), .70)), 38, 4, .004)
elif sn == 'chute':                             # 滑り台の上から、コンテナへ
    hall(-3, 16, lit=4.5, pw=80, over=False); st = steel('sl', .68, .16); AN = R(-31); ZT = 2.15; e0 = empty('sl', (0, 1.0, ZT)); e0.rotation_euler = (AN, 0, 0); LN = 4.3
    par(e0, box('sf', (0, LN / 2, -.01), (1.06, LN, .02), st, .002), *[box('ss', (s * .55, LN / 2, .14), (.03, LN, .34), st, .008) for s in (-1, 1)], *[box('sy', (s * .55, LN / 2, .315), (.036, LN, .02), mat('yel', (.70, .42, .02), .45), .003) for s in (-1, 1)])
    bt = belt(-3, .95, None, z=ZT); al = steel('uld', .60, .42); cy = 5.75; cw, cd, ch = 1.56, 1.53, 1.05
    for x in (-1, 1): box('ua', (x * cw / 2, cy, .12 + ch / 2), (.03, cd, ch), al, .004); [box('uc', (x * cw / 2, cy + s * cd / 2, .12 + ch / 2), (.06, .06, ch + .04), steel('gz', .45, .45), .006) for s in (-1, 1)]
    box('ub', (0, cy, .10), (cw, cd, .05), al, .004); box('uw', (0, cy + cd / 2, .12 + ch / 2), (cw, .03, ch), al, .004); q = quad('ok', (0, cy + cd / 2 - .018, .75), .9, .34, imat('oki', G + 'oki.png', .5), rot=(R(90), 0, 0)); cs = bags(None, (), 1); r = random.Random(4)
    for i, (x, yy, z, c) in enumerate(((-.42, -.3, .13, 'red'), (.42, -.25, .13, 'mint'), (-.38, .42, .13, 'silver'), (.40, .45, .13, 'black'), (0, .1, .38, 'yellow'), (-.45, .2, .40, 'navy'))): suitcase((x, cy + yy, z), c, h=.60, w=.42, d=.25, rot=(r.uniform(-.1, .1), r.uniform(-.1, .1), r.uniform(-.6, .6)))
    fl = empty('sld'); fl.parent = e0; you = lying(fl, 0, z=0, arms='grip', **YOU); cb = suitcase((.1, 1.9, 0), 'pink', flow=fl, rot=(0, 0, .5)); sp = lambda k: -.15 + .010 * k + (.0026 * max(0, k - 4) ** 2 * .62)
    go(fl, lambda k: setattr(fl, 'location', (0, min(sp(k), 5.2), .004))); S.view_settings.exposure = .1
    cam(lambda k: (lerp((1.75, -.75, 3.95), (1.35, .95, 3.35), ease(k / N)), lerp((-.1, 2.0, 1.45), (0, 4.6, .70), ease(k / N * 1.15))), 23, 5, .005)
elif sn == 'pile':                              # コンテナの中。上から次々と落ちてくる
    P_ = np.load(H + '/pile.npz')['p']; al = steel('uld', .60, .42); cw, cd = 1.56, 1.53
    for x in (-1, 1): box('ua', (x * cw / 2, 0, .8), (.03, cd, 1.6), al, .004)
    box('ub', (0, 0, -.025), (cw, cd, .05), al, .004); box('uw', (0, cd / 2, .8), (cw, .03, 1.6), al, .004); [box('ri', (x * .26, cd / 2 - .02, .8), (.04, .02, 1.6), al, .004) for x in range(-2, 3)]; quad('fl', (0, -3, -.12), 12, 12, pbr('cf', 'concrete_floor_worn_001', (2.4, 2.4), val=.8), uvm=True)
    you = lying(None, -.0, z=0, arms='chest', rz=R(90), knee=.0, **YOU); you.root.location = (.0, -.30, 0); ob = []; cols = ['red', 'mint', 'silver', 'black', 'yellow', 'navy', 'white', 'pink', 'green', 'silver', 'red', 'navy', 'mint', 'black']
    for i in range(P_.shape[1]): d = json_dim[i] if 0 else (.60, .42, .25); g = suitcase((0, 0, 0), cols[i % 14], h=.50, w=.42, d=.25, lie=False, tag=i % 2 == 0); g.children[0].location = (0, 0, -.295); g.rotation_mode = 'QUATERNION'; ob.append(g)
    f = lambda k: min(len(P_) - 1, 4 + k * 1.0)
    for i, g in enumerate(ob):
        for k in range(-1, N + 2):
            q = P_[int(f(max(k, 0)))][i]; g.location = q[:3]; g.rotation_quaternion = q[3:]; g.keyframe_insert('location', frame=k); g.keyframe_insert('rotation_quaternion', frame=k)
    L_ = area('top', (-.3, -1.5, 2.9), (0, 0, .4), 1.2, 120, (1, .97, .92)); tube((.9, -2.2, 2.7), 1.25, 0, 30)
    M_ = MARK[0]; TB = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.name.startswith('tubeL')]; TE = [o for o in bpy.data.objects if o.name.startswith('tb')]; BL_ = area('blu', (-.6, -2.0, 2.2), (0, 0, .4), .5, 0, (.35, .55, 1))
    def dim(k): q = 1 - ease((k - M_ + 3) / 6); L_.data.energy = 120 * q; [setattr(o.data, 'energy', 30 * q) for o in TB]; [setattr(o, 'hide_render', q < .5) for o in TE]; BL_.data.energy = 26 * (1 - q); BG.inputs[1].default_value = q
    per.append(dim); cam(lambda k: (lerp((.42, -2.35, 1.72), (.24, -2.05, 1.50), ease(k / N)), (0, -.05, .58 + .10 * k / N)), 30, 5, .004)
elif sn in ('out', 'round', 'last'):            # 沖縄の受け取りレーン（楕円）
    import carousel; carousel.build(globals())
os.makedirs(a['out'], exist_ok=True)
if a['cover']: S.render.use_motion_blur = False
for k in range(a['from'], F1, a['step']):
    S.frame_set(k); [p_(k) for p_ in per]; S.render.filepath = f"{a['out']}/{SH['a'] + k:05d}.jpg"; bpy.ops.render.render(write_still=True)

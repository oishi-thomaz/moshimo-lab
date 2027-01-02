"""もしも車なしで、洗車機に入ったら？（実写寄り）"""
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
from shotkit import *; from shotkit import S, BG
from carwash import *
hdri('modern_evening_street', .8, 2.6); WB = mat('waterm', (.80, .90, 1), .03, trans=.9, emit=.05)


def spin(e, w_=26, d=1):
    """w_＝1コマに回る角度"""
    s = bpy.data.objects[e['spin']]; go(s, lambda k: setattr(s, 'rotation_euler', (0, 0, d * R(w_) * k)), ch=('rotation_euler',))


def pair(xf, yf=lambda k: 0, top=None):
    """左右のブラシ（と上のブラシ）。xf(k)＝中心からの距離"""
    o = []
    for s in (-1, 1): e = brush(seed=s + 2); spin(e, 24, s); go(e, lambda k: setattr(e, 'location', (s * xf(k), yf(k), .02))); o.append(e)
    if top: e = brush(h=2.3, seed=5); h_ = empty('tb'); e.parent = h_; e.location = (0, 0, -1.15); h_.rotation_euler = (0, R(90), 0); spin(e, 24, 1); go(h_, lambda k: setattr(h_, 'location', (0, yf(k), top(k)))); o.append(h_)
    return o


def jets(n=900, y=-.95, gy=0, tgt=1.1, v=.55, seed=1, m=None, top=True, size=.006):
    """門のノズルから人へ吹きつける水"""
    def f(i, r):
        if top and r.random() < .35: p = (r.choice(np_range(-1.1, 1.11, .22)), gy + y, 2.46); q = X((r.uniform(-.35, .35), r.uniform(-.25, .25), r.uniform(1.0, 1.9)))
        else: s = r.choice((-1, 1)); p = (s * 1.27, gy + y, r.choice(np_range(.35, 2.3, .28))); q = X((r.uniform(-.25, .25), r.uniform(-.25, .25), r.uniform(.2, 1.9)))
        d = (q - X(p)); d = d.normalized() * v * r.uniform(.8, 1.15) + X([r.gauss(0, .012) for _ in range(3)]); return r.uniform(-9, 0), p, d, r.uniform(4.5, 9), .004
    per.append(drops(int(n * 1.5), f, size * 1.15, .026, seed, m))


def splash(n=500, seed=4, z=(0.2, 1.8), v=.09, m=None, r0=.24):
    """体に当たってはねる水"""
    def f(i, r): a_ = r.uniform(0, 6.28); d = X((math.cos(a_), math.sin(a_), r.uniform(-.1, .9))); return r.uniform(-14, 0), (r0 * math.cos(a_), r0 * .7 * math.sin(a_), r.uniform(*z)), d * v * r.uniform(.4, 1.5), r.uniform(7, 14), .017
    per.append(drops(int(n * 1.4), f, .0062, .020, seed, m))


def sway(y, arms='side', amp=1, kn=.05):
    for k in range(-1, N + 2, 2): stand_pose(y, arms, knee=kn); y.rot('spine04', (0, 1, 0), 3 * amp * math.sin(k * .33)); y.rot('spine02', (1, 0, 0), 3 * amp * math.sin(k * .21)); y.key(k)


SH_ = S.view_settings
bay(); M_ = MARK[0] if MARK else N
if sn == 'open':                                # 0秒：両側から巨大ブラシ
    y = standing(); g = gate(); go(g, lambda k: setattr(g, 'location', (0, 1.55 - .010 * k, 0))); pair(lambda k: 1.15 - .52 * ease((k - 2) / (N * .85)), lambda k: .0); splash(350); SH_.exposure = .25; wet(y); sway(y)
    if a['cover']: cam(lambda k: ((.25, -4.6, 1.15), (0, 0, 1.62)), 31, 7, 0)
    else: cam(lambda k: (lerp((.45, -4.9, 1.05), (.20, -3.7, 1.25), ease(k / N)), (0, 0, lerp((1.30,), (1.28,), k / N)[0])), 30, 5, .003)
elif sn == 'think':
    y = standing(); g = gate(); g.location = (0, 2.4, 0); panel('w_in', (0, 1.28, 2.02), 1.5); cam(lambda k: (lerp((-.9, -4.2, 1.5), (-.4, -3.3, 1.5), ease(k / N)), (0, .5, 1.45)), 29, 5, .003); SH_.exposure = .25
elif sn == 'scan':                              # 緑の光の線が上から下へ
    y = standing(); g = gate(); g.location = (0, 2.4, 0); panel('w_scan', (0, 1.28, 2.02), 1.5); zf = lambda k: 2.05 - 2.0 * ease((k - 4) / (N * .8)); m = mat('laser', (.1, 1, .35), .4, emit=14); SH_.exposure = -.15
    b = [box('lz', (s * 1.0, -.25, 0), (1.1, .006, .006), m, 0) for s in (-1, 1)]; l = area('lzl', (0, -1.2, 1), (0, 0, 1), 2.2, 110, (.1, 1, .35), .02, spread=14); [go(o, lambda k: setattr(o, 'location', (o.location.x, o.location.y, zf(k)))) for o in b + [l]]; l.rotation_euler = (R(90), 0, 0)
    cam(lambda k: (lerp((.9, -3.6, 1.5), (.6, -2.9, 1.4), ease(k / N)), (0, 0, 1.25)), 29, 5, .003)
elif sn == 'judge':
    y = standing(); g = gate(); g.location = (0, 2.4, 0); panel('w_judge', (0, 1.28, 2.02), 1.6, emit=1.1); cam(lambda k: (lerp((-.5, -2.5, 1.75), (-.15, -1.9, 1.85), ease(k / N)), (0, .9, 1.95)), 29, 5, .003, lambda k: (0, 1.25, 2)); SH_.exposure = .1
elif sn == 'water':
    y = standing(arms='ears'); wet(y); g = gate(); go(g, lambda k: setattr(g, 'location', (0, .95, 0))); jets(1500); splash(900, v=.11); SH_.exposure = .3; sway(y, 'ears'); cam(lambda k: (lerp((.8, -3.9, 1.0), (.4, -3.1, 1.1), ease(k / N)), (0, 0, 1.25)), 29, 5, .005)
elif sn == 'foam':
    y = standing(arms='out'); wet(y); g = gate(); g.location = (0, 1.1, 0); gr = foamon(y, 8000, rmax=.034); per.append(lambda k: gr(ease((k + 6) / (N * .55)))); fw = mat('foam', (.93, .95, .98), .35); jets(700, m=fw, v=.30, size=.011, gy=.15); SH_.exposure = .15; cam(lambda k: (lerp((-.7, -3.6, 1.35), (-.25, -2.3, 1.45), ease(k / N)), (0, 0, lerp((1.2,), (1.42,), k / N)[0])), 29, 5, .004)
elif sn in ('brush', 'back'):                   # 門ごと、うしろから／前から来る
    y = standing(); wet(y); gr = foamon(y, 7000, rmax=.024); per.append(lambda k: gr(1)); g = gate(); sg = 1 if sn == 'brush' else -1; yf = lambda k: sg * (2.9 - 1.9 * ease(k / N)); go(g, lambda k: setattr(g, 'location', (0, yf(k) + .2, 0))); pair(lambda k: .74, yf, lambda k: 2.05); splash(500, v=.07); SH_.exposure = .25 if sn == 'brush' else .6
    if sn == 'brush': cam(lambda k: (lerp((.55, -2.5, .55), (.40, -2.0, .60), ease(k / N)), (0, .5, 1.35)), 25, 5, .005)
    else: cam(lambda k: (lerp((1.15, 3.3, 1.55), (.85, 2.6, 1.45), ease(k / N)), (-.05, -.4, 1.35)), 26, 5, .005); panel('w_wash', (0, -9, 2), 1)
elif sn in ('press', 'door', 'face'):           # はさまれる → 顔
    y = standing(); wet(y); gr = foamon(y, 7500, rmax=.019); per.append(lambda k: gr(1)); g = gate(); g.location = (0, 1.2, 0); pair(lambda k: .66 - .10 * ease(k / (N * .5)) if sn == 'press' else .56 + .02 * math.sin(k * .5)); splash(800, v=.12); SH_.exposure = .25
    for k in range(-1, N + 2): stand_pose(y, 'side', .05); y.rot('spine04', (0, 1, 0), 6 * math.sin(k * 1.1)); y.rot('head', (0, 0, 1), 16 * math.sin(k * .9)); y.rot('head', (0, 1, 0), 9 * math.sin(k * 1.3)); y.key(k)
    if sn == 'press': cam(lambda k: (lerp((.2, -3.3, 1.1), (.1, -2.6, 1.2), ease(k / N)), (0, 0, 1.15)), 29, 5, .004, shake=lambda k: .008)
    elif sn == 'door': cam(lambda k: (lerp((-.75, -1.9, 1.05), (-.55, -1.6, 1.08), ease(k / N)), (.05, 0, 1.05)), 32, 4, .004, shake=lambda k: .008)
    else: cam(lambda k: (lerp((.12, -1.10, 1.56), (.05, -.92, 1.58), ease(k / N)), (0, -.05, 1.60)), 42, 4, .003, shake=lambda k: .006)
elif sn == 'top':                               # 上のブラシが頭へ
    y = standing(); wet(y); gr = foamon(y, 7000, rmax=.018); per.append(lambda k: gr(1)); g = gate(); g.location = (0, 1.3, 0); tp = lambda k: 2.75 - .58 * ease((k - 2) / (M_ * .9)); pair(lambda k: 1.25, lambda k: 0, tp); splash(700, z=(1.3, 1.9), v=.13); SH_.exposure = .25
    for k in range(-1, N + 2): u = ease((k - M_ * .7) / 10); stand_pose(y, 'side', .05 + .13 * u); y.rot('neck02', (1, 0, 0), 14 * u); y.rot('head', (0, 1, 0), 8 * u * math.sin(k * 1.4)); y.key(k); y.arm.location.z = .015 - .012 * u; y.arm.keyframe_insert('location', frame=k)
    cam(lambda k: (lerp((-.55, -2.5, 1.35), (-.2, -1.55, 1.50), ease(k / N)), (0, 0, lerp((1.85,), (1.72,), k / N)[0])), 30, 4, .004, shake=lambda k: .007 if k > M_ * .8 else 0)
elif sn == 'time':                              # 引きの絵。門の中でもみくちゃ
    y = standing(); wet(y); gr = foamon(y, 6000, rmax=.022); per.append(lambda k: gr(1)); g = gate(); go(g, lambda k: setattr(g, 'location', (0, .9 - .9 * k / N, 0))); yf = lambda k: .9 - .9 * k / N; pair(lambda k: .66, yf, lambda k: 2.12); jets(900, gy=.5); splash(900, v=.12); SH_.exposure = .25; cam(lambda k: (lerp((1.3, -6.0, 1.7), (.8, -5.0, 1.6), ease(k / N)), (0, 0, 1.45)), 28, 6, .003)
elif sn == 'wax':                               # 金色のワックス → つやつやで水玉をはじく
    y = standing(arms='out'); wet(y, 1); g = gate(); g.location = (0, 1.1, 0); wm = mat('waxm', (1, .62, .08), .12, trans=.5, emit=.35); jets(900, m=wm, v=.30, seed=7, size=.008); SH_.exposure = .3; B = foamon(y, 2600, seed=9, rmax=.010); q_ = bpy.data.materials['foam'].node_tree.nodes['Principled BSDF'].inputs; q_['Base Color'].default_value = (.86, .93, 1, 1); q_['Alpha'].default_value = .34; q_['Roughness'].default_value = .02; q_['Subsurface Weight'].default_value = 0; q_['Coat Weight'].default_value = 1; q_['Coat Roughness'].default_value = .02
    per.append(lambda k: B(ease((k - M_ + 4) / 12))); sway(y, 'out', .6); cam(lambda k: (lerp((.9, -3.6, 1.3), (.25, -1.75, 1.38), ease(k / N)), (0, 0, lerp((1.2,), (1.36,), k / N)[0])), 30, 4.5, .003)
elif sn == 'dry':                               # 前から強風
    y = standing(arms='out'); wet(y, .5); g = gate(); g.location = (0, -2.4, 0); g.rotation_euler = (0, 0, math.pi); SH_.exposure = .3
    for k in range(-1, N + 2): stand_pose(y, 'out', .10); y.rot('spine05', (1, 0, 0), 15 + 2.5 * math.sin(k * 1.7)); y.rot('neck02', (1, 0, 0), -14 + 4 * math.sin(k * 2.2)); [y.rot('upperarm01.' + q, (1, 0, 0), -38 + 9 * math.sin(k * 1.9 + i)) for i, q in enumerate('LR')]; y.key(k)
    def f(i, r): return r.uniform(-12, 0), (r.uniform(-.9, .9), -1.5, r.uniform(.3, 2.3)), (r.gauss(0, .02), r.uniform(.30, .60), r.gauss(0, .02)), r.uniform(6, 12), .003
    per.append(drops(1100, f, .005, .070, 3)); wn = mat('windm', (.85, .93, 1), .5, emit=1.0, alpha=.35); per.append(drops(120, f, .004, .35, 8, wn)); cam(lambda k: (lerp((2.5, -1.3, 1.35), (2.2, -.9, 1.35), ease(k / N)), (0, .05, 1.25)), 30, 5, .006, shake=lambda k: .008)
elif sn == 'shine':                             # 展示車みたいに回る。キラッ
    y = standing(arms='side'); wet(y, 1); tt = lathe('tt', [(0, .10), (.95, .10), (1.0, .08), (1.0, 0)], steel('sl', .68, .16), (0, 0, 0), 96); y.arm.location.z += .10; go(y.arm, lambda k: setattr(y.arm, 'rotation_euler', (0, 0, R(-35 + 100 * k / N))), ch=('rotation_euler',)); g = gate(); g.location = (0, 3.0, 0); panel('w_end', (0, .9, 2.62), 1.5); area('s1', (-1.6, -2.4, 2.9), (0, 0, 1.2), .7, 210); area('s2', (1.9, -1.6, 2.4), (0, 0, 1.2), .5, 140, (.8, .9, 1)); SH_.exposure = .2
    gm = mat('glint', (1, .98, .9), .5, emit=22); GL = []
    for i, (x, z, t0) in enumerate(((.16, 1.55, 10), (-.20, 1.15, 28), (.08, .75, 44), (-.05, 1.72, 60), (.2, 1.3, 78))):
        v = []; [v.append(((.16 if j % 2 == 0 else .014) * math.cos(j * math.pi / 4), 0, (.16 if j % 2 == 0 else .014) * math.sin(j * math.pi / 4))) for j in range(8)]; o = mesh('gl', v, [tuple(range(8))], gm); o.location = (x, -.42, z + .10); GL.append((o, t0))
    def gl(k):
        for o, t0 in GL: u = max(0, 1 - abs(k - t0) / 6); o.scale = (u + .001,) * 3; o.rotation_euler = (0, k * .05, 0); o.hide_render = u <= 0
    per.append(gl); cam(lambda k: (lerp((-.9, -4.2, 1.1), (.5, -3.6, 1.2), ease(k / N)), (0, 0, 1.25)), 30, 5, .002)
elif sn == 'label':                             # 服のタグ。水洗い不可
    y = standing(rz=math.pi); wet(y, 1); SH_.exposure = .3; lb = quad('lb', (0, 0, 0), .075, .10, imat('w_label', G + 'w_label.png', .6, emit=.12)); lb.modifiers.new('s', 'SOLIDIFY').thickness = .0006; e = empty('le', (.0, -.118, 1.455)); lb.parent = e; lb.rotation_euler = (R(90), 0, 0); lb.location = (0, 0, -.05); go(e, lambda k: setattr(e, 'rotation_euler', (R(-12 + 5 * math.sin(k * .2)), R(6 * math.sin(k * .13)), 0)), ch=('rotation_euler',))
    area('lk', (-.5, -1.0, 1.9), (0, -.1, 1.42), .3, 14); per.append(drops(60, lambda i, r: (r.uniform(-20, 0), (r.uniform(-.05, .05), -.14, 1.36), (0, 0, 0), 20, .010), .004, .05, 5)); cam(lambda k: (lerp((.10, -.75, 1.50), (.03, -.44, 1.43), ease(k / (N * .6))), (0, -.11, 1.415)), 45, 5, .0015)
elif sn == 'last':                              # 次のお客さんの列
    y = standing(c=(0, .6)); wet(y, 1); g = gate(); go(g, lambda k: setattr(g, 'location', (0, 1.6 - .2 * ease(k / N), 0))); pair(lambda k: 1.0, lambda k: 1.5); panel('w_in', (0, .47, 2.05), 1.2); SH_.exposure = .25; r = random.Random(4); CC = ((.50, .10, .07), (.10, .13, .30), (.55, .40, .10), (.16, .34, .22))
    for i in range(4):
        sx = ('female', 'male', 'female', 'male')[i]; q = Person('q%d' % i, sx, cloth=('female_casualsuit01', 'male_casualsuit03', 'female_casualsuit02', 'male_casualsuit05')[i], hair=('bob01', 'short04', 'bob02', 'short02')[i], shoes='shoes0%d' % (1 + i), top=pbr('tt%d' % i, 'rough_linen', (.35, .35), tint=CC[i], sat=0, val=2.1, coords='box', nor=.5)); mask(q); q.arm.rotation_euler = (0, 0, math.pi)
        for k in range(-1, N + 2, 3): stand_pose(q, 'side'); st_ = .32 * math.sin(k * .40 + i) * (1 if 8 < k < 50 else 0); q.point('upperleg01.L', 'lowerleg01.L', (.09, -st_, -1)); q.point('upperleg01.R', 'lowerleg01.R', (-.09, st_, -1)); q.arm.location = ((-1) ** i * .10, -1.2 - i * .85 + .45 * ease((k - 8) / 42), .015); q.arm.keyframe_insert('location', frame=k); q.key(k)
    cam(lambda k: (lerp((1.9, -5.4, 1.95), (2.1, -6.0, 2.25), ease(k / N)), (-.05, -.9, 1.15)), 27, 6, .003)
finish()

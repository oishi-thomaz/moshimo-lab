"""もしもダムの放流を、正面から受けたら？（実写寄り）"""
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
from shotkit import *; from shotkit import S
from dam import *
E_ = S.view_settings; PI = math.pi; M_ = MARK[0] if MARK else N // 2
def srcs(): return [(x, face(x, z) - 7.5, z) for x, z in OUT_]
def jets(t0=-400, n=430, aim_=6, sp=46, **k):
    """放流2本。人の少し手前に落ちてくる"""
    for i, p in enumerate(srcs()): per.append(jet(p, ((-1 if p[0] > 0 else 1) * aim_ * .8, -sp, 5), seed=3 + i, n=n, t0=t0, **k))
def you(arms='side', **k): y = standing(z=.04, rz=k.pop('rz', PI), arms=arms, **k); return y
def body(y, fn):
    for k in range(-1, N + 2): fn(k); y.key(k)


if sn in ('open', 'wall', 'flow', 'above', 'result', 'last', 'bow', 'calm', 'mist'): sunny(1.0); wall(); valley()
if sn == 'open':                                # 0秒：巨大な水が正面からのしかかってくる
    y = you(arms='out'); wet(y, .6); E_.exposure = -.1; (jets(s0=10, s1=36, n=900, sp=17, aim_=1, life=112, spread=.07, fade=.95, dens=1) if a['cover'] else jets(s0=8, s1=36, n=800, sp=23, aim_=2, life=112, spread=.07, fade=.95, dens=1)); per.append(mist(60, ((-16, 16), (4, 40), (0, 12)), (0, -.16, 0), (6, 13), .34)); per.append(drops(260, lambda i, r: (r.uniform(-14, 0), (r.uniform(-2.5, 2.5), 7, r.uniform(1, 6)), (0, -r.uniform(.35, .6), -.05), 14, .006), .012, .06, 4))
    if a['cover']: cam(lambda k: ((.15, -4.6, .5), (0, 30, 21.5)), 18, 11, 0)
    else: cam(lambda k: (lerp((.9, -5.6, .55), (.3, -4.2, .60), ease(k / N)), lerp((0, 30, 21), (0, 30, 20), k / N)), 18, 11, .006, shake=lambda k: .010)
elif sn == 'wall':                              # 壁の高さ：下から上へ見上げて、引いて日本一
    y = you(); E_.exposure = -.1; per.append(mist(16, ((-30, 30), (70, 130), (0, 8)), (0, -.02, 0), (16, 26), .16))
    def q(k):
        if k < M_: u = ease(k / (M_ * .92)); return (1.0, -3.6, 1.0), (0, lerp((20,), (60,), u)[0], lerp((3.,), (86.,), u)[0])
        u = ease((k - M_) / (N - M_)); return lerp((34, -26, 62), (20, -42, 82), u), (0, 110, 78)
    cam(q, 20, 11, .004)
elif sn == 'siren':
    sunny(1.0); wall(); valley(1200, near=False); E_.exposure = -.1; e, l = hornpost((.0, 0, 0)); e.location.z = land(0, 0); go(l, lambda k: setattr(l, 'location', (.35 * math.cos(k * .5), -.30 * abs(math.sin(k * .5)) - .1, 4.42))); m = bpy.data.materials['bcn'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; per.append(lambda k: setattr(m, 'default_value', 1 + 9 * max(0, math.sin(k * .5)) ** 2)); cam(lambda k: (lerp((-1.5, -3.5, 2.0), (-.95, -2.5, 2.9), ease(k / N)), (0, 0, lerp((3.5,), (3.75,), ease(k / N))[0])), 28, 4, .004, shake=lambda k: .003)
elif sn in ('gate', 'why'):                     # 放流口の寄り。why は円すい形に広がって霧になる
    sunny(1.0); wall(); valley(900, near=False, river=False); E_.exposure = -.1; p = X(srcs()[1]); t0 = 12 if sn == 'gate' else -400
    if sn == 'gate': per.append(jet(p, (0, -40, 3), life=60, spread=.05, s0=2.6, s1=17, n=420, seed=3, t0=t0)); per.append(jet(srcs()[0], (0, -40, 3), life=60, spread=.05, s0=2.6, s1=17, n=260, seed=4, t0=t0 + 5)); cam(lambda k: (lerp((6, 58, 84), (4, 46, 80), ease(k / N)), (0, 138, 106)), 25, 11, .01, shake=lambda k: .05 if k > t0 else 0)
    else: per.append(jet(p, (0, -34, 4), life=80, spread=.17, s0=2.4, s1=24, n=520, seed=3, dens=.62, drag=.35)); per.append(jet(srcs()[0], (0, -34, 4), life=80, spread=.17, s0=2.4, s1=24, n=300, seed=4, dens=.6, drag=.35)); cam(lambda k: (lerp((-92, 84, 108), (-84, 72, 102), ease(k / N)), (-6, 106, 95)), 24, 11, .01)
elif sn == 'flow':                              # 谷の横から、2本の放流の全体
    y = you(); E_.exposure = -.1; jets(s0=4, s1=30, n=480); per.append(mist(40, ((-26, 26), (10, 60), (0, 16)), (0, -.10, .01), (12, 22), .30)); cam(lambda k: (lerp((23, -22, 20), (19, -14, 11), ease(k / N)), (-2, 62, 52)), 22, 11, .006)
elif sn == 'cars':                              # 軽自動車10台がぽろぽろ出てくる
    sunny(1.0); valley(0, river=False); E_.exposure = -.05; y = you(); r = random.Random(3); CC = ((.76, .77, .78), (.62, .10, .08), (.10, .22, .48), (.80, .66, .30), (.12, .13, .14), (.50, .66, .58)); T = [kei(c, 'k%d' % i) for i, c in enumerate(CC)]
    for i in range(10):
        e = T[i] if i < 6 else link(T[i - 6].copy())
        if i >= 6: e.animation_data_clear(); [link(q.copy()).__setattr__('parent', e) for q in T[i - 6].children]
        cx, cy = ((-3.0, -1.0, 1.0, 3.0)[i], 5.2) if i < 4 else ((-2.1, 0, 2.1)[(i - 4) % 3], 9.4 + 4.2 * ((i - 4) // 3)); t0 = 2 + i * 2.4; gz = land(cx, cy); a0 = [r.uniform(-.5, .5) for _ in range(3)]
        def f(k, e=e, cx=cx, cy=cy, t0=t0, gz=gz, a0=a0):
            t = (k - t0) / 24; T1 = .62; h = max(0, 9 * (1 - (t / T1) ** 2)) if t < T1 else .30 * abs(math.sin((t - T1) * 9)) * math.exp(-(t - T1) * 5); w = max(0, 1 - max(0, t) / T1); e.location = (cx, cy, gz + .05 + h if t > 0 else 40); e.rotation_euler = (a0[0] * w, a0[1] * w, a0[2] * w + a0[2] * .25)
        go(e, f, ch=('location', 'rotation_euler'))
    cam(lambda k: (lerp((1.9, -5.0, 2.6), (1.5, -5.6, 4.4), ease(k / N)), (0, 6, lerp((2.6,), (.9,), ease(k / N))[0])), 25, 8, .004, shake=lambda k: .012 * (4 < k - 14 < 28))
elif sn == 'above':                             # 顔の下から見上げる。水のかたまりが落ちてくる
    y = you(); wet(y, .5); body(y, lambda k: (stand_pose(y, 'side'), y.rot('neck02', (1, 0, 0), -18), y.rot('head', (1, 0, 0), -16))); E_.exposure = -.1
    def fn(u, c, r): t = ease(k_[0] / N); z = 95 * (1 - u) ** 1.25 + 4; return (r[0] * (5 + 9 * u), 56 * (1 - u) - 3 + r[1] * 5, z + 5 + r[2] * 4), 7 + 17 * u, .95 * min(1, u * 9) * min(1, (1 - u) * 7 + .15)
    k_ = [0]; pf, pg = puffs(170, fn, 62, 4, 1.35), puffs(260, fn, 62, 5, 1.75, streak=2.2); per.append(lambda k: (k_.__setitem__(0, k), pf(k), pg(k))); cam(lambda k: (lerp((.45, -1.35, .75), (.30, -1.25, .62), ease(k / N)), (-.02, 2.6, 5.0)), 17, 9, .004, shake=lambda k: .006)
elif sn in ('umb', 'bone'):                     # 傘をさす → 骨だけ
    sunny(1.0); valley(700, near=True); E_.exposure = -.05; y = you(rz=0); wet(y, .8); u_, c_, warp = umbrella(); HB = BB_ = None
    def arm(k, sh=0):
        stand_pose(y, 'side', .06 + .05 * sh); j = math.sin(k * 1.3) * .03 * sh; y.point('upperarm01.R', 'lowerarm01.R', (-.28, -.55, -.75)); y.point('lowerarm01.R', 'wrist.R', (.30 + j, -.45, .80)); [y.rot(b, (1, 0, 0), 10 * sh) for b in ('spine04',)]; hand(y, 'R', (.5, -.5, .6), (.6, .5, -.2), 62); y.key(k); bpy.context.view_layer.update(); w = y.arm.matrix_world @ y.arm.pose.bones['wrist.R'].matrix.translation; f = y.arm.matrix_world @ y.arm.pose.bones['finger3-1.R'].matrix.translation; u_.location = f.lerp(w, .15) + X((.01, -.02, -.02)); u_.rotation_euler = (R(8 - 20 * sh + 4 * math.sin(k * .9) * sh), R(4 + 5 * math.sin(k * 1.3) * sh), 0); [u_.keyframe_insert(c, frame=k) for c in ('location', 'rotation_euler')]
    K0 = 16 if sn == 'bone' else 9999
    for k in range(-1, N + 2): arm(k, 1 if sn == 'bone' else .15)
    for f_ in fcs(u_): [setattr(p, 'interpolation', 'LINEAR') for p in f_.keyframe_points]
    if sn == 'umb':
        bpy.context.view_layer.update(); op = lambda k: ease((k + 2) / 12); per.append(lambda k: [setattr(o, 'scale', (.12 + .88 * op(k), .12 + .88 * op(k), 1)) for o in u_.children if not o.name.startswith('us')]); per.append(drops(420, lambda i, r: (r.uniform(-20, 0), (r.uniform(-2, 2), r.uniform(-1.5, 2), 4.5), (0, -.02, -r.uniform(.25, .4)), 15, .004), .007, .06, 3)); cam(lambda k: (lerp((.55, -3.9, 1.0), (.25, -3.2, 1.15), ease(k / N)), (-.05, 0, 1.45)), 28, 6, .003)
    else:
        def br(k):
            x = ease((k - 5) / 7); warp(x, 0 if k < K0 else 1 + (k * .9 if k < K0 + 30 else 30)); t = k - K0
            if t > 0: c_.location = (.03 * t, .22 * t, .10 * t - .0012 * t * t); c_.rotation_euler = (t * .22, t * .13, t * .1); c_.hide_render = t > 60
        per.append(br); per.append(jet((0, -9, 12), (0, 15, -14), life=26, g=3, spread=.10, s0=1.6, s1=4.2, n=96, seed=5, dens=.36, drag=.01, floor=.2, fade=.45)); per.append(drops(1500, lambda i, r: (r.uniform(-12, 0), (r.uniform(-2, 2), -4.5, r.uniform(1.5, 5.5)), (r.gauss(0, .03), r.uniform(.45, .8), -r.uniform(.12, .35)), r.uniform(8, 13), .004), .010, .07, 6)); cam(lambda k: (lerp((.6, -3.4, 1.05), (.2, -2.7, 1.25), ease(k / N)), (-.05, 0, 1.55)), 28, 6, .006, shake=lambda k: .016 if k > 4 else .004)
elif sn == 'calm':                              # 頭を抱える。白い水が目の前いっぱい
    y = you(arms='ears'); wet(y); body(y, lambda k: (stand_pose(y, 'ears', .18), y.rot('spine04', (1, 0, 0), 14), y.rot('neck02', (1, 0, 0), 14))); E_.exposure = -.1; z_ = lambda k: 1 - ease(k / N)
    def fn(u, c, r): return (r[0] * 12, 12 + 8 * z_(k_[0]) + r[1] * 3, 1 + (1 - u) * 22 + r[2] * 2), 9 + r[3] * 3, .9 * min(1, u * 6) * min(1, (1 - u) * 6)
    k_ = [0]; pf, pg = puffs(150, fn, 50, 4, 1.4), puffs(230, fn, 50, 5, 1.8, streak=2.2); per.append(lambda k: (k_.__setitem__(0, k), pf(k), pg(k))); per.append(drops(500, lambda i, r: (r.uniform(-14, 0), (r.uniform(-3, 3), 8, r.uniform(1, 6)), (0, -r.uniform(.35, .6), -.08), 16, .005), .012, .06, 4)); cam(lambda k: (lerp((.7, -3.7, .85), (.3, -2.9, 1.0), ease(k / N)), (0, 2, 1.9)), 22, 7, .005, shake=lambda k: .010)
elif sn == 'mist':                              # 途中でほどけて霧に
    y = you(); wet(y); body(y, lambda k: (stand_pose(y, 'side'), y.rot('neck02', (1, 0, 0), -8 * ease(k / 20)))); E_.exposure = -.1; jets(s0=4, s1=36, n=430, dens=.60, drag=.35, fade=.42, sp=42, spread=.10); per.append(mist(80, ((-16, 16), (-3, 40), (0, 14)), (0, -.07, 0), (7, 14), .26)); cam(lambda k: (lerp((-.9, -4.0, .9), (-1.2, -5.0, 1.2), ease(k / N)), (0, 30, 20)), 19, 11, .003)
elif sn == 'carve':                             # もし棒のまま落ちたら：川底がえぐれる
    sunny(1.0); E_.exposure = -.05; g = pbr('bed', 'dry_riverbed_rock', (3.2, 3.2), val=1.0, sat=.32, coords='box', nor=1.6); K = 150; L_ = 9.; P0 = [(x, y_) for y_ in np.linspace(-.0, 2 * L_, K) for x in np.linspace(-L_, L_, K)]; hz = lambda x, y_, d: -d * max(0, 1 - (x * x + y_ * y_) / 9.5) ** 1.4 + d * .20 * math.exp(-((math.hypot(x, y_) - 3.7) / .9) ** 2) + .14 * math.sin(x * 2.1) * math.sin(y_ * 1.9) + .08 * math.sin(x * 5) * math.sin(y_ * 4.4); o = mesh('bed', [(x, y_, hz(x, y_, 0)) for x, y_ in P0], [(j * K + i, j * K + i + 1, j * K + K + i + 1, j * K + K + i) for j in range(K - 1) for i in range(K - 1)], g, smooth=True); o.shape_key_add(name='a'); kb = o.shape_key_add(name='b'); [setattr(kb.data[i], 'co', (x, y_, hz(x, y_, 3.3))) for i, (x, y_) in enumerate(P0)]
    cf = pbr('cf', 'cliff_side', (5, 5), val=.9, sat=.7, coords='UV'); xs = np.linspace(-L_, L_, 130); cv = [(x, 0, hz(x, 0, 0)) for x in xs] + [(x, 0, -16) for x in xs]; n_ = len(xs); ff = [(n_ + i, n_ + i + 1, i + 1, i) for i in range(n_ - 1)]; c = mesh('cut', cv, ff, cf, [(cv[i][0], cv[i][2]) for q in ff for i in q]); c.shape_key_add(name='a'); kc = c.shape_key_add(name='b'); [setattr(kc.data[i], 'co', (x, 0, hz(x, 0, 3.3))) for i, x in enumerate(xs)]; dp = lambda k: ease((k - 4) / (N * .75)); per.append(lambda k: (setattr(kb, 'value', dp(k)), setattr(kc, 'value', dp(k))))
    def fn(u, c, r): d = -3.3 * dp(k_[0]); return (r[0] * .55, 1.7 + r[1] * .4, d + .6 + (1 - u) * 15), 1.9 + r[3] * .5, .95 * min(1, u * 9)
    def fs(u, c, r): d = -3.3 * dp(k_[0]); w = 2.2 + 3.6 * u; return (r[0] * w, 1.0 + abs(r[1]) * w * .6, d + .4 + (4.6 + 2 * r[2]) * math.sin(PI * min(1, u * .9)) * .8), 1.2 + 2.8 * u, .75 * (1 - u)
    k_ = [0]; pf, pg, ph = puffs(110, fn, 16, 4, 1.35), puffs(130, fs, 26, 5, 1.35), puffs(170, lambda u, c, r: (X(fn(u, c, r)[0]) + X((0, 0, 1.9)), *fn(u, c, r)[1:]), 16, 6, 1.8, streak=2.6); per.append(lambda k: (k_.__setitem__(0, k), pf(k), pg(k), ph(k))); rk = mat('rkk', (.30, .28, .25), .9, noise=.3, nscale=8, bump=.8); per.append(drops(90, lambda i, r: (r.uniform(4, 30), (r.uniform(-.8, .8), .9, -.4), (r.uniform(-.13, .13), r.uniform(-.03, .12), r.uniform(.22, .36)), 34, .016), .13, .001, 5, rk)); cam(lambda k: (lerp((1.2, -10.5, 2.5), (.5, -9.3, 1.8), ease(k / N)), (0, 1, -.1)), 27, 8, .004, shake=lambda k: .012)
elif sn in ('wind', 'blown'):                   # 前からの風。よこから
    sunny(1.0); valley(900); wall(); E_.exposure = -.05; y = you(rz=0); wet(y); s_ = 1 if sn == 'blown' else .8; per.append(puffs(46, lambda u, c, r: ((r[0] * 3 - .4, -7 + 15 * u, 2.2 + r[1] * 1.9), 1.1 + .6 * r[2], .30 * math.sin(PI * u)), 20, 12, 1.5, streak=3.2))
    def f(k):
        u = ease(k / (N * .5)) if sn == 'wind' else 1; stand_pose(y, 'out', .12 * s_); y.rot('spine05', (1, 0, 0), (20 * u + 3 * math.sin(k * 1.7)) * s_); y.rot('neck02', (1, 0, 0), -12 + 5 * math.sin(k * 2.2)); [y.rot('upperarm01.' + q, (1, 0, 0), (-44 + 11 * math.sin(k * 1.9 + i)) * u) for i, q in enumerate('LR')]; sl = .55 * ease((k - 6) / (N * .9)) if sn == 'blown' else 0; y.arm.location = (0, sl, .055); y.arm.rotation_euler = (R(-13 * s_ * u), 0, 0); [y.arm.keyframe_insert(c, frame=k) for c in ('location', 'rotation_euler')]
    body(y, f); per.append(mist(70, ((-4, 5), (-7, 8), (.3, 4.5)), (0, .22, 0), (2.0, 4.2), .24, life=46)); per.append(drops(1300, lambda i, r: (r.uniform(-16, 0), (r.uniform(-2.4, 1.6), -4.5, r.uniform(.2, 3.6)), (r.gauss(0, .02), r.uniform(.45, .85), r.gauss(-.01, .03)), r.uniform(9, 15), .002), .007, .08, 6)); cam((lambda k: (lerp((3.9, -1.5, 1.2), (3.4, -1.1, 1.25), ease(k / N)), (0, .1, 1.15))) if sn == 'wind' else (lambda k: (lerp((1.7, -3.2, .85), (1.4, -2.9, .9), ease(k / N)), (0, .25, 1.2))), 27, 6, .006, shake=lambda k: .012)
elif sn == 'result':                            # ずぶぬれで立ちつくす
    y = you(rz=.25); wet(y); body(y, lambda k: (stand_pose(y, 'side', .03), y.rot('spine04', (1, 0, 0), 9), y.rot('neck02', (1, 0, 0), 8 + 2 * math.sin(k * .2)), y.rot('upperarm01.L', (0, 1, 0), -12), y.rot('upperarm01.R', (0, 1, 0), 12))); E_.exposure = -.05; per.append(mist(50, ((-8, 8), (2, 24), (0, 7)), (0, -.04, 0), (5, 10), .22)); r0 = random.Random(3); SP = [(r0.choice((-1, 1)) * r0.uniform(.18, .30), r0.uniform(-.12, .05), r0.uniform(.75, 1.0)) for _ in range(20)] + [(r0.uniform(-.14, .14), -.13, r0.uniform(.85, 1.55)) for _ in range(20)]; per.append(drops(260, lambda i, r: (r.uniform(-16, 0), SP[i % 40], (r.gauss(0, .002), r.gauss(-.003, .002), 0), 16, .0085), .006, .03, 5)); cam(lambda k: (lerp((-.45, -2.6, 1.0), (-.2, -2.0, 1.25), ease(k / N)), (0, 0, 1.30)), 29, 5, .003)
elif sn == 'bow':                               # まん丸の虹の真ん中
    y = you(arms='out'); wet(y); body(y, lambda k: (stand_pose(y, 'side'), [y.rot('upperarm01.' + q, (0, 1, 0), s_ * (18 + 42 * ease((k - 10) / 30))) for q, s_ in (('L', -1), ('R', 1))])); E_.exposure = -.1; jets(s0=4, s1=36, n=260, dens=.42, drag=.35, fade=.4, sp=38, spread=.12); per.append(mist(70, ((-16, 16), (6, 40), (0, 16)), (0, -.04, 0), (8, 15), .26)); b = bow((0, 5.5, 2.5), 2.95, .70, .6); per.append(lambda k: setattr(b, 'color', (.62 * ease((k + 2) / 22), 0, 0, 1))); cam(lambda k: (lerp((.35, -5.6, 1.15), (.0, -6.8, 1.35), ease(k / N)), (0, 5, 2.25)), 22, 9, .003)
elif sn == 'last':                              # となりにもう1人。2人で手をつないで次の放流を待つ
    y = you(arms='side', c=(-.42, 0)); wet(y); q = Person('fr', 'female', cloth='female_casualsuit01', hair='bob02', shoes='shoes01', top=pbr('tt9', 'rough_linen', (.35, .35), tint=(.72, .52, .06), sat=0, val=2.1, coords='box', nor=.5)); mask(q); q.arm.rotation_euler = (0, 0, PI); wet(q); E_.exposure = -.1
    for k in range(-1, N + 2): u = ease((k - 6) / 34); stand_pose(q, 'side'); stand_pose(y, 'side'); q.arm.location = (.42 + .9 * (1 - u), -.0 - .7 * (1 - u), .055); st_ = .28 * math.sin(k * .42) * (1 - ease((k - 30) / 12)); q.point('upperleg01.L', 'lowerleg01.L', (.09, -st_, -1)); q.point('upperleg01.R', 'lowerleg01.R', (-.09, st_, -1)); w = ease((k - 46) / 16); [p.rot('upperarm01.' + s, (0, 1, 0), d * 150 * w) for p, s, d in ((y, 'L', -1), (y, 'R', 1), (q, 'L', -1), (q, 'R', 1))]; q.arm.keyframe_insert('location', frame=k); q.key(k); y.key(k)
    jets(t0=40, s0=4, s1=34, n=420, sp=50, life=100); per.append(mist(50, ((-16, 16), (6, 40), (0, 12)), (0, -.08, 0), (7, 13), .22)); cam(lambda k: (lerp((.5, -4.4, .95), (.2, -6.2, .9), ease(k / N)), (0, 30, 19)), 20, 11, .004, shake=lambda k: .008 if k > 50 else 0)
finish()

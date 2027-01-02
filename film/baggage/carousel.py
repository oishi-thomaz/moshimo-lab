"""受け取りレーン（楕円）。荷物と人が同じ道を回る"""
from airport import *


def build(g):
    for k in ('go', 'N', 'S', 'per', 'G', 'ease', 'lerp', 'cam', 'bags', 'YOU', 'sn', 'BG', 'gate', 'a'): globals()[k] = g[k]
    LX = 2.6; RA = 1.15; PER = 4 * LX + 2 * math.pi * RA; Z = .44; W_ = .86          # 長い直線は X 方向

    def at(s):
        s %= PER
        if s < 2 * LX: return (-LX + s, -RA), 0
        s -= 2 * LX
        if s < math.pi * RA: t = s / RA; return (LX + RA * math.sin(t), -RA * math.cos(t)), t
        s -= math.pi * RA
        if s < 2 * LX: return (LX - s, RA), math.pi
        s -= 2 * LX; t = s / RA; return (-LX - RA * math.sin(t), RA * math.cos(t)), math.pi + t
    st = steel(); rb = mat('slat', (.022, .022, .024), .42, bump=.3, nscale=400, coat=.1); V_ = .42 / 24; ofs = {'out': 0, 'round': 0, 'last': 3.0}[sn]; pos = lambda k: V_ * k + ofs
    n = 74; me = None; sl = []
    for i in range(n):                              # うろこ状の黒い板
        if me is None:
            v = []; f = []; L = PER / n; M = 10
            for j in range(M + 1): y = (j / M - .5) * W_; b = .07 * math.cos(math.pi * (j / M - .5)); v += [(b - L * .62, y, 0), (b + L * .62, y, .006)]
            for j in range(M): f.append((2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2))
            o = mesh('slat', v, f, rb, smooth=True); o.modifiers.new('s', 'SOLIDIFY').thickness = .004; me = o
        else: o = link(me.copy())
        s0 = i * PER / n; sl.append((o, s0))
    def ride(o, s0, z, rz=0, dy=0):
        last = [None]
        def f(k): (x, y), t = at(s0 + pos(k)); t += rz; t = t if last[0] is None else last[0] + ((t - last[0] + math.pi) % (2 * math.pi) - math.pi); last[0] = t; o.location = (x - dy * math.sin(t - rz), y + dy * math.cos(t - rz), z); o.rotation_euler = (0, 0, t)
        go(o, f, st=2, ch=('location', 'rotation_euler'))
    for o, s0 in sl: ride(o, s0, Z)
    def ring(r0, r1, z0, z1, m, nm):                # 楕円の帯
        K = 40; P = [(x, -1, 0) for x in (-LX, LX)]; path = [(-LX, 0, math.pi * 1.5), ] and [(LX, t) for t in [(-.5 + j / K) * math.pi for j in range(K + 1)]] + [(-LX, t) for t in [(.5 + j / K) * math.pi for j in range(K + 1)]]; v = []; f = []; q = [(r0, z0), (r1, z0), (r1, z1), (r0, z1)]
        for cx, t in path: v += [(cx + r * math.cos(t), r * math.sin(t), z) for r, z in q]
        m_ = len(path)
        for i in range(m_):
            for j in range(4): f.append((i * 4 + j, ((i + 1) % m_) * 4 + j, ((i + 1) % m_) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4))
        o = mesh(nm, v, f, m); b = o.modifiers.new('b', 'BEVEL'); b.width = .008; b.segments = 2; b.limit_method = 'ANGLE'; return o
    ring(RA + W_ / 2 - .02, RA + W_ / 2 + .16, .06, .47, st, 'rim'); ring(RA + W_ / 2 + .155, RA + W_ / 2 + .175, .10, .30, mat('bump', (.02, .02, .022), .6), 'bp'); ring(RA - W_ / 2 - .05, RA - W_ / 2 + .02, .06, .58, st, 'rin')
    quad('isl', (0, 0, .56), 2 * LX, 2 * (RA - W_ / 2), mat('isl', (.30, .31, .32), .4, coat=.2)); [mesh('ic', [(x, 0, .556)] + [(x + (RA - W_ / 2) * math.cos(t * math.pi / 24), (RA - W_ / 2) * math.sin(t * math.pi / 24), .556) for t in range(48)], [(0, t + 1, (t + 1) % 48 + 1) for t in range(48)], mat('isl', (.30, .31, .32), .4, coat=.2)) for x in (-LX, LX)]
    for x in (-1.3, 1.3): box('pil', (x, 0, 1.6), (.10, .10, 2.3), st, .01)
    Zs = 2.35; box('sb', (0, 0, 2.35), (2.5, .16, .66), mat('sgb', (.02, .025, .04), .4), .02, 3); [quad('sg', (0, s * .085, 2.35), 2.4, .56, imat('sign_out', G + 'sign_out.png', .35, emit=1.4), rot=(R(90), 0, 0 if s < 0 else math.pi)) for s in (-1, 1)]
    quad('fl', (0, 0, 0), 26, 22, pbr('tr', 'terrazzo_tiles', (1.6, 1.6), rough=.30, val=1.5, sat=.12), uvm=True); wl = mat('panel', (.64, .64, .63), .5); quad('wb', (0, 7.5, 2), 26, 4.4, wl, rot=(R(90), 0, 0)); quad('wr', (11, 0, 2), 22, 4.4, wl, rot=(R(90), 0, R(-90))); quad('wl2', (-11, 0, 2), 22, 4.4, wl, rot=(R(90), 0, R(90)))
    y = lying(None, 0, z=0, arms='side', rz=R(90) if 1 else 0, **YOU); rt = empty('yr'); y.root.parent = rt
    s_you = {'out': 2.2, 'round': 1.2, 'last': -1.2}[sn]; y.root.rotation_euler = (0, 0, R(-90)); ride(rt, s_you, Z + .01, 0)
    tg = quad('tag', (.40, 0, .245), .255, .095, imat('tag', G + 'tag.png', .42, coat=.25), rot=(0, 0, R(-90))); tg.parent = rt; tg.hide_render = True
    if sn != 'last':
        r = random.Random(3); cs = list(COL)
        for i in range(9):
            s0 = s_you + 1.9 + i * (PER - 3.4) / 9; e = empty('bg'); h = r.choice((.52, .6, .7)); suitcase((0, 0, 0), cs[(i * 4 + 1) % 9], h=h, w=h * .68, d=h * .4, flow=e, rot=(0, 0, r.uniform(0, 6)), soft=i % 4 == 2); ride(e, s0, Z + .008, 0, r.uniform(-.06, .06))
    LS = []
    for x in range(-3, 4):
        for yy in (-4.4, -1.4, 1.6, 4.6): b = box('dl', (x * 3, yy, 4.15), (1.2, .30, .03), mat('dlm%d%d' % (x, int(yy * 10)), (1, .96, .90), .5, emit=9), .004); l = area('dll', (x * 3, yy, 4.10), (x * 3, yy, 0), 1.2, 62, (1, .96, .90), .30); LS.append((l, b.data.materials[0], x, yy))
    quad('ce', (0, 0, 4.2), 26, 22, mat('ceil', (.55, .55, .54), .9), rot=(R(180), 0, 0))
    if sn in ('out', 'round'):                     # 待ってる人（後ろ姿・上から）
        sp = [((-2.3, -2.05), R(178), 'male', 'short02', 'male_casualsuit05', None), ((-1.05, -2.15), R(186), 'female', 'bob01', 'female_casualsuit01', None), ((1.75, -2.05), R(172), 'male', 'short04', 'male_casualsuit03', None), ((3.1, -2.15), R(140), 'female', 'ponytail01', 'female_casualsuit02', None), ((-.5, 2.10), R(5), 'male', 'short04', 'male_casualsuit06', None), ((1.5, 2.15), R(-8), 'female', 'bob01', 'female_casualsuit01', None), ((-4.35, .6), R(-95), 'male', 'short02', 'male_casualsuit04', None)]
        if sn == 'out': sp = sp[:3] + sp[4:6]
        for i, ((px, py), rz, sx, hr, cl, tp) in enumerate(sp):
            CC = ((.50, .10, .07), (.70, .62, .48), (.10, .13, .22), (.18, .30, .22), (.62, .63, .64), (.55, .40, .12), (.12, .12, .13))[i]; q = Person('w%d' % i, sx, cloth=cl, hair=hr, top=pbr('tt%d' % i, 'rough_linen', (.35, .35), tint=CC, sat=0, val=2.1, coords='box', nor=.5), shoes='shoes0%d' % (1 + i % 4)); q.zero()
            for h, s in (('L', 1), ('R', -1)):
                up = (i % 3 == 0 and h == 'R'); q.point('upperarm01.' + h, 'lowerarm01.' + h, (s * .22, -.15 if up else .04, -1)); q.point('lowerarm01.' + h, 'wrist.' + h, (-s * .25, -1, .5) if up else (s * .04, -.18, -1))
            q.rot('neck02', (1, 0, 0), 9); q.rot('head', (1, 0, 0), 10); q.arm.location = (px, py, 0); q.arm.rotation_euler = (0, 0, rz); q.key(0)
            if sn == 'round': q.key(g['MARK'][0] if g['MARK'] else 1); q.rot('head', (0, 0, 1), (-1) ** i * 38); q.rot('neck02', (0, 0, 1), (-1) ** i * 18); q.key((g['MARK'][0] if g['MARK'] else 1) + 16); q.key(N)          # 一歩引いて目をそらす
    BG.inputs[0].default_value = (.03, .03, .035, 1)
    if sn == 'out': cam(lambda k: (lerp((-.55, -3.05, 1.62), (.35, -2.95, 1.50), ease(k / N)), lerp((-.15, -1.0, .78), (1.25, -1.05, .82), ease(k / N))), 27, 5, .004)
    elif sn == 'round': S.view_settings.exposure = -.1; cam(lambda k: (lerp((.9, -2.9, 4.6), (.4, -2.2, 5.6), ease(k / N)), (lerp((-.2, -.75, .3), (0, -.45, .3), ease(k / N)))), 22, 8, .002); [setattr(o, 'visible_camera', False) for o in bpy.data.objects if o.name.startswith(('ce', 'dl'))]
    else:
        def off(k):
            for l, m, x, yy in LS: t = 20 + (abs(x) * 5 + abs(yy + 1.4)) * 2.0; q = 1 if k < t else 0; q = q if abs(x) + abs(yy + 1.4) > .5 else .8; l.data.energy = 62 * q + 2.2; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 9 * q + .02
        per.append(off); cam(lambda k: (lerp((1.2, -5.0, 1.45), (.7, -4.3, 1.30), ease(k / N)), (lerp((.0, -1.1, .75), (.4, -1.1, .80), ease(k / N)))), 27, 5, .003)

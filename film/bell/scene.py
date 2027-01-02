"""もしも除夜の鐘の中に入ったまま、突かれたら？（実写寄り）"""
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
from shotkit import *; from shotkit import S, BG
from temple import *
CY = BB + .98                                    # 突くところの高さ


def site(day=False, lan=1.0):
    wd = belfry(skip=((-1, -1),) if sn in ('open', 'again', 'hit', 'log') else ()); gr = pbr('gr', 'cobblestone_embedded_asphalt', (2.5, 2.5), val=.9, sat=.5); quad('gnd', (0, 0, -.97), 70, 70, gr, uvm=True)
    if day: hdri('ninomaru_teien', .9, 1.2)
    else:
        night(); lp = mat('lampp', (1, .40, .10), .6, emit=1.15)
        for x, y in ((-3.1, -4.5), (3.1, -4.5), (-3.1, 4.5), (3.1, 4.5)):        # 提灯
            q = lathe('cho', [(.05, -.24), (.13, -.21), (.19, -.10), (.20, 0), (.19, .10), (.13, .21), (.05, .24)], lp, (x, y, 3.0), 28); [lathe('chc', [(0, z_), (.085, z_), (.085, z_ + .035), (0, z_ + .035)], mat('blackpl', (.02, .02, .022), .4), (x, y, 3.0), 24) for z_ in (-.265, .235)]; rope((x, y, 3.25), (x, y * .7, 4.9), .006); l = bpy.data.lights.new('cl', 'POINT'); l.energy = 110 * lan; l.color = (1, .62, .30); l.shadow_soft_size = .2; o = link(bpy.data.objects.new('cl', l)); o.location = (x, y * .94, 2.95)
        area('warm', (-2.2, -4.6, 3.9), (0, 0, 1.9), 1.6, 260 * lan, (1, .74, .46)); area('warm2', (3.6, -3.2, 1.0), (0, 0, 1.6), 1.0, 90 * lan, (1, .66, .38)); area('in', (-.9, -2.4, .25), (0, 0, 1.3), .8, 14 * lan, (1, .78, .52))
    return wd


def hanging(e=None):
    for x in (-3.5, -5.7): rope((x, -.0, CY + .2), (x, 0, 6.0), .018)


def logs(fn, dy=0):
    """撞木の先端の x を fn(k) で動かす"""
    e = shumoku((fn(0), dy, CY)); go(e, lambda k: setattr(e, 'location', (fn(k), dy, CY + .012 * (fn(k) + 2.4) ** 2))); rp = [rope((-.9, 0, .2), (-.9, 0, 3.9), .018), rope((-3.1, 0, .2), (-3.1, 0, 3.9), .018)]; [setattr(r, 'parent', e) for r in rp]; return e


HX = -BR - .012                                  # 当たる位置（先端の x）


def snow(n=500, box_=((-5, 5), (-7, 5), (-1, 6)), v=.022):
    m = mat('flake', (.92, .95, 1), .6, emit=.3); b = mesh('fl', [(0, 0, .004), (.004, 0, 0), (0, .004, 0), (-.004, 0, 0), (0, -.004, 0), (0, 0, -.004)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], m); b.location = (0, 0, -9); r = random.Random(5); e = empty('sn')
    for _ in range(n):
        x, y, z = [r.uniform(*q) for q in box_]
        if abs(x) < 4.2 and abs(y) < 4.2: continue
        o = link(b.copy()); s = r.uniform(.6, 1.6); o.scale = (s,) * 3; o.location = (x, y, z); o.parent = e
    go(e, lambda k: setattr(e, 'location', (.004 * k, 0, 1.2 - v * k)))


def crew(n=17, lean=0, face=1, y0=.55, x0=-3.4, lg=None):
    """綱を引く17人。1人は親綱、16人は左右2列"""
    base_ = []
    for i in range(3):
        p = monk('m%d' % i, seed=i)
        for q, s in (('L', 1), ('R', -1)): p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .25, -.75, -.42 + .1 * i)); p.point('lowerarm01.' + q, 'wrist.' + q, (-s * .28, -.95, .18)); p.point('upperleg01.' + q, 'lowerleg01.' + q, (s * .12, -.18 - .1 * lean, -1)); p.point('lowerleg01.' + q, 'foot.' + q, (s * .04, .25, -1))
        p.rot('spine04', (1, 0, 0), -10 - lean * 12); p.rot('neck02', (1, 0, 0), 8); base_.append(p)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); M = []
    for p in base_:
        L = []
        for o in p.obs:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); L.append(me)
        M.append(L); [setattr(o, 'hide_render', True) for o in p.obs]; p.arm.location.z = -50
    out = []; r = random.Random(4)
    for i in range(n - 1):
        side = -1 if i % 2 else 1; e = empty('mk', (x0 - (i // 2) * .62 + r.uniform(-.06, .06), side * (y0 + .22 * ((i // 2) % 2)) + r.uniform(-.05, .05), 0)); e.rotation_euler = (0, 0, R(90) + r.uniform(-.12, .12) - side * .08)
        for me in M[i % 3]: q = link(bpy.data.objects.new('mkp', me)); q.parent = e; q.scale = (1, 1, 1)
        e.scale = (r.uniform(.95, 1.05),) * 3; out.append(e)
        t0 = lg.location.copy(); rope(X((-.9, side * .20, -.06)), X((e.location.x + .50, e.location.y * .97, 1.20)) - t0, .010, .05, parent=lg)
    return out


if sn == 'open':                                # 0秒：鐘の下から足だけ出てる。丸太がもう動いてる
    site(); bell(); y = standing(); f = (lambda k: -1.85) if a['cover'] else lambda k: -2.55 - .75 * ease(k / 34) + (.95 * ease((k - 44) / 34) if k > 44 else 0); logs(f); snow(); S.view_settings.exposure = .35
    if a['cover']: cam(lambda k: ((-2.55, -3.75, .62), (-.42, 0, 1.78)), 21, 8, 0)
    else: cam(lambda k: (lerp((-5.3, -4.6, 1.35), (-4.3, -4.5, 1.05), ease(k / N)), lerp((-1.50, 0, 1.75), (-1.0, 0, 1.50), ease(k / N))), 24, 5, .003)
elif sn == 'log':                               # 丸太の先。正面から
    site(); bell(); logs(lambda k: -3.1 + .9 * ease(k / N)); standing(); S.view_settings.exposure = .35; cam(lambda k: (lerp((-1.05, -1.95, 2.25), (-1.25, -1.35, 2.12), ease(k / N)), (-3.0 + .8 * ease(k / N), .05, CY - .1)), 23, 3.0, .004)
elif sn in ('monks', 'again'):
    day = sn == 'again'; site(); bell(); standing(); snow(700); PD = 30 if day else 999; ph = lambda k: (k % PD) / PD
    f = (lambda k: -2.35 - .75 * ease(k / (N * .8))) if not day else (lambda k: HX - 1.1 * (math.sin(math.pi * ph(k)) ** 1)); S.frame_set(0); lg = logs(f); S.frame_set(0); cr = crew(lean=.6, lg=lg); sw = (lambda k: -.35 * ease(k / (N * .8))) if not day else (lambda k: -.40 * math.sin(math.pi * ph(k)))
    for i, e in enumerate(cr): x0 = e.location.x; ry = e.rotation_euler.copy(); go(e, lambda k: (setattr(e, 'location', (x0 + sw(k - i * .3) * .8, e.location.y, 0)), setattr(e, 'rotation_euler', (-.16 * sw(k - i * .3) * -1, 0, ry.z))), st=2, ch=('location', 'rotation_euler'))
    S.view_settings.exposure = .45; area('mk', (-7.5, -4.5, 4.2), (-5, 0, 1), 2, 420, (1, .72, .44))
    if not day: cam(lambda k: (lerp((-9.9, -2.9, 2.35), (-8.6, -3.3, 2.0), ease(k / N)), lerp((-3.5, 0, 1.45), (-2.8, 0, 1.55), ease(k / N))), 27, 5, .003)
    else:                                        # 早回し：空が流れる
        cam(lambda k: (lerp((-6.2, -7.6, 1.5), (-5.0, -7.0, 2.3), ease(k / N)), (-2.1, 0, 1.75)), 27, 6, .002, shake=lambda k: .03 * max(0, 1 - (k % PD) / 5) if k >= PD else 0); mo = bpy.data.objects['moon']
        per.append(lambda k: (setattr(mo, 'location', (10 * math.cos(.4 + 2.2 * k / N), -9, 3 + 9 * math.sin(.4 + 2.2 * k / N))), setattr(BG.inputs[0], 'default_value', BG.inputs[0].default_value)))
elif sn == 'weight':                            # 見上げる鐘
    site(); bell(); standing(); S.view_settings.exposure = .45; cam(lambda k: (lerp((1.9, -3.9, .35), (2.5, -3.4, .30), ease(k / N)), lerp((-.1, 0, 1.3), (0, 0, 3.1), ease(k / (N * .8)))), 24, 5, .003)
elif sn == 'thick':                             # 口のふちの厚み。手を当ててくらべる
    site(); bell(); y = standing(rz=R(25)); area('un', (.5, -2.2, .2), (0, -1.2, 1.1), .7, 60, (1, .82, .6)); S.view_settings.exposure = .5
    y.key(0); cam(lambda k: (lerp((-.95, -2.15, .62), (-.55, -1.95, .55), ease(k / N)), (-.05, -1.12, 1.06)), 30, 4, .003)
elif sn in ('feet', 'still'):                   # 足元のすき間 ／ 真ん中の×印で動かない
    site(); bell(); y = standing(); S.view_settings.exposure = .5; tp = mat('tape', (.75, .06, .03), .6)
    if sn == 'still': [box('tp', (0, 0, .004), (.62, .06, .004), tp, 0, rot=(0, 0, r_)) for r_ in (R(45), R(-45))]; y.arm.location.z += .006
    if sn == 'feet': cam(lambda k: (lerp((1.5, -4.0, .16), (.55, -3.0, .20), ease(k / N)), (0, 0, lerp((.55,), (.48,), k / N)[0])), 30, 4, .004)
    else: cam(lambda k: (lerp((.85, -2.3, .85), (.35, -1.9, .62), ease(k / N)), (0, -.05, .18)), 32, 4, .002)
elif sn == 'hit':                               # 横から。勢いよく当たる
    site(); bell_ = bell(); y = standing(); K0 = int(N * .52); f = lambda k: HX - 1.55 * (1 - ease(k / K0) ** 2.2 if k < K0 else 0) - (0 if k < K0 else .55 * ease((k - K0) / (N - K0) * .8)); logs(f); S.view_settings.exposure = .4; im = lambda k: max(0, 1 - (k - K0) / 14) if k >= K0 else 0
    go(bell_, lambda k: setattr(bell_, 'rotation_euler', (0, -.012 * math.sin((k - K0) * .35) * math.exp(-(k - K0) / 30) if k >= K0 else 0, 0)), ch=('rotation_euler',)); dust = mat('dust', (.6, .5, .38), .9, emit=.05); r = random.Random(2); D = [(mesh('d', [(0, 0, .006), (.006, 0, 0), (0, .006, 0), (-.005, -.005, 0)], [(0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2)], dust), r.uniform(0, 6.28), r.uniform(.2, 1.2), r.uniform(0, 1), r.uniform(.5, 1)) for _ in range(260)]
    for o, an, z, t0, sp in D:
        for k in range(K0 - 1, N + 2, 2): t = max(0, k - K0) / 24; rr = BR + .02 + sp * .5 * t; o.location = (rr * math.cos(an), rr * math.sin(an), BB + z * 2.4 + .5 - 4.0 * t * t * .5) if k >= K0 else (0, 0, -9); o.keyframe_insert('location', frame=k)
    cam(lambda k: (lerp((-2.2, -5.5, 1.5), (-1.7, -4.9, 1.4), ease(k / N)), (-.75, 0, 1.70)), 25, 5, .003, shake=lambda k: .07 * im(k))
elif sn in ('shake', 'belly', 'mid', 'wave'):   # 鐘を半分に切って、中を見せる
    b = bell(cut=True); y = standing(rz=0, arms={'shake': 'ears', 'belly': 'ears', 'mid': 'side', 'wave': 'side'}[sn]); quad('fl', (0, 0, 0), 30, 30, mat('darkf', (.035, .038, .045), .35, coat=.3)); BG.inputs[0].default_value = (.010, .013, .022, 1); M_ = MARK[0] if MARK else N
    area('k', (-3, -5, 4.5), (0, 0, 1.6), 2.5, 330, (1, .84, .62)); area('r', (4, -2.5, 3), (0, 0, 1.6), 1.2, 130, (.55, .72, 1)); area('ib', (0, -1.6, .15), (0, 0, 2.4), .8, 45, (1, .7, .4)); S.view_settings.exposure = .25
    # 音の輪：壁から真ん中へ。水色の光の輪
    WV = mat('wave', (.15, .75, 1), .4, emit=5); RN = []
    for i in range(7):
        pr = [(1, 0)]; vv, ff = [], []; K = 72
        for j in range(K + 1): t = 2 * math.pi * j / K; vv += [((1 - .006) * math.cos(t), (1 - .006) * math.sin(t), -.012), ((1 + .006) * math.cos(t), (1 + .006) * math.sin(t), .012)]
        for j in range(K): ff.append((2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1))
        o = mesh('wv', vv, ff, WV); o.modifiers.new('s', 'SOLIDIFY').thickness = .012; RN.append(o)
    amp = {'shake': lambda k: 1, 'belly': lambda k: 1, 'mid': lambda k: 1 - .0 * k, 'wave': lambda k: 1}[sn]
    def waves(k):
        for i, o in enumerate(RN):
            u = ((k * (.055 if sn in ('shake', 'belly') else .030) + i / 7) % 1); rr = (BR - BT - .05) * (1 - u) + .30 * u; vis = sn != 'mid' or k < 999; z = (BB + .15 + i * .33) if sn in ('shake', 'belly') else 2.02; o.location = (0, 0, z); o.scale = (rr, rr, 1 if sn in ('shake', 'belly') else 1.6); o.hide_render = u > .93
    per.append(waves)
    if sn in ('shake', 'belly'):
        r = random.Random(3); J = [(r.uniform(-1, 1), r.uniform(-1, 1)) for _ in range(N + 4)]; go(b, lambda k: setattr(b, 'location', (.010 * math.sin(k * 2.6) * (1 - .3 * k / N), 0, 0))); go(y.arm, lambda k: setattr(y.arm, 'location', (.014 * J[max(0, k)][0], .010 * J[max(0, k)][1], .015)))
    if sn == 'shake': cam(lambda k: (lerp((-1.5, -5.6, 2.0), (-.7, -4.7, 1.9), ease(k / N)), (0, 0, 1.95)), 27, 6, .004, shake=lambda k: .018)
    elif sn == 'belly': cam(lambda k: (lerp((.6, -2.4, 1.15), (.35, -2.0, 1.2), ease(k / N)), (0, 0, 1.28)), 30, 4, .004, shake=lambda k: .014)
    elif sn == 'mid':
        x0 = lambda k: -.62 * (1 - ease((k - 4) / (M_ * .8)))
        for k in range(-1, N + 2, 2): u = k * .5 if k < M_ * .8 + 4 else 0; stand_pose(y, 'side'); g = .32 * math.sin(u) * (1 if k < M_ * .7 else 0); y.point('upperleg01.L', 'lowerleg01.L', (.09, -g, -1)); y.point('upperleg01.R', 'lowerleg01.R', (-.09, g, -1)); y.arm.location = (x0(k), 0, .015); y.arm.rotation_euler = (0, 0, R(75) * (1 - ease((k - M_ * .6) / 14))); y.arm.keyframe_insert('location', frame=k); y.arm.keyframe_insert('rotation_euler', frame=k); y.key(k)
        WE = WV.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; per.append(lambda k: setattr(WE, 'default_value', 5 - 3.9 * ease((k - M_) / 20))); cam(lambda k: (lerp((1.4, -5.2, 2.3), (.4, -3.5, 1.9), ease(k / N)), (0, 0, lerp((1.6,), (1.62,), k / N)[0])), 27, 5, .002)
    else: cam(lambda k: (lerp((.0, -3.6, 4.6), (.0, -2.5, 4.2), ease(k / N)), (0, .22, 1.5)), 26, 8, .001); [setattr(o, 'hide_render', False) for o in RN]
elif sn in ('hat', 'hat2'):                     # 1922年。昼の鐘の下に、帽子と革のカバンだけ
    site(day=True); bell(); M_ = MARK[0] if MARK else 0; su = bpy.data.lights.new('sun', 'SUN'); su.energy = 3.2; su.angle = R(1); su.color = (1, .92, .78); o = link(bpy.data.objects.new('sun', su)); o.rotation_euler = (R(52), 0, R(-35)); area('fi', (0, -4, 1.0), (0, 0, .6), 2, 90, (1, .93, .82)); S.view_settings.exposure = .1
    model('vintage_suitcase', (.45, .25, 0), .5, 1.0); ft = mat('felt', (.055, .040, .030), .95, sheen=.5, noise=.15); h = lathe('hat', [(0, .125), (.05, .128), (.085, .118), (.100, .085), (.103, .02), (.108, .012), (.165, .010), (.190, .022), (.192, .018), (.165, .002), (.10, .002)], ft, (0, 0, 0), 56); bd = lathe('hatb', [(.1045, .022), (.1045, .050)], mat('band', (.012, .010, .010), .6), (0, 0, 0), 56); bd.parent = h; h.scale = (1, 1.14, 1)
    if sn == 'hat': h.location = (-.28, -.62, .002); cam(lambda k: (lerp((-1.9, -4.6, 1.0), (-.75, -2.7, .50), ease(k / N)), lerp((0, 0, 1.3), (.02, -.3, .24), ease(k / N))), 30, 4, .002)
    else: h.location = (-.28, -.62, .002); cam(lambda k: (lerp((3.9, -7.2, .5), (3.2, -6.4, .7), ease(k / N)), (0, 0, 2.1)), 27, 6, .002)
elif sn == 'legs':                              # ひざがガクガク
    site(); bell(); y = standing(); S.view_settings.exposure = .5
    for k in range(-1, N + 2): u = ease(k / (N * .6)); stand_pose(y, 'side', knee=.10 + .34 * u + .05 * math.sin(k * 1.9) * u); bpy.context.view_layer.update(); fz = min((y.arm.matrix_world @ y.arm.pose.bones['foot.' + q].matrix.translation).z for q in 'LR'); y.arm.location = (.012 * math.sin(k * 2.3) * u, .0, y.arm.location.z - (fz - .088)); y.arm.keyframe_insert('location', frame=k); y.key(k)
    cam(lambda k: (lerp((.9, -3.3, .42), (.35, -2.6, .45), ease(k / N)), (0, 0, .62)), 30, 4, .003)
elif sn == 'last':                              # となりにもう1人入ってくる
    site(); bell(); y = standing(c=(-.30, 0)); z = Person('pal', 'female', cloth='female_casualsuit01', hair='bob01', shoes='shoes03', top=pbr('tp', 'rough_linen', (.35, .35), tint=(.62, .30, .10), sat=0, val=2.1, coords='box', nor=.5)); mask(z); snow(600); logs(lambda k: -3.1 + .2 * math.sin(k * .05)); S.view_settings.exposure = .4; W_ = 52
    for k in range(-1, N + 2, 2):
        t = ease(k / W_); stand_pose(z, 'side'); g = .36 * math.sin(k * .42) * (1 if k < W_ - 5 else 0); z.point('upperleg01.L', 'lowerleg01.L', (.09, -g, -1)); z.point('upperleg01.R', 'lowerleg01.R', (-.09, g, -1)); z.rot('spine03', (1, 0, 0), 62 * (1 if k < W_ - 16 else 1 - ease((k - W_ + 16) / 14))); z.arm.location = (3.0 - 2.62 * t, -1.5 * (1 - t), .015); z.arm.rotation_euler = (0, 0, R(-62) * (1 - ease((k - W_ + 12) / 14))); z.arm.keyframe_insert('location', frame=k); z.arm.keyframe_insert('rotation_euler', frame=k); z.key(k)
    cam(lambda k: (lerp((.6, -5.6, .70), (.2, -6.4, .85), ease(k / N)), lerp((.25, 0, .95), (0, 0, 1.6), ease(k / N))), 28, 5, .003)
finish()

"""S292 もしも宝くじの10億円を、家族で山分けしたら？（実写寄り）
usage: scene.py --shot NAME --from A --to B（カットの中のコマ番号）--out DIR [--samples N --scale S --step K]"""
import sys, os, argparse; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
from room import *; from person import *
import numpy as np, timeline
ap = argparse.ArgumentParser(); [ap.add_argument('--' + k, default=d, type=ty) for k, d, ty in (('shot', '', str), ('from', 0, int), ('to', -1, int), ('out', '/tmp/o', str), ('samples', 64, int), ('scale', 1.0, float), ('step', 1, int))]
a = vars(ap.parse_args(sys.argv[1:])); SH = next(s for s in timeline.shots if s['n'] == a['shot']); N = SH['b'] - SH['a']; MARK = SH['mark']; F1 = a['to'] if a['to'] >= 0 else N
random.seed(7); reset(); setup(a['samples'], a['scale'], exposure=.15); S = bpy.context.scene; S.world = bpy.data.worlds.new('w'); S.render.use_motion_blur = True; S.render.motion_blur_shutter = .45
DR = H + '/drape.npz'; per = []        # per：コマごとに呼ぶ関数


def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def mix(p, q, t): return tuple(i + (j - i) * t for i, j in zip(p, q))


def dolly(l0, t0, l1, t1, lens=35, f=2.8, fo=None, n=N, hand=.0025):
    """カメラをゆっくり動かす。手持ちのわずかな揺れつき。fo＝ピントの合う点（関数か座標）"""
    c = camera(l0, t0, lens, f)
    for k in range(-1, n + 2):
        u = ease(k / max(1, n - 1)) * .7 + .3 * k / max(1, n - 1); w = [hand * (math.sin(k * .063 + i * 2.1) + .5 * math.sin(k * .151 + i)) for i in range(3)]
        l = Vector(mix(l0, l1, u)) + Vector(w); t = Vector(mix(t0, t1, u)) + Vector(w[::-1]) * .6; aim(c, l, t); c.keyframe_insert('location', frame=k); c.keyframe_insert('rotation_euler', frame=k)
        p = fo(k) if callable(fo) else (fo or t); d = (Vector(p) - l); fw = (t - l).normalized(); c.data.dof.focus_distance = max(.05, d.dot(fw)); c.data.dof.keyframe_insert('focus_distance', frame=k)
    return c


def mv(o, keys):
    """[(コマ, 位置, 回転)] を なめらかに"""
    for k, l, r in keys:
        o.location = l; o.keyframe_insert('location', frame=k)
        if r is not None: o.rotation_euler = r; o.keyframe_insert('rotation_euler', frame=k)


def lights(names, fn):
    L = [(o.data, o.data.energy) for o in bpy.data.objects if o.type == 'LIGHT' and o.name.split('.')[0] in names]; W = bpy.data.materials.get('lampwashi'); e0 = W.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value if W else 0
    def go(k):
        q = fn(k)
        for l, e in L: l.energy = e * q
        if W and 'lampL' in names: W.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = e0 * q
    per.append(go)


def key_light(p=1.0):
    """顔を出さない人物と札束に当てる、窓側からのやわらかい補助光"""
    area('fill', (-1.5, -2.2, 1.9), (0, 0, .5), 1.4, 20 * p, (1, .86, .70)); area('rim', (1.5, 1.3, 2.1), (0, 0, .5), .8, 9 * p, (.75, .86, 1))


NAVY, RED, CREAM, GREEN = (.055, .085, .16), (.36, .075, .055), (.62, .56, .45), (.09, .16, .11)


def boss(c=(0, -.74, .06), rz=math.pi, **k): p = Person('boss', top=knit(NAVY), hair='short02', **k); p.sit(8); p.place(c, rz); return p
def sis(c=(-.90, 0, .06), rz=R(90)): p = Person('sis', 'female', cloth='male_casualsuit02', hair='bob01', top=knit(CREAM)); p.sit(8, head=(14, 0, 0)); p.place(c, rz); return p
def bro(c=(.92, 0, .06), rz=R(-90)): p = Person('bro', cloth='male_casualsuit05', hair='short04'); p.sit(8, head=(14, 0, 0)); p.place(c, rz); return p
def bro2(c=(0, .74, .06), rz=0): p = Person('bro2', cloth='male_casualsuit03', hair='short04', weight='max'); p.sit(8, head=(34, 0, 0)); p.place(c, rz); return p


def dress(mk=True, tv=True):
    kagami((-1.42, 1.38, .40), 1.25)
    if tv: model('modern_wooden_cabinet', (-1.55, .55, 0), R(90)); model('ceramic_vase_01', (-1.55, -.15, .52), 0, .8)
    for c, r in (((0, -.90, 0), 0), ((-1.02, 0, 0), .06), ((1.03, 0, 0), -.05), ((0, .92, 0), 0)): zabuton(c, r, (.10, .15, .27))


def card(n, c, rz=0, w=.15, lie=False):
    """紙の札（山折りの席札）。手前に倒れた状態から立てられるよう親を返す"""
    e = link(bpy.data.objects.new('tag', None)); h = w * .507; m = imat(n, G + n + '.png', .75, bump=.1); q = quad(n, (0, 0, h / 2), w, h, m, rot=(R(90), 0, 0)); b = quad(n + 'b', (0, .045, h / 2), w, h, mat('paperw', (.85, .84, .80), .8), rot=(R(90 - 60 + 60), 0, 0))
    q.rotation_euler = (R(78), 0, 0); q.location = (0, .008, h / 2 * .978); b.rotation_euler = (R(102), 0, R(0)); b.location = (0, .025, h / 2 * .978)
    for o in (q, b): s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0006; o.parent = e
    e.location = c; e.rotation_euler = (0, 0, rz); return e


def tower(c, n=100, cols=(2, 2), rz=0): return stack(c, n, cols, rz=rz)


def heap(fr):
    """物理計算の札束の山。fr(k)＝計算のコマ"""
    P = np.load(H + '/heap.npz')['p']; ob = [bundle() for _ in range(1000)] + [mikan((0, 0, 0), .034, i) for i in range(8)]
    def at(f): f = min(max(f, 0), len(P) - 1.001); i = int(f); return P[i] + (P[i + 1] - P[i]) * (f - i) if abs(f - i) > 1e-4 else P[i]
    for o in ob: o.rotation_mode = 'QUATERNION'
    return ob, at


sn = a['shot']
if sn == 'drop':
    room(lamp=1.15); outside(); kotatsu(DR); dress(); key_light(1.7); yunomi((.30, -.33, TT)); ob, at = heap(None); f = lambda k: 5.5 + k * .5 if k < 60 else 35.5 + (k - 60) * 1.0
    for k in range(-1, N + 2):
        p = at(f(k))
        for o, q in zip(ob, p):
            v = q[3:] if o.rotation_quaternion.dot(Quaternion(q[3:])) >= 0 or k < 0 else -q[3:]; o.location = q[:3]; o.rotation_quaternion = v; o.keyframe_insert('location', frame=k); o.keyframe_insert('rotation_quaternion', frame=k)
    dolly((.52, -1.85, 1.02), (.0, 0, .66), (.30, -1.52, .86), (0, 0, .60), 28, 4, (0, -.25, .55))
elif sn in ('family', 'secret'):
    room(lamp=1.2); outside(); kotatsu(DR); dress(); key_light(); ob, at = heap(None); p = at(150)
    who = [(0, -.74), (-.92, 0), (.92, 0), (0, .74)] if sn == 'family' else [(0, -.74)]
    for o, q in zip(ob, p):
        o.location = q[:3]; o.rotation_quaternion = q[3:]
        if q[2] < .36 and any((q[0] - x) ** 2 + (q[1] - y) ** 2 < .30 ** 2 or (abs(q[0] - x * .75) < .24 and abs(q[1] - y * .75) < .24) for x, y in who): o.hide_render = True
        if q[2] < -.05: o.hide_render = True
    b = boss(); b.reach('L', (-.42, -.36, TT + .05), (-1, -.3, -.6)); b.hand('L', (.3, 1, 0), (0, 0, -1)); b.reach('R', (.42, -.36, TT + .05), (1, -.3, -.6)); b.hand('R', (-.3, 1, 0), (0, 0, -1))
    if sn == 'family':
        ps = [sis(), bro(), bro2()]
        for q in [b] + ps:
            q.key(0); q.rot('neck02', (1, 0, 0), 4); q.rot('spine02', (1, 0, 0), 3); q.key(N)
        dolly((.42, -2.30, 1.42), (0, 0, .58), (.26, -1.95, 1.30), (0, .05, .60), 30, 2.8, (0, -.2, .6))
    else:                                       # 長男ひとり。左右を見てから、山におおいかぶさって隠す
        def look(k, y, lean, r):
            b.sit(8 + lean); b.rot('neck02', (0, 0, 1), y * .35); b.rot('head', (0, 0, 1), y * .65)
            for q, x in (('L', -1), ('R', 1)): b.reach(q, (x * (.42 - .16 * r), -.36 + .30 * r, TT + .06 + .20 * r), (x, -.3, -.5)); b.hand(q, (-x * .5, 1, .1 * r), (0, 0, -1), 14)
            b.key(k)
        for k, y, l, r in ((0, 0, 0, 0), (12, 0, 0, 0), (22, 52, 0, 0), (38, 52, 0, 0), (52, -52, 0, 0), (68, -52, 0, 0), (80, 0, 4, .2), (98, 0, 22, 1), (N, 0, 24, 1)): look(k, y, l, r)
        dolly((.62, -2.35, 1.30), (0, 0, .62), (.46, -2.02, 1.18), (0, 0, .64), 32, 2.8, (0, -.5, .8))
elif sn == 'give':
    room(lamp=1.2); outside(); kotatsu(DR); dress(); key_light(.9); mikan((-.44, -.30, TT + .027), seed=2); mikan((-.38, -.33, TT + .027), seed=4)
    e, _ = tower((0, .12, TT)); e1, _ = tower((-.37, .16, TT), rz=.10); e2, _ = tower((.37, .16, TT), rz=-.10); b = boss((0, .78, .06), 0); T = card('tag_1oku', (0, -.12, TT), 0, .20)
    y = lambda k: .12 - .28 * ease((k - 16) / 62)
    for k in list(range(-1, N + 2, 2)):
        yy = y(k); b.sit(8 + 10 * ease((k - 16) / 62), head=(12, 0, 0)); g = ease((k - 92) / 20); 
        for q, x in (('L', 1), ('R', -1)): b.reach(q, (x * (.205 + .10 * g), yy + .15 + .22 * g, TT + .10 - .05 * g), (x * .5, .3, -.6)); b.hand(q, (0, -1, .1), (-x, 0, -.5 * g), 10)
        b.key(k); e.location = (0, yy, TT); e.keyframe_insert('location', frame=k); T.location = (0, yy - .115, TT); T.keyframe_insert('location', frame=k)
    dolly((.36, -1.40, 1.12), (.02, .0, .21), (.12, -1.30, 1.08), (0, -.06, .22), 50, 2.8, lambda k: (0, y(k) - .08, .5))
elif sn == 'law':
    room(lamp=.75); outside(); kotatsu(DR); dress(); key_light(.55); e = link(bpy.data.objects.new('book', None)); pw, ph = .165, .231
    for sx, n in ((-1, 'lawL'), (1, 'lawR')):
        v, f, uv = [], [], []; M = 24
        for i in range(M + 1):
            u = i / M; z = .020 + .010 * math.sin(math.pi * min(1, u * 1.25)) * (1 - u) * 1.6 - .012 * math.exp(-u / .05)
            for y in (-ph / 2, ph / 2): v.append((sx * u * pw, y, z))
        for i in range(M): q = [2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1]; q = q if sx > 0 else q[::-1]; f.append(q); uv += [((p // 2) / M if sx > 0 else 1 - (p // 2) / M, p % 2) for p in q]
        o = mesh(n, v, f, imat(n, G + n + '.png', .8, bump=.12), uv, True); o.parent = e
        t = box('pg', (sx * pw * .5, 0, .0085), (pw * .985, ph * .985, .015), edge(), .0008); t.parent = e; t = box('cv', (sx * pw * .51, 0, .0006), (pw * 1.04, ph * 1.04, .0022), fabric((.10, .05, .05)), .0005); t.parent = e
    e.location = (.02, .02, TT); e.rotation_euler = (0, 0, .10); k_ = quad('kuji', (0, 0, 0), .155, .0775, imat('kuji', G + 'kuji.png', .5, bump=.08, coat=.15)); q = k_.modifiers.new('s', 'SOLIDIFY'); q.thickness = .00035
    mv(k_, [(0, (-.075, -.155, TT + .0012), (0, 0, .28)), (N, (-.070, -.150, TT + .0012), (0, 0, .24))]); model('round_spectacles', (.17, -.13, TT + .001), 2.5); mikan((-.20, .10, TT + .027), seed=3); yunomi((.30, .16, TT)); bundle((-.24, -.06, TT + .005), .5); bundle((-.25, -.05, TT + .0155), .35)
    m = round((1.95 + .0) * 24); g = Vector((.098, .058, TT + .02)); tk = Vector((-.07, -.15, TT)); u = lambda k: ease((k - m + 14) / 26)
    c = camera((0, -.5, .8), (0, 0, TT), 41, 4.5)
    for k in range(-1, N + 2):
        w = u(k); t = tk.lerp(g, w); l = Vector((-.06 - .0006 * k, -.42, TT + .34)).lerp(Vector((.11 - .0003 * k, -.20, TT + .29)), w); aim(c, l, t); c.data.dof.focus_distance = (t - l).length; [c.keyframe_insert(z, frame=k) for z in ('location', 'rotation_euler')]; c.data.dof.keyframe_insert('focus_distance', frame=k)
elif sn == 'wall':
    room(lamp=1.1); outside(); kotatsu(DR); dress(); key_light(1.1); stack((0, .02, TT), 1000, (5, 4), .0013); b = boss((0, .80, .06), 0); b.sit(34, head=(34, 0, 0))
    for q, x in (('L', 1), ('R', -1)): b.reach(q, (x * .455, .06, TT + .30), (x, .3, .1)); b.hand(q, (-x * .05, -1, 0), (-x, 0, 0), 6)
    b.key(0); b.rot('spine02', (1, 0, 0), 3); b.key(N); mikan((.40, -.30, TT + .027), seed=1)
    dolly((-.62, -1.58, .52), (0, 0, .62), (-.38, -1.56, .54), (0, 0, .63), 31, 2.8, (-.1, -.15, .62))
elif sn == 'slide':
    room(lamp=1.2); outside(); kotatsu(DR); dress(); key_light(.8); e, _ = tower((0, -.02, TT)); r = bro2((0, .80, .06)); T = card('tag_1oku', (0, 0, TT), 0, .20); y = lambda k: -.30 + .36 * ease((k - 4) / 40)
    for k in range(-1, N + 2, 2):
        e.location = (0, y(k), TT); e.keyframe_insert('location', frame=k); T.location = (0, y(k) - .115, TT); T.keyframe_insert('location', frame=k); g = ease((k - 26) / 16); r.sit(8 + 8 * g, head=(16, 0, 0))
        for q, x in (('L', 1), ('R', -1)): r.reach(q, (x * (.36 - .155 * g), .26 - .02 * g, TT + .06 + .05 * g), (x * .6, .3, -.5)); r.hand(q, (0, -1, .1), (-x * g, 0, -1 + g), 10)
        r.key(k)
    def q(k): x = (k - 40); return 1 if x < 0 else (.25 if x in (0, 1, 4, 5) else (.55 if x < 10 else .42))
    lights(('lampL', 'lampU', 'fill'), q)
    dolly((.50, -1.36, 1.10), (0, .0, .26), (.32, -1.22, 1.04), (0, .04, .28), 50, 2.8, lambda k: (0, y(k) - .08, .5))
elif sn == 'stamp':
    room(lamp=.62); outside(); kotatsu(DR); key_light(.5); fm = quad('form', (0, 0, TT + .0008), .21, .294, imat('form', G + 'form.png', .8, bump=.1), rot=(0, 0, .06)); bundle((.17, .10, TT + .005), .3); bundle((.17, .10, TT + .0155), .42); mikan((-.17, .16, TT + .027), seed=1)
    m = bpy.data.materials.new('ink'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; x = n.new('ShaderNodeTexImage'); x.image = img(G + 'inei.png'); L.new(x.outputs[0], b.inputs[0]); L.new(x.outputs[1], b.inputs['Alpha']); b.inputs['Roughness'].default_value = .5
    X = (-.035, -.075); ik = quad('ink', (*X, TT + .0016), .062, .062, m, rot=(0, 0, .02)); W = wood('dark'); st = lathe('stamp', [(0, 0), (.029, 0), (.031, .002), (.031, .016), (.027, .020), (.013, .030), (.011, .048), (.016, .066), (.019, .080), (.015, .093), (0, .098)], W)
    HIT = 13; z = {-1: .16, 6: .155, HIT: .002, HIT + 6: .002, HIT + 16: .13, N: .17}
    p = Person('hand', cloth='male_casualsuit05', hair=None); p.sit(20); p.place((.27, .47, .16), R(-14))
    for k in range(-1, N + 2):
        ks = sorted(z); i = max(j for j, q in enumerate(ks) if q <= max(k, -1)) if k < N else len(ks) - 2; u = (k - ks[i]) / (ks[i + 1] - ks[i]); u = u ** 2.2 if ks[i] == 6 else ease(u); h = z[ks[i]] + (z[ks[i + 1]] - z[ks[i]]) * u; bx = .0 if k < HIT + 6 else .05 * ease((k - HIT - 6) / 14)
        st.location = (X[0] + bx, X[1] + bx * .8, TT + .0016 + h); st.keyframe_insert('location', frame=k)
        p.sit(20); p.reach('R', (X[0] + bx + .026, X[1] + bx * .8 + .040, TT + h + .128), (-.3, .5, 1)); p.hand('R', (-.22, -.86, -.45), (-.30, .35, -.88), 42); [p.rot(f'finger1-{j}.R', (0, 0, 1), -14) for j in (2, 3)]; p.key(k)
    per.append(lambda k: setattr(ik, 'hide_render', k < HIT))
    c = dolly((-.10, -.44, TT + .33), (-.01, -.02, TT + .02), (-.075, -.38, TT + .29), (-.015, -.035, TT + .02), 50, 3.5, (X[0], X[1], TT))
elif sn in ('split', 'remain', 'result'):
    room(lamp=1.2 if sn != 'result' else .62); outside(); kotatsu(DR); dress(); key_light(1.0 if sn != 'result' else .5); eL, _ = stack((-.165, 0, TT), 50, (2, 1)); eR, ob = stack((.165, 0, TT), 50, (2, 1)); tL = card('tag_tax', (-.165, -.12, TT), .04, .25); tR = card('tag_left', (.165, -.12, TT), -.04, .25)
    if sn == 'split':
        M = MARK[0]; sp = 34; t0 = card('tag_1oku', (0, -.135, TT), 0, .25)
        mv(eL, [(-1, (-.1635, 0, TT), None), (sp, (-.1635, 0, TT), None), (sp + 14, (-.215, 0, TT), None), (M + 4, (-.215, 0, TT), None), (M + 30, (-1.15, -.02, TT), None)]); mv(eR, [(-1, (.1635, 0, TT), None), (sp, (.1635, 0, TT), None), (sp + 14, (.215, 0, TT), None)])
        mv(t0, [(-1, (0, -.135, TT), (0, 0, 0)), (sp - 8, (0, -.135, TT), (0, 0, 0)), (sp, (0, -.135, TT + .002), (R(-84), 0, 0))]); per.append(lambda k: [setattr(o, 'hide_render', k >= sp) for o in t0.children])
        mv(tL, [(sp + 8, (-.215, -.12, TT + .002), (R(-84), 0, .04)), (sp + 18, (-.215, -.12, TT), (0, 0, .04)), (M + 4, (-.215, -.12, TT), (0, 0, .04)), (M + 30, (-1.15, -.14, TT), (0, 0, .04))]); per.append(lambda k: [setattr(o, 'hide_render', k < sp + 8) for o in tL.children]); [setattr(o, 'hide_render', True) for o in tR.children]
        dolly((.05, -1.60, .86), (0, 0, .36), (0, -1.46, .80), (0, 0, .36), 35, 3.2, (0, -.08, .47))
    elif sn == 'remain':
        eL.location.x = -5; tL.location.x = -5; eR.location = (.10, 0, TT); tR.location = (.10, -.12, TT + .002); mv(tR, [(0, (.10, -.12, TT + .002), (R(-84), 0, -.04)), (12, (.10, -.12, TT), (0, 0, -.04))]); r = bro2((.10, .80, .06), 0)
        for k in range(-1, N + 2, 3):
            g = ease((k - 20) / 34); r.sit(10 + 14 * g, head=(16 + 10 * g, 0, 0))
            for q, x in (('L', 1), ('R', -1)): r.reach(q, (.10 + x * (.34 - .135 * g), .20 - .06 * g, TT + .06 + .06 * g), (x * .6, .3, -.5)); r.hand(q, (0, -1, .05), (-x * g, 0, -1 + g), 10)
            r.key(k)
        dolly((-.30, -1.18, 1.04), (.05, 0, .27), (-.10, -1.06, .98), (.09, 0, .29), 46, 2.8, (.10, -.09, .48))
    else:
        eL.location.x = -5; tL.location.x = -5; eR.location = (.15, .02, TT); tR.location = (.15, -.10, TT); mikan((-.30, -.05, TT + .027), seed=1); mikan((-.24, .02, TT + .027), seed=6); yunomi((-.38, .10, TT)); r = bro2((0, .80, .06), 0); s_ = sis()
        for k, l, h in ((0, 8, 14), (60, 10, 16), (96, 26, 40), (N, 28, 42)):
            r.sit(l, head=(h, 0, 0)); [(r.reach(q, (x * .30, .30, TT + .03), (x * .6, .3, -.5)), r.hand(q, (-x * .3, -1, 0), (0, 0, -1), 8)) for q, x in (('L', 1), ('R', -1))]; r.key(k)
        dolly((.34, -1.50, 1.18), (.02, .0, .27), (.22, -1.26, 1.08), (.05, .0, .30), 42, 2.8, (.12, -.05, .48))
elif sn == 'three':
    room(lamp=.62); outside(); kotatsu(DR); dress(); key_light(.7); [setattr(o, 'visible_camera', False) for o in bpy.data.objects if o.name.startswith(('lp', 'cord'))]; b = boss(); ps = [sis(), bro(), bro2()]; place = [((-.37, .02), R(90)), ((.37, .02), R(-90)), ((0, .24), 0)]
    for i, ((x, y), rz) in enumerate(place):
        ax = Vector((math.cos(rz), math.sin(rz), 0)); A_, _ = stack((0, 0, 0), 50, (2, 1), rz=rz); B_, _ = stack((0, 0, 0), 50, (2, 1), rz=rz); sg = (-1, 1, -1)[i]; half = .0785 * 0 + .045
        # 50束ずつ背中合わせに置き、内側の半分が真ん中へ集まる
        inn = Vector((-x, -y, 0)).normalized(); mv(A_, [(0, Vector((x, y, TT)) - inn * .040, None)]); g = Vector(((-.165, 0, .165)[(0, 2, 1)[i]] * 1.0, -.16 + (0 if i < 2 else .0), TT)); s0 = Vector((x, y, TT)) + inn * .040; m = 14 + i * 5
        B_.rotation_mode = 'XYZ'; mv(B_, [(-1, s0, (0, 0, rz)), (m, s0, (0, 0, rz)), (m + 22, (0, -.10 - .082 * (1 - i), TT), (0, 0, 0))])
    T = quad('t15', (0, -.10, TT + .264), .30, .152, imat('tag_15', G + 'tag_15.png', .75, bump=.1)); T.modifiers.new('s', 'SOLIDIFY').thickness = .0008; mv(T, [(40, (0, -.16, TT + .75), (.5, .1, .5)), (54, (0, -.10, TT + .268), (0, 0, .03))]); per.append(lambda k: setattr(T, 'hide_render', k < 40))
    for q in ps + [b]: q.key(0); q.rot('neck02', (1, 0, 0), 8); q.key(50)
    dolly((0, -.34, 2.33), (0, 0, .5), (0, -.26, 2.22), (0, -.01, .5), 30, 4, (0, -.05, .62), hand=.0015)
elif sn == 'free':
    room(lamp=.68); outside(); kotatsu(DR); dress(); key_light(.55); bundle((-.02, .02, TT + .0052), .14); nt = imat('note', G + 'note.png', .72, bump=.22)
    for i in range(10):
        v, f, uv = [], [], []; am = random.uniform(.002, .006)
        for u in range(13):
            for w in (0, 1): x = u / 12; v.append(((x - .5) * .16, (w - .5) * .076, am * math.sin(math.pi * x) + .0003 * i))
        for u in range(12): q = [2 * u, 2 * u + 2, 2 * u + 3, 2 * u + 1]; f.append(q); uv += [((p // 2) / 12, p % 2) for p in q]
        o = mesh('nt', v, f, nt, uv, True); an = -.5 + i * .075; pv = Vector((.045, -.20, 0)); d = Vector((-math.sin(an), math.cos(an), 0)); o.location = (pv.x + d.x * .085, pv.y + d.y * .085, TT + .001 + i * .0004); o.rotation_euler = (0, 0, an + math.pi / 2)
    T = card('tag_110', (-.03, .13, TT), .05, .20); mv(T, [(-1, (-.03, .13, TT + .002), (R(-84), 0, .05)), (8, (-.03, .13, TT + .002), (R(-84), 0, .05)), (20, (-.03, .13, TT), (0, 0, .05))]); mikan((-.16, .06, TT + .027), seed=2); mikan((.19, .10, TT + .027), seed=5); yunomi((.27, .22, TT)); stack((.02, .30, TT), 60, (2, 1))
    dolly((.10, -.66, TT + .38), (.01, -.02, TT + .03), (.04, -.58, TT + .33), (.0, -.005, TT + .035), 39, 4, (-.01, .0, TT + .02))
elif sn == 'years':
    room(lamp=.55); kotatsu(DR); dress(); key_light(.45); sun = area('sun', (0, 3.2, 1.6), (0, 1.8, .8), 3.6, 1, (1, 1, 1), 2.3); sp = bpy.data.lights.new('sp', 'SUN'); sp.angle = R(1.2); so = link(bpy.data.objects.new('sp', sp)); e, A_ = stack((-.27, .03, TT), 91, (2, 1)); T = [card('y%02d' % k, (0, -.14, TT), 0, .25) for k in range(92)]
    st = 8; en = N - 10; n = [0, 0]
    base_ = [Vector((.27 + (i % 2 - .5) * .1635 + random.gauss(0, .0016), .03 + random.gauss(0, .0016), TT + .0052 + (i // 2) * .01035)) for i in range(91)]
    for i, o in enumerate(reversed(A_)):
        o.parent = None; w0 = Vector((-.27, .03, TT)) + o.location; k0 = st + (en - st) * i / 91; r0 = o.rotation_euler.z; pk = (w0 + base_[i]) / 2; pk.z = max(w0.z, base_[i].z) + .10; D_ = 7
        for u in range(D_ + 1): t = u / D_; q = w0 * (1 - t) ** 2 + pk * 2 * t * (1 - t) + base_[i] * t * t; o.location = q; o.rotation_euler = (0, .5 * math.sin(math.pi * t), r0); o.keyframe_insert('location', frame=k0 + u); o.keyframe_insert('rotation_euler', frame=k0 + u)
    def sky(k):
        d = (k % 24) / 24; h = math.sin(d * 2 * math.pi); day = ease(h * 1.6 + .5); sun.data.energy = 8 + 40 * day; sun.data.color = mix((.40, .58, 1), (1, .95, .86), day); sp.energy = 3.2 * max(0, h); sp.color = mix((1, .62, .34), (1, .95, .88), max(0, h)); so.rotation_euler = (R(-58 + 10 * h), 0, R(-55 + 220 * d) * .5)
        y = max(0, min(91, round((k - st) / (en - st) * 91 + .0))); [[setattr(c, 'hide_render', i != y) for c in t.children] for i, t in enumerate(T)]
    per.append(sky); dolly((.10, -1.55, .92), (0, .0, .46), (.0, -1.44, .84), (0, .0, .45), 33, 3.5, (0, -.08, .48))
elif sn == 'garden':
    room(lamp=.35); area('back', (.15, -1.5, .95), (0, 2, .80), .09, 210, (1, .72, .44)); W = wood('dark'); ps = [sis((-.62, .72, .06), R(62)), bro((.66, .70, .06), R(-60)), bro2((.03, 1.02, .06))]
    for i, q in enumerate(ps):
        for k in range(0, N + 1, 6):
            u = math.sin(k * .16 + i * 2.1); q.sit(4, head=(0, 0, 10 * math.sin(k * .11 + i)))
            for h, x in (('L', 1), ('R', -1)):
                rz = q.arm.rotation_euler.z; fw = Vector((math.sin(rz), -math.cos(rz), 0)); sd = Vector((math.cos(rz), math.sin(rz), 0)); up = .42 * max(0, u * (1 if h == 'L' else -.6)); q.reach(h, q.arm.location + fw * .34 + sd * x * (.24 + .12 * up) + Vector((0, 0, .62 + q.arm.location.z + up + .1)), tuple(sd * x + Vector((0, 0, -.6))))
            q.key(k)
    kotatsu(DR); stack((0, 0, TT), 300, (4, 3)); snow = mat('snow', (.86, .87, .90), .8, noise=.05, nscale=5, bump=1.0)
    for o in list(bpy.data.objects):                 # 障子の外側：柱・縁側・軒・壁
        if o.name.startswith('p') and 'washi' in [m.name[:5] for m in getattr(o.data, 'materials', []) if m]: pass
    box('en', (0, 2.42, -.03), (5.2, 1.0, .05), W, .004); box('en2', (0, 2.92, -.16), (5.2, .04, .24), W, .003); quad('wl', (0, 1.93, 2.32), 5.4, .95, pbr('sotokabe', 'white_plaster_02', (2, 2), tint=(.80, .74, .62)), rot=(R(-90), 0, 0), uvm=True)
    for x in (-1.86, 1.86, -2.6, 2.6): box('pl', (x, 1.98, 1.2), (.12, .12, 2.5), W, .004)
    for x in (-2.25, 2.25): quad('ws', (x, 1.94, 1.0), .75, 2.1, pbr('sotokabe', 'white_plaster_02', (2, 2)), rot=(R(-90), 0, 0), uvm=True)
    box('noki', (0, 2.75, 2.42), (5.6, 1.7, .05), W, .004); [box('taruki', (x * .42, 2.75, 2.36), (.045, 1.7, .07), W, .002) for x in range(-6, 7)]
    G_ = 90; v = [((i / G_ - .5) * 9, 2.75 + j / G_ * 6, -.42 + .10 * math.sin(i * .11) * math.cos(j * .09) + .05 * math.sin(i * .31 + j * .2) + (.22 * math.exp(-((j - 4) / 5) ** 2))) for j in range(G_ + 1) for i in range(G_ + 1)]; mesh('ground', v, [(j * (G_ + 1) + i, j * (G_ + 1) + i + 1, (j + 1) * (G_ + 1) + i + 1, (j + 1) * (G_ + 1) + i) for j in range(G_) for i in range(G_)], snow, smooth=True)
    for x, y, r in ((-1.25, 3.55, .34), (1.45, 3.75, .42), (1.05, 3.45, .22)): o = lathe('ishi', [(0, r * .75), (r * .5, r * .68), (r * .9, r * .35), (r, 0), (r * .95, -r * .4)], snow, (x, y, -.36))
    fl = mesh('fl', *(lambda b: (b[0], b[1]))(([(0, 0, .0032), (.0032, 0, 0), (0, .0032, 0), (-.0032, 0, 0), (0, -.0032, 0), (0, 0, -.0032)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)])), mat('flake', (.92, .95, 1), .6, emit=.25)); fl.location = (0, 0, -9)
    for i in range(1600):
        o = bpy.data.objects.new('fl', fl.data); link(o); x, y, z = random.uniform(-2, 2), random.uniform(3.0, 6.6), random.uniform(-.4, 3.6); vz = random.uniform(.018, .030); s = random.uniform(.6, 1.5); o.scale = (s,) * 3; ph = random.random() * 6
        for k in range(-1, N + 3, 6): o.location = (x + .08 * math.sin(k * .05 + ph) - k * .0025, y, z + 2.0 - vz * k); o.keyframe_insert('location', frame=k)
    area('moon', (-3, 6, 5), (0, 2.4, .5), 4, 60, (.62, .74, 1)); w = S.world; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .022, .05, 1); S.view_settings.exposure = .2
    dolly((.40, 6.6, .95), (.05, 2, .74), (.18, 6.0, .92), (.05, 2, .76), 52, 5, (0, 2, 1))
for ac in bpy.data.actions: pass
os.makedirs(a['out'], exist_ok=True)
for k in range(a['from'], F1, a['step']):
    S.frame_set(k); [p(k) for p in per]; S.render.filepath = f"{a['out']}/{SH['a'] + k:05d}.jpg"; bpy.ops.render.render(write_still=True)

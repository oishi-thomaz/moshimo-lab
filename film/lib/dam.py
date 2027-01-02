"""黒部ダムふうのアーチダムと谷・放流の水煙。人は原点の河原に立って +Y（ダム）を向く。ダムの壁は y≒150・高さ186m"""
from carwash import *
import numpy as np
DY, DH = 150., 186.                              # ダムまでの距離・高さ
OUT_ = ((-26, 106), (26, 106))                   # 放流口（x, z）
def face(x, z): u = z / DH; return DY - x * x / 330 - 14 * math.sin(u * 2.2) + 16 * u      # 壁の表面の y（両端が手前に来るアーチ）
def nv(x, y, s=3): return sum(math.sin(x * f + p * s) * math.sin(y * f * .9 + p * 1.7) * k for f, p, k in ((.021, 1, 9), (.047, 2.3, 5), (.11, 4.1, 2.4), (.26, 5.2, 1.0), (.61, .7, .45)))
def land(x, y):
    """谷の形。真ん中は河原"""
    ch = -1.5 * math.exp(-((x - 12 - 3 * math.sin(y * .035) - .6 * math.sin(y * .21)) / 3.6) ** 4)
    w = 20 + 5 * math.sin(y * .03); d = max(0, abs(x - 4 * math.sin(y * .02)) - w); return d * (.55 + .55 * min(1, d / 60)) + nv(x, y) * min(1, d / 22) + (.10 * math.sin(x * 1.3) * math.sin(y * 1.1) if d <= 0 else 0) * min(1, math.hypot(x, y) / 6) + ch


def sunny(st=1.0, rot=2.2, sun=3.2, sky='kloofendal_48d_partly_cloudy_puresky'):
    hdri(sky, st, rot); l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.color = (1, .95, .86); l.angle = .02; o = link(bpy.data.objects.new('sun', l)); o.rotation_euler = (R(48), 0, R(-32)); return o


def wall(gateopen=True):
    """壁。写真素材の細かさ＋描いた打ち継ぎの線"""
    m = imat('dface', A + 'gen/d_face.png', .88)
    if 'x' not in m:
        m['x'] = 1; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; t = n.new('ShaderNodeTexImage'); t.image = img(A + 'tex/concrete_wall_008_diff.jpg'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (30, 16, 1); tc = n.new('ShaderNodeTexCoord'); L.new(tc.outputs['UV'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); src = b.inputs['Base Color'].links[0].from_socket; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'OVERLAY'; x.inputs[0].default_value = .55; L.new(src, x.inputs[6]); L.new(t.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
    K, J = 120, 50; v, uv, f = [], [], []
    for j in range(J + 1):
        for i in range(K + 1): x = -215 + 430 * i / K; z = -6 + (DH + 6) * j / J; v.append((x, face(x, z), z)); uv.append((i / K, j / J))
    for j in range(J):
        for i in range(K): a = j * (K + 1) + i; f.append((a, a + 1, a + K + 2, a + K + 1))
    mesh('dam', v, f, m, [uv[q] for p in f for q in p], smooth=True); cw = mat('dcw', (.60, .58, .54), .8, noise=.15, nscale=.4); dk = mat('ddk', (.03, .035, .04), .8); vv, ff = [], []
    for i in range(K + 1):                       # 天端の道・手すり
        x = -215 + 430 * i / K; y = face(x, DH); vv += [(x, y - 3.2, DH - 2.0), (x, y - 3.2, DH + 1.3), (x, y - 2.7, DH + 1.3), (x, y - 2.7, DH), (x, y + 7, DH), (x, y, DH - 5)]
    for i in range(K):
        for a in range(5): ff.append((i * 6 + a, i * 6 + 6 + a, i * 6 + 7 + a, i * 6 + a + 1))
        ff.append((i * 6 + 5, i * 6 + 11, i * 6 + 6, i * 6))
    mesh('crest', vv, ff, cw)
    for i in range(-4, 5): x = i * 9.5; y = face(x, DH - 9); box('spw', (x, y - .3, DH - 8), (6.5, 1.4, 5.5), dk, .1); box('spp', (x + 4.75, y - 2.2, DH - 7), (1.6, 5, 11), cw, .2)
    for x in (-95, 95): y = face(x, DH); box('twr', (x, y + 2, DH + 5), (9, 8, 12), cw, .2); box('twr2', (x, y + 2, DH + 11.6), (11, 10, 1.2), cw, .1)
    for z in (52, 84, 140):                      # 点検の通路
        q, w_ = [], []
        for i in range(61): x = -110 + 220 * i / 60; y = face(x, z); q += [(x, y + .3, z), (x, y - 1.6, z), (x, y - 1.6, z + 1.1), (x, y - 1.5, z + 1.1), (x, y - 1.5, z - .4), (x, y + .3, z - .4)]
        for i in range(60): w_ += [(i * 6 + a, i * 6 + 6 + a, i * 6 + 6 + (a + 1) % 6, i * 6 + (a + 1) % 6) for a in range(6)]
        mesh('walk', q, w_, cw)
    st = mat('dst', (.17, .24, .30), .45, .6, noise=.2, nscale=2)
    for x, z in OUT_:                             # 放流口
        y = face(x, z); box('ob', (x, y - .5, z), (11, 7, 11), cw, .3); q = lathe('op', [(0, -1.5), (1.35, -1.5), (1.45, .2), (1.45, 2.4), (1.75, 2.5), (1.75, 3.1), (2.2, 3.1), (2.2, 0)], st, (x, y - 4, z), 40); q.rotation_euler = (R(90), 0, 0); k_ = lathe('oh', [(0, 2.95), (1.5, 2.95)], dk, (x, y - 4, z), 32); k_.rotation_euler = (R(90), 0, 0); box('ov', (x, y - 2.5, z + 6.5), (4, 3, 3), st, .2)


def conifer(s=0):
    """遠くの針葉樹（とがった段々）"""
    r = random.Random(s); v, f = [], []; K = 13
    for j in range(9):
        t = j / 9; z0 = .06 + t * .84; rr = .20 * (1 - t) ** .85 + .015; b = len(v); v.append((0, 0, z0 + .20))
        for i in range(K * 2): a = math.pi * i / K + j; q = rr * (1 if i % 2 else .55) * r.uniform(.8, 1.2); v.append((q * math.cos(a), q * math.sin(a), z0 - q * .35))
        f += [(b, b + 1 + i, b + 1 + (i + 1) % (K * 2)) for i in range(K * 2)]
    return mesh('con', v, f, mat('con%d' % s, ((.022, .055, .018), (.035, .070, .020), (.055, .075, .018))[s % 3], .9, noise=.4, nscale=3))


def valley(trees=2600, river=True, near=True):
    m = pbr('val', 'aerial_rocks_02', (26, 26), val=.85, sat=.9, coords='box', nor=1.5)
    if 'x' not in m:                             # 急でないところは草
        m['x'] = 1; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], s.inputs[0]); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = .07; t.inputs['Detail'].default_value = 8; tc = n.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], t.inputs[0]); a_ = n.new('ShaderNodeMath'); L.new(s.outputs[2], a_.inputs[0]); L.new(t.outputs[0], a_.inputs[1]); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 1.10; mr.inputs[2].default_value = 1.30; L.new(a_.outputs[0], mr.inputs[0]); p_ = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], p_.inputs[0]); h = n.new('ShaderNodeMapRange'); h.inputs[1].default_value = 2; h.inputs[2].default_value = 8; L.new(p_.outputs[2], h.inputs[0]); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(mr.outputs[0], mu.inputs[0]); L.new(h.outputs[0], mu.inputs[1]); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(mu.outputs[0], x.inputs[0]); L.new(b.inputs['Base Color'].links[0].from_socket, x.inputs[6]); x.inputs[7].default_value = (.045, .075, .022, 1); L.new(x.outputs[2], b.inputs['Base Color'])
    X_ = np.concatenate([np.linspace(-260, -40, 56), np.linspace(-38, 38, 77), np.linspace(40, 260, 56)]); Y_ = np.concatenate([np.linspace(-150, -24, 42), np.linspace(-22, 22, 45), np.linspace(25, 185, 54)]); v = [(x, y, land(x, y)) for y in Y_ for x in X_]; w = len(X_); mesh('land', v, [(j * w + i, j * w + i + 1, j * w + w + i + 1, j * w + w + i) for j in range(len(Y_) - 1) for i in range(w - 1)], m, smooth=True); r = random.Random(2)
    if near:
        g = pbr('bed', 'dry_riverbed_rock', (3.2, 3.2), val=1.0, sat=.32, coords='box', nor=1.6); K = 90; v = [(x, y, land(x, y) + .03) for y in np.linspace(-16, 30, K) for x in np.linspace(-20, 20, K)]; mesh('bedm', v, [(j * K + i, j * K + i + 1, j * K + K + i + 1, j * K + K + i) for j in range(K - 1) for i in range(K - 1)], g, smooth=True)
        B = [model(k) for k in ('boulder_01', 'rock_07')]; O = []
        for e in B: O.append([bpy.data.objects[q] for q in e['obs']]); e.location = (0, 0, -60)
        bpy.context.view_layer.update()
        for i in range(190):
            k = r.randrange(2); x, y = r.uniform(-19, 19), r.uniform(-15, 70) if i > 60 else r.uniform(-9, 14); 
            if math.hypot(x, y) < 1.5 or (abs(x) < 1.6 and y < 3): continue
            d = max(max(q.dimensions) for q in O[k]); s = r.uniform(.25, .9) * (1 if math.hypot(x, y) < 9 else r.uniform(1, 2.6)) / max(.01, d)
            e = empty('bl', (x, y, land(x, y) + .02)); e.rotation_euler = (r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(0, 6.28)); e.scale = (s,) * 3
            for q in O[k]: c = link(bpy.data.objects.new('blk', q.data)); c.parent = e; c.scale = q.scale
        for o in sum(O, []):
            o.hide_render = True
            for sl in o.material_slots:          # 茶色い岩を川の石の灰色に
                n = sl.material.node_tree.nodes; L = sl.material.node_tree.links; b = n.get('Principled BSDF') or next((q for q in n if q.type == 'BSDF_PRINCIPLED'), None)
                if b and b.inputs['Base Color'].links and 'hs' not in sl.material: sl.material['hs'] = 1; h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .30; h.inputs['Value'].default_value = 1.25; L.new(b.inputs['Base Color'].links[0].from_socket, h.inputs['Color']); L.new(h.outputs[0], b.inputs['Base Color'])
    if river:                                    # 河原の横を流れる川
        wm = mat('riv', (.030, .085, .085), .07, coat=.6, bump=1, nscale=1.1, noise=.5); wm.node_tree.nodes['Bump'].inputs['Distance'].default_value = .25; wm.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .0; quad('rv', (12, 30, -.55), 22, 260, wm)
    T = [conifer(i) for i in range(3)]; [setattr(t, 'location', (0, 0, -90)) for t in T]
    for _ in range(trees):
        x = r.choice((-1, 1)) * r.uniform(30, 235); y = r.uniform(-120, 165); z = land(x, y)
        if y > face(x, min(DH, max(0, z))) - 6 or nv(x * 1.3 + 50, y * 1.2) < -4: continue
        o = link(bpy.data.objects.new('tr', r.choice(T).data)); h = r.uniform(7, 16); o.location = (x, y, z - .5); o.scale = (h * r.uniform(.9, 1.3),) * 2 + (h,); o.rotation_euler = (0, 0, r.uniform(0, 6.28))


def puffm(q, emit=1.0, al=1.0, col=(1, 1, 1)):
    """水煙の板の材質。光らせておくので影もざらつきも出ない"""
    k = f'pf{q}{emit:.2f}{al:.2f}{col}'
    if k in bpy.data.materials: return bpy.data.materials[k]
    m = bpy.data.materials.new(k); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeTexImage'); t.image = img(A + f'gen/d_puff{q}.png'); e = n.new('ShaderNodeEmission'); tr = n.new('ShaderNodeBsdfTransparent'); x = n.new('ShaderNodeMixShader'); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; oi = n.new('ShaderNodeObjectInfo'); sc = n.new('ShaderNodeSeparateColor'); L.new(oi.outputs['Color'], sc.inputs[0]); mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = al; L.new(sc.outputs[0], mm.inputs[0]); L.new(t.outputs[1], mu.inputs[0]); L.new(mm.outputs[0], mu.inputs[1]); tn = n.new('ShaderNodeMix'); tn.data_type = 'RGBA'; tn.blend_type = 'MULTIPLY'; tn.inputs[0].default_value = 1; tn.inputs[7].default_value = (*col, 1); L.new(t.outputs[0], tn.inputs[6]); L.new(tn.outputs[2], e.inputs[0]); e.inputs[1].default_value = emit; L.new(mu.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m


def puffs(n, fn, life, seed=1, emit=1.0, al=1.0, t0=-400, col=(1, 1, 1), streak=None):
    """fn(u, i, rnd値の列)→(位置, 大きさ, 濃さ)。u は 0..1 の一生。毎コマ呼ぶ関数を返す（板はいつもカメラを向く）"""
    r = random.Random(seed); ms = [puffm(q, emit, al, col) for q in ((5, 6, 7) if streak else range(5))]; me = []; O = []
    for m in ms: o = quad('pf', (0, 0, -99), 1, 1, m); me.append(o.data); bpy.data.objects.remove(o)
    for i in range(n): o = link(bpy.data.objects.new('pf', me[i % len(me)])); o.visible_shadow = False; o.visible_diffuse = False; O.append((o, r.random() * life, [r.uniform(-1, 1) for _ in range(8)], r.uniform(0, 6.28)))
    S_ = bpy.context.scene; S_.cycles.transparent_max_bounces = 64
    def go_(k):
        cq = S_.camera.matrix_world.to_quaternion(); cl = S_.camera.matrix_world.translation
        for o, ph, rr, a0 in O:
            t = k + ph; c = math.floor(t / life); u = t / life - c; b = k - u * life
            if b < t0: o.hide_render = True; continue
            p, s, d = fn(u, c, rr); p = Vector(p); dist = (p - cl).length; d *= max(0, min(1, (dist - s * .25) / (s * .4 + .01))); o.hide_render = d < .01
            if o.hide_render: continue
            if streak:                          # 飛ぶ向きにそろえて引き伸ばす
                w = cq.inverted() @ (Vector(fn(min(1, u + .02), c, rr)[0]) - Vector(fn(max(0, u - .02), c, rr)[0])); o.location = p; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = cq @ Quaternion((0, 0, 1), math.atan2(-w.x, w.y)); f_ = streak * min(1, .35 + w.xy.length / (w.length + 1e-6)); o.scale = (s * .62, s * f_, s); o.color = (d, 0, 0, 1); continue
            o.location = p; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = cq @ Quaternion((0, 0, 1), a0 * .25 - .7 + rr[6] * .5 * u); o.scale = (s,) * 3; o.color = (d, 0, 0, 1)
    return go_


def jet(src, v, life=110, g=9.8, spread=.05, s0=3.0, s1=26, n=420, seed=1, t0=-400, drag=.10, dens=.95, al=1.0, fade=.72, floor=0, wob=1, emit=1.45, mix=.5):
    """放流1本。src から速さ v（m/秒）で飛び出し、重力で落ちながら霧になって広がる"""
    src = Vector(src); v = Vector(v); sp = v.length
    def fn(u, c, r):
        t = u * life / 24; e = (1 - math.exp(-drag * t)) / drag; w = v + Vector((r[0], r[1] * .5, r[2])) * sp * spread * 2; p = src + w * e + Vector((0, 0, -.5 * g * t * t * (1 - .25 * u))) + Vector((r[3], r[4], r[5])) * s1 * .22 * u * wob; p.z = max(floor + s1 * .10 * u, p.z); return p, s0 + (s1 - s0) * u ** .85, dens * min(1, u * 14 + .25) * (1 if u < fade else (1 - u) / (1 - fade))
    def fs(u, c, r): p, s, d = fn(u, c, r); return p, s * .85, min(1, d * 1.15) * (1 - .55 * u)
    a_, b_ = puffs(int(n * (1 - mix)), fn, life, seed, emit, al, t0), puffs(int(n * mix), fs, life, seed + 50, emit * 1.18, al, t0, streak=2.1); return lambda k: (a_(k), b_(k))


def mist(n=70, box_=((-14, 14), (-6, 30), (0, 9)), v=(0, -.10, 0), s=(5, 11), d=.28, seed=9, life=150, emit=1.3):
    """まわりに漂う霧。v＝1コマの流れ"""
    def fn(u, c, r): return tuple(a + (b - a) * (q * .5 + .5) + w * (u - .5) * life for (a, b), q, w in zip(box_, (r[0], r[1], r[2]), v)), s[0] + (s[1] - s[0]) * (r[3] * .5 + .5), d * math.sin(math.pi * u)
    return puffs(n, fn, life, seed, emit)


def umbrella(name='umb', col=(.72, .05, .05)):
    """傘。柄の下が原点。曲げは warp(x)：0＝ふつう・1＝おちょこ。布は cloth に分けてある"""
    e = empty(name); K, J = 8, 9; RR, HH = .56, .26; st = steel('um', .10, .3); v0, v1, f = [], [], []
    for i in range(K * 6):
        a = 2 * math.pi * i / (K * 6); rb = abs(math.cos(a * K / 2)); 
        for j in range(J + 1): t = j / J; rr = RR * t * (1 - .10 * (1 - rb) * t); v0.append((rr * math.cos(a), rr * math.sin(a), .90 - HH * t * t * (1 + .10 * (1 - rb)))); v1.append((rr * .62 * math.cos(a), rr * .62 * math.sin(a), .88 + .46 * t ** 1.4 + .05 * (1 - rb) * t))
    N_ = K * 6; f = [(i * (J + 1) + j, ((i + 1) % N_) * (J + 1) + j, ((i + 1) % N_) * (J + 1) + j + 1, i * (J + 1) + j + 1) for i in range(N_) for j in range(J)]; c = mesh('uc', v0, f, mat('umc', col, .45, sheen=.2, coat=.35), smooth=True); c.parent = e; c.shape_key_add(name='a'); kb = c.shape_key_add(name='b')
    for i, p in enumerate(v1): kb.data[i].co = p
    c.modifiers.new('s', 'SOLIDIFY').thickness = .0015; RB = []
    for i in range(K):
        a = 2 * math.pi * i / K; w0 = [(RR * t * math.cos(a), RR * t * math.sin(a), .892 - HH * t * t) for t in (0, .25, .5, .75, 1)]; w1 = [(RR * .62 * t * math.cos(a), RR * .62 * t * math.sin(a), .872 + .46 * t ** 1.4) for t in (0, .25, .5, .75, 1)]; cu = bpy.data.curves.new('rb', 'CURVE'); cu.dimensions = '3D'; s = cu.splines.new('POLY'); s.points.add(4); [setattr(s.points[j], 'co', (*w0[j], 1)) for j in range(5)]; cu.bevel_depth = .0035; cu.materials.append(st); o = link(bpy.data.objects.new('rb', cu)); o.parent = e; RB.append((cu, w0, w1))
    for z0, z1, r_, m in ((.0, .98, .006, st), (-.10, .04, .014, mat('blackpl', (.02, .02, .022), .4))): q = lathe('us', [(0, z0), (r_, z0), (r_, z1), (0, z1)], m, (0, 0, 0), 12); q.parent = e
    def warp(x, j=0):
        kb.value = x
        for i, (cu, w0, w1) in enumerate(RB):
            for q in range(5): p = Vector(w0[q]).lerp(Vector(w1[q]), x) + Vector((math.sin(i * 7 + j), math.cos(i * 5 + j), math.sin(i * 3 + j * 1.3))) * .05 * (q / 4) ** 2 * (1 if j else 0); cu.splines[0].points[q].co = (*p, 1)
    e['cloth'] = c.name; warp(0); return e, c, warp


def kei(col=(.75, .76, .78), name='kei'):
    """軽自動車（長さ3.4m）。前が -Y"""
    e = empty(name); pr = [(-1.70, .32), (-1.70, .72), (-1.62, .88), (-1.02, 1.00), (-.55, 1.56), (-.35, 1.66), (1.35, 1.66), (1.58, 1.52), (1.68, .95), (1.70, .32)]; W = .72; v = []; n = len(pr)
    for s in (-1, 1): v += [(s * (W - (.10 if z > 1.1 else 0)), y, z) for y, z in pr]
    f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; b = mesh('kb', v, f, mat('kp%.2f%.2f' % col[:2], col, .28, coat=1)); q = b.modifiers.new('b', 'BEVEL'); q.width = .07; q.segments = 4; [setattr(p, 'use_smooth', True) for p in b.data.polygons]; b.modifiers.new('w', 'WEIGHTED_NORMAL'); gl = mat('kgl', (.02, .03, .035), .05, coat=1); dk = mat('blackpl', (.02, .02, .022), .4); P = [b]
    for s in (-1, 1):
        for y0, y1 in ((-.62, .22), (.30, 1.30)): x = s * (W - .035); z0, z1 = 1.04, 1.52; P.append(mesh('kw', [(x + s * .045, y0 - (.0 if y0 > 0 else .18), z0), (x + s * .045, y1, z0), (x - s * .045, y1, z1), (x - s * .045, y0 + (.0 if y0 > 0 else .16), z1)], [(0, 1, 2, 3)], gl)); P[-1].modifiers.new('s', 'SOLIDIFY').thickness = .03
        for y in (-1.08, 1.10): w_ = lathe('kt', [(0, .09), (.17, .09), (.18, .10), (.26, .10), (.28, .07), (.28, -.07), (0, -.07)], dk, (s * .66, y, .28), 28); w_.rotation_euler = (0, R(90 * s), 0); h_ = lathe('kh', [(0, .105), (.16, .10), (.17, .09)], steel('gz', .45, .45), (s * .66, y, .28), 20); h_.rotation_euler = (0, R(90 * s), 0); P += [w_, h_]
        P += [box('kl', (s * .50, -1.70, .74), (.30, .06, .17), mat('khl', (.9, .95, 1), .15, coat=1, emit=.6), .03, 3), box('kr', (s * .62, 1.68, .95), (.14, .06, .36), mat('krl', (.6, .02, .02), .2, coat=1), .02, 3)]
    P.append(mesh('kf', [(-.60, -1.00, 1.05), (.60, -1.00, 1.05), (.54, -.60, 1.52), (-.54, -.60, 1.52)], [(0, 1, 2, 3)], gl)); P[-1].location = (0, -.035, .015); P.append(box('kg', (0, -1.70, .46), (1.0, .05, .16), dk, .02)); P.append(box('kn', (0, -1.735, .60), (.33, .01, .165), mat('knp', (.95, .80, .10), .5), .004)); par(e, *P); return e


def hornpost(c=(0, 0, 0)):
    """放流のサイレン（ラッパ2つと赤い回転灯）"""
    e = empty('hp', c); st = mat('hst', (.50, .53, .55), .5, .5, noise=.15); gy = mat('hgy', (.62, .64, .62), .45, coat=.3); q = [lathe('pl', [(0, 0), (.07, 0), (.07, 4.2), (0, 4.2)], st, (0, 0, 0), 20)]
    for s in (-1, 1): h = lathe('hn', [(0, -.32), (.09, -.32), (.10, -.10), (.05, -.06), (.06, .08), (.12, .24), (.24, .36), (.30, .40), (.31, .41), (.23, .37), (.11, .25), (.03, .10), (0, .08)], gy, (s * .36, -.10, 3.85), 40); h.rotation_euler = (R(90), 0, R(s * 24)); q += [h, box('hb', (s * .2, 0, 3.85), (.4, .05, .05), st, .01)]
    q += [lathe('bc', [(0, 4.52), (.07, 4.50), (.10, 4.42), (.10, 4.28), (0, 4.28)], mat('bcn', (.9, .02, .01), .15, coat=1, emit=1.5), (0, 0, 0), 32), lathe('bb', [(0, 4.28), (.13, 4.28), (.13, 4.20), (0, 4.20)], st, (0, 0, 0), 32)]; s_ = quad('sg', (0, -.085, 2.75), 1.0, .70, imat('dsign', A + 'gen/d_sign.png', .5), rot=(R(90), 0, 0)); q += [s_, box('sb', (0, -.06, 2.75), (1.02, .03, .72), st, .01)]; l = bpy.data.lights.new('bl', 'POINT'); l.energy = 120; l.color = (1, .05, .02); l.shadow_soft_size = .05; o = link(bpy.data.objects.new('bl', l)); o.location = (0, -.25, 4.45); par(e, *q, o); return e, o


def bow(c, r=3.0, w=.42, al=.55, emit=1.1):
    """まん丸の虹（輪の面はカメラ向き）"""
    k = 'bowm'; m = bpy.data.materials.new(k); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeTexImage'); t.image = img(A + 'gen/d_bow.png'); e = n.new('ShaderNodeEmission'); tr = n.new('ShaderNodeBsdfTransparent'); x = n.new('ShaderNodeMixShader'); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; oi = n.new('ShaderNodeObjectInfo'); sc = n.new('ShaderNodeSeparateColor'); L.new(oi.outputs['Color'], sc.inputs[0]); L.new(t.outputs[1], mu.inputs[0]); L.new(sc.outputs[0], mu.inputs[1]); L.new(t.outputs[0], e.inputs[0]); e.inputs[1].default_value = emit; L.new(mu.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); K = 160; v, f, uv = [], [], []
    for i in range(K + 1): a = 2 * math.pi * i / K; v += [(r * math.cos(a), 0, r * math.sin(a)), ((r + w) * math.cos(a), 0, (r + w) * math.sin(a))]
    for i in range(K): f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)); uv += [(.5, 0), (.5, 0), (.5, 1), (.5, 1)]
    q = mesh('bow', v, f, m, uv); q.location = c; q.visible_shadow = False; q.color = (al, 0, 0, 1); return q

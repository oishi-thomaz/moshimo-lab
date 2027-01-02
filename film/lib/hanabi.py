"""夜の街・四尺玉・打ち上げの筒・花火。z＝高さ（m）。玉の半径 .57"""
from dam import *
RB = .57


def nightsky(st=1.0, glow=1.0):
    """夜空。地平線に街のオレンジ"""
    w = bpy.context.scene.world; w.use_nodes = True; n = w.node_tree.nodes; L = w.node_tree.links; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = 0; e[0].color = (.050 * glow, .040 * glow, .058 * glow, 1); e[1].position = .6; e[1].color = (.0025, .005, .016, 1); q = e.new(.10); q.color = (.022, .025, .052, 1); q = e.new(.26); q.color = (.009, .014, .036, 1); L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[2], c.inputs[0]); L.new(c.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = st


def winm(q, e=2.2):
    k = 'win%d' % q; m = imat(k, A + f'gen/h_win{q}.png', .35, emit=e)
    b = m.node_tree.nodes['Principled BSDF']; [m.node_tree.links.remove(l) for l in b.inputs['Base Color'].links]; b.inputs['Base Color'].default_value = (.03, .035, .045, 1); m.cycles.emission_sampling = 'NONE'; return m


def tower(w, d, h, q, name='bd'):
    """ビル。窓の絵は実寸（横32m・縦112m で1枚）"""
    v = [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0)]; v += [(x, y, h) for x, y, _ in v]; f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]; uv = []; o_ = random.random()
    for s in (w, d, w, d): uv += [(o_, 0), (o_ + s / 32, 0), (o_ + s / 32, h / 112), (o_, h / 112)]
    o = mesh(name, v, f, [winm(q), mat('roofd', (.03, .032, .038), .8)], uv + [(0, 0)] * 4); o.data.polygons[4].material_index = 1; return o


def city(c=(0, 0), R_=1500, clear=60, hmax=1.0, seed=3, road=True, skip=None, tall=.12, far=True):
    """街。c を中心に、clear より内側は空ける。skip(x,y)→True の所は建てない"""
    r = random.Random(seed); BB_ = [(r.uniform(16, 30), r.uniform(14, 28), h, i % 4) for i, h in enumerate((14, 18, 22, 26, 30, 34, 40, 48, 56, 70, 90, 120, 150, 185))]; red = mat('avi', (1, .03, .02), .5, emit=30); red.cycles.emission_sampling = 'NONE'; Q = []; AV = []
    if road: g = imat('road', A + 'gen/h_road.png', .7, emit=1.3); g.cycles.emission_sampling = 'NONE'; N_ = g.node_tree.nodes; L = g.node_tree.links; tc = N_.new('ShaderNodeTexCoord'); ln = N_.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(tc.outputs['Object'], ln.inputs[0]); mr = N_.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 2200; mr.inputs[2].default_value = 6500; mr.inputs[3].default_value = 1.3; mr.inputs[4].default_value = .10; L.new(ln.outputs['Value'], mr.inputs[0]); L.new(mr.outputs[0], N_['Principled BSDF'].inputs['Emission Strength']); q = mesh('gnd', [(-9000, -9000, 0), (9000, -9000, 0), (9000, 9000, 0), (-9000, 9000, 0)], [(0, 1, 2, 3)], g, [(0, 0), (37.5, 0), (37.5, 37.5), (0, 37.5)])
    n = int(R_ / 120) + 1
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            for a in range(3):
                for b in range(3):
                    x, y = i * 120 + (a - 1) * 33 + c[0] // 120 * 120, j * 120 + (b - 1) * 33 + c[1] // 120 * 120; d = math.hypot(x - c[0], y - c[1])
                    if d > R_ or d < clear or r.random() < .06 or (skip and skip(x, y)): continue
                    hot = .5 + .5 * math.sin(x * .004 + 1) * math.sin(y * .005 + 2); t = r.random() < tall * (.4 + 1.6 * hot); k = r.randrange(9, 14) if t else r.randrange(0, 9); w, dd, h, q = BB_[k]; h *= r.uniform(.85, 1.2) * (hmax if t else 1)
                    if r.random() < .5: w, dd = dd, w
                    Q.append((x + r.uniform(-3, 3), y + r.uniform(-3, 3), w, dd, h, q, r.random()))
                    if t and k > 10: AV.append((Q[-1][0], Q[-1][1], h + 1.5))
    def boxes(Q, name, ms, uvf=True):            # ぜんぶ1つの形にまとめる（速い）
        q = np.array(Q, float); m_ = len(q); sg = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)]) * .5; V = np.zeros((m_, 8, 3))
        for i in range(4): V[:, i, 0] = V[:, i + 4, 0] = q[:, 0] + sg[i, 0] * q[:, 2]; V[:, i, 1] = V[:, i + 4, 1] = q[:, 1] + sg[i, 1] * q[:, 3]; V[:, i, 2] = q[:, 7]; V[:, i + 4, 2] = q[:, 4]
        F = np.array([(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]); f = (F[None] + np.arange(m_)[:, None, None] * 8).reshape(-1, 4); me = bpy.data.meshes.new(name); me.from_pydata(V.reshape(-1, 3), [], f); U = np.zeros((m_, 5, 4, 2))
        for j, c_ in enumerate((2, 3, 2, 3)): U[:, j, :, 0] = q[:, 6:7]; U[:, j, 1:3, 0] += q[:, c_:c_ + 1] / 32; U[:, j, 2:, 1] = q[:, 4:5] / 112
        me.uv_layers.new().data.foreach_set('uv', U.ravel()); [me.materials.append(x) for x in ms]; mi = np.repeat(q[:, 5:6], 5, 1); mi[:, 4] = len(ms) - 1; me.polygons.foreach_set('material_index', mi.astype('i4').ravel()); me.update(); return link(bpy.data.objects.new(name, me))
    boxes([(*a, 0) for a in Q], 'city', [winm(i) for i in range(4)] + [mat('roofd', (.03, .032, .038), .8)])
    if AV: boxes([(x, y, 1.1, 1.1, z + .6, 0, 0, z - .6) for x, y, z in AV], 'avl', [red, red])


def shell(cut=False, label=True):
    """四尺玉。原点＝玉の中心"""
    e = empty('sh'); pm = mat('kraft', (.42, .27, .13), .75, noise=.35, nscale=7, bump=.5, sheen=.1); rp = mat('rope', (.55, .47, .33), .95, noise=.3, nscale=90, bump=1); P = []
    if not cut:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=RB); o = bpy.context.object; o.data.materials.append(pm); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; P.append(o)
    else:                                        # 手前半分（-Y）を切って中を見せる
        v, f = [], []
        for rr in (RB, RB - .035):
            b = len(v)
            for i in range(33):
                for j in range(33): a, t = math.pi * i / 32, math.pi * j / 32; v.append((rr * math.sin(t) * math.cos(a), rr * math.sin(t) * math.sin(a), rr * math.cos(t)))
            f += [(b + i * 33 + j, b + i * 33 + j + 1, b + i * 33 + 34 + j, b + i * 33 + 33 + j) for i in range(32) for j in range(32)]
        P.append(mesh('sc', v, f, pm, smooth=True)); v, f = [], []; K = 96
        for i in range(K): a = 2 * math.pi * i / K; v += [(RB * math.cos(a), 0, RB * math.sin(a)), ((RB - .035) * math.cos(a), 0, (RB - .035) * math.sin(a))]
        P.append(mesh('sr', v, [(2 * i, 2 * ((i + 1) % K), 2 * ((i + 1) % K) + 1, 2 * i + 1) for i in range(K)], mat('kraftc', (.62, .44, .24), .8, noise=.3, nscale=30)))
        r = random.Random(3); CO = (((.50, .035, .03), .47), ((.05, .16, .46), .375), ((.52, .36, .04), .28)); BL = [bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1) and None or bpy.context.object for _ in CO]
        for (c, R0), b in zip(CO, BL):
            b.data.materials.append(mat('star%.2f' % c[0], c, .75, noise=.3, nscale=3, bump=.6)); [setattr(p, 'use_smooth', True) for p in b.data.polygons]; b.location = (0, 0, -900); n = int(4 * math.pi * R0 ** 2 / (.078 ** 2) * 1.05)
            for lay in (0,):
                for i in range(n): z = 1 - 2 * (i + .5) / n; a = i * 2.399963; q = math.sqrt(1 - z * z); p = Vector((q * math.cos(a), q * math.sin(a), z)) * R0; 
                for i in range(n):
                    z = 1 - 2 * (i + .5) / n; a = i * 2.399963; q = math.sqrt(1 - z * z); p = Vector((q * math.cos(a), q * math.sin(a), z)) * R0
                    if p.y < -.012: continue
                    o = link(bpy.data.objects.new('st', b.data)); o.parent = e; o.location = p; s = .0405 * r.uniform(.94, 1.05); o.scale = (s,) * 3; o.rotation_euler = (r.random() * 6, r.random() * 6, 0)
        bk = mat('powder', (.035, .033, .032), .95, noise=.5, nscale=60, bump=1); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); g = bpy.context.object; g.data.materials.append(bk); g.location = (0, 0, -900)
        for i in range(900):
            d = Vector([r.gauss(0, 1) for _ in range(3)]).normalized() * .225 * r.random() ** .4
            if d.y < -.01: d.y = -d.y * .2
            o = link(bpy.data.objects.new('pw', g.data)); o.parent = e; o.location = d; s = r.uniform(.012, .020); o.scale = (s,) * 3
        for R1 in (.425, .328, .232): P.append(mesh('dv%.2f' % R1, [((R1 + k * .006) * math.cos(2 * math.pi * i / 96), .004, (R1 + k * .006) * math.sin(2 * math.pi * i / 96)) for i in range(96) for k in (0, 1)], [(2 * i, 2 * ((i + 1) % 96), 2 * ((i + 1) % 96) + 1, 2 * i + 1) for i in range(96)], mat('kraftc', (.62, .44, .24), .8)))
    for a in ((0, 0, 0), (R(90), 0, R(45)), (R(90), 0, R(-45))) if not cut else ():
        bpy.ops.mesh.primitive_torus_add(major_radius=RB + .004, minor_radius=.013, major_segments=96, minor_segments=10, rotation=a); o = bpy.context.object; o.data.materials.append(rp); P.append(o)
    if label and not cut:                        # 貼り紙（面に沿わせる）
        v, uv, f = [], [], []; K = 14
        for j in range(K + 1):
            for i in range(K + 1): a = -math.pi / 2 - .36 + .72 * i / K; t = .36 - .72 * j / K; v.append(((RB + .008) * math.cos(t) * math.cos(a), (RB + .008) * math.cos(t) * math.sin(a), (RB + .008) * math.sin(t))); uv.append((i / K, 1 - j / K))
        f = [(j * 15 + i, j * 15 + 15 + i, j * 15 + 16 + i, j * 15 + i + 1) for j in range(K) for i in range(K)]; P.append(mesh('lbl', v, f, imat('hlabel', A + 'gen/h_label.png', .7), [uv[q] for p in f for q in p], smooth=True))
    par(e, *P); return e


def ride(z=0, top=True, arms='out', knee=.45, rz=0, label=True):
    """玉の上に立つ主人公。返り値 (動かす親, 人, 玉)"""
    e = empty('rd', (0, 0, z)); s = shell(label=label); s.parent = e; s.location = (0, 0, -RB); y = standing(arms=arms, knee=knee); y.arm.parent = e; y.arm.location = (0, 0, -.10); y.arm.rotation_euler = (0, 0, rz); return e, y, s


def surf(y, N, arms='out', knee=.45, amp=1.0, drop=.10):
    """玉の上でぐらぐらしながら踏ん張る"""
    for k in range(-1, N + 2): stand_pose(y, arms, knee + .05 * math.sin(k * .6) * amp); y.rot('spine04', (0, 1, 0), 9 * amp * math.sin(k * .45)); y.rot('spine04', (1, 0, 0), 12 * amp + 4 * amp * math.sin(k * .8)); [y.rot('upperarm01.' + q, (0, 1, 0), (14 * math.sin(k * .7 + i * 2)) * amp) for i, q in enumerate('LR')]; y.rot('head', (0, 0, 1), 7 * amp * math.sin(k * .5)); y.key(k)


def tailfire(pos, n=130, v=1.6, s=1.0, k0=-400, smoke=True):
    """打ち上げの火の尾。pos(k)＝玉の下の位置。火の粉は後ろ（下）へ置いていかれる"""
    F_ = []
    def fire(u, c, r): p = Vector(pos(KK[0])); return p + Vector((r[0] * .28 * s * (1 + 2 * u), r[1] * .28 * s * (1 + 2 * u), -v * 7 * u * s)), (.9 + 1.5 * u) * s, .95 * (1 - u) ** 1.2
    def smk(u, c, r): p = Vector(pos(KK[0])); return p + Vector((r[0] * 1.3 * s * u, r[1] * 1.3 * s * u, -v * (5 + 24 * u) * s)), (1.4 + 4.5 * u) * s, .34 * math.sin(math.pi * min(1, u + .15))
    KK = [0]; a_, b_ = puffs(n, fire, 7, 5, 6.5, 1, k0, (1, .34, .06)), puffs(n // 2, fire, 5, 6, 13.0, 1, k0, (1, .56, .17), streak=1.9); c_ = puffs(n // 2, smk, 16, 7, .22, 1, k0, (1, .72, .5)) if smoke else None; r = random.Random(4); sm = mat('spark', (1, .55, .16), .5, emit=45); sm.cycles.emission_sampling = 'NONE'; b = mesh('spk', [(0, 0, .5), (.25, 0, 0), (0, .25, 0), (-.25, 0, 0), (0, -.25, 0), (0, 0, -.5)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], sm); SP = [(link(b.copy()), r.random() * 9, r.gauss(0, .10), r.gauss(0, .10), r.uniform(.8, 1.9)) for _ in range(170)]; b.location = (0, 0, -900); l = bpy.data.lights.new('fl', 'POINT'); l.color = (1, .55, .22); l.shadow_soft_size = .4; lo = link(bpy.data.objects.new('fl', l))
    def g(k):
        KK[0] = k; a_(k); b_(k); c_ and c_(k); p = Vector(pos(k)); lo.location = p + Vector((0, 0, -.5)); l.energy = (900 + 300 * math.sin(k * 2.3) + 200 * math.sin(k * 5.1)) * s * s * (k >= k0)
        for o, ph, x, y_, w in SP: t = (k + ph) % 9; o.location = p + Vector((x * t * 1.5, y_ * t * 1.5, -v * w * t * 1.1)) * s; q = .016 * s * (1 - t / 9) + .002; o.scale = (q, q, .28 * s * w); o.hide_render = k < k0
    return g


def burst(c, Rm=375, n=520, cols=((1, .62, .18), (1, .10, .06)), T=56, k0=0, seed=1, w=1.6, e=14, g=1.0, trail=.30, inner=True, lamp=3e7, near=0):
    """花火が開く。毎コマ形を作り直す。線の先が明るく、尾は消える。c＝中心・Rm＝半径(m)・T＝開いて消えるまでのコマ"""
    k_ = 'bst%d' % seed; m = bpy.data.materials.new(k_); m.use_nodes = True; N_ = m.node_tree.nodes; L = m.node_tree.links; N_.clear(); o_ = N_.new('ShaderNodeOutputMaterial'); em = N_.new('ShaderNodeEmission'); at = N_.new('ShaderNodeVertexColor'); at.layer_name = 'c'; L.new(at.outputs[0], em.inputs[0]); em.inputs[1].default_value = 1; tr = N_.new('ShaderNodeBsdfTransparent'); ad = N_.new('ShaderNodeAddShader'); L.new(em.outputs[0], ad.inputs[0]); L.new(tr.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], o_.inputs[0]); m.cycles.emission_sampling = 'NONE'; rg = np.random.default_rng(seed); K = 12; LY = [(n, 1.0, cols[0], cols[1])] + ([(n // 2, .62, (.25, .55, 1), (.2, .8, 1)), (n // 4, .30, (1, .95, .8), (1, .9, .6))] if inner else []); D, RR, C0, C1 = [], [], [], []
    for nn, q, a, b in LY: i = np.arange(nn) + .5; z = 1 - 2 * i / nn; an = i * 2.399963; s = np.sqrt(1 - z * z); D.append(np.stack([s * np.cos(an), s * np.sin(an), z], 1) + rg.normal(0, .025, (nn, 3))); RR.append(np.full(nn, q) * rg.uniform(.97, 1.03, nn)); C0.append(np.tile(a, (nn, 1))); C1.append(np.tile(b, (nn, 1)))
    D, RR, C0, C1 = np.concatenate(D), np.concatenate(RR), np.concatenate(C0), np.concatenate(C1); M_ = len(D); me = bpy.data.meshes.new(k_); f = [(b * (K + 1) * 2 + 2 * j, b * (K + 1) * 2 + 2 * j + 1, b * (K + 1) * 2 + 2 * j + 3, b * (K + 1) * 2 + 2 * j + 2) for b in range(M_) for j in range(K)]; me.from_pydata(np.zeros((M_ * (K + 1) * 2, 3)).tolist(), [], f); me.materials.append(m); ca = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); o = link(bpy.data.objects.new(k_, me)); o.location = c; o.visible_shadow = False; tw = rg.uniform(0, 6.28, M_); l = bpy.data.lights.new('bl', 'POINT'); l.shadow_soft_size = Rm * .25; l.color = tuple(.5 + .5 * np.array(cols[0])); lo = link(bpy.data.objects.new('bl', l)); lo.location = c; S_ = bpy.context.scene; S_.cycles.transparent_max_bounces = 64; rad = lambda u: 1 - np.exp(-4.2 * np.clip(u, 0, 9))
    def go_(k):
        u = (k - k0) / T; o.hide_render = u <= 0 or u > 1.25; l.energy = 0 if u <= 0 else lamp * (math.exp(-u * 2.6) + .15) * max(0, 1.2 - u)
        if o.hide_render: return
        cl = np.array(S_.camera.matrix_world.translation) - np.array(c); us = np.stack([np.clip(u - trail * (.35 + .65 * min(1, u * 2)) * (1 - j / K), 0, 9) for j in range(K + 1)]); r_ = rad(us)[:, None] * RR[None] * Rm; P = D[None] * r_[..., None]; P[..., 2] -= (Rm * .16 * g * us ** 2)[:, None]; dv = P[-1] - P[0] + 1e-6; vw = cl[None] - P[-1]; sd = np.cross(dv, vw); sd /= np.linalg.norm(sd, axis=1, keepdims=True) + 1e-9; j = np.arange(K + 1) / K; wd = (w * (.25 + .75 * j ** 1.5))[:, None, None] * sd[None]; wd = wd * (near + (1 - near) * np.minimum(1, r_ / .5))[..., None] if near else wd; V = np.stack([P - wd, P + wd], 2).transpose(1, 0, 2, 3).reshape(-1, 3); me.vertices.foreach_set('co', V.astype('f4').ravel()); life = np.clip((1.15 - u) / .5, 0, 1); mixc = np.clip((u - .35) / .25, 0, 1); col = C0 * (1 - mixc) + C1 * mixc; fl = 1 if u < .55 else .55 + .45 * np.sin(k * 2.1 + tw); br = e * life * (min(1, max(.02, (k - k0) / 26) ** 1.5) if near else 1) * (1 + 3.5 * np.exp(-u * 14)) * np.broadcast_to(fl, (M_,)); cc = col[:, None, :] * (j ** 1.8)[None, :, None] * br[:, None, None] + (j ** 9)[None, :, None] * br[:, None, None] * .55; cc = cc * np.clip((r_.T * Rm - 4) / 22, 0, 1)[..., None] if near else cc; cc = np.repeat(cc[:, :, None, :], 2, 2).reshape(-1, 3); ca.data.foreach_set('color', np.concatenate([cc, np.ones((len(cc), 1))], 1).astype('f4').ravel()); me.update()
    return go_


def mortar(c=(0, 0, 0), h=3.6):
    """打ち上げの筒（口が上）。まわりに砂袋"""
    e = empty('mo', c); st = steel('mt', .28, .42); q = [lathe('mt', [(0, .05), (.66, .05), (.66, h), (.72, h), (.72, h - .12), (.70, h - .14), (.70, 0), (0, 0)], st, (0, 0, 0), 72)] + [lathe('mr', [(.70, z), (.76, z + .01), (.76, z + .11), (.70, z + .12)], st, (0, 0, 0), 72) for z in (.3, 1.4, 2.5)]; r = random.Random(4); sb = pbr('sand', 'rough_linen', (.3, .3), tint=(.40, .34, .24), sat=.2, val=1.3, coords='box', nor=1.5)
    for j in range(5):
        for i in range(14 - j): a = 2 * math.pi * (i + .5 * (j % 2)) / (14 - j); d = 1.32 - j * .09; b = box('sb', (d * math.cos(a), d * math.sin(a), .12 + j * .20), (.34, .62, .22), sb, .10, 5, (r.uniform(-.06, .06), r.uniform(-.06, .06), a + r.uniform(-.1, .1))); q.append(b)
    par(e, *q); return e


def lattice(h, w0, w1, col, name='lt', emit=.9, n=26, r=.9, pw=1.0, deck=()):
    """鉄骨の塔（ライトアップ）。h＝高さ。w0→w1 で細くなる"""
    m = mat(name, col, .5, emit=emit); v, f = [], []; W = lambda t: w1 + (w0 - w1) * (1 - t) ** pw
    def bar(p, q, rr):
        p, q = Vector(p), Vector(q); d = (q - p).normalized(); a = d.orthogonal().normalized() * rr; b = d.cross(a); i = len(v); v.extend([tuple(x + s) for x in (p, q) for s in (a, b, -a, -b)]); f.extend([(i + j, i + (j + 1) % 4, i + 4 + (j + 1) % 4, i + 4 + j) for j in range(4)])
    for j in range(n):
        t0, t1 = j / n, (j + 1) / n; z0, z1 = h * t0, h * t1; c0 = [(W(t0) / 2 * a, W(t0) / 2 * b, z0) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; c1 = [(W(t1) / 2 * a, W(t1) / 2 * b, z1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i in range(4): bar(c0[i], c1[i], r); bar(c0[i], c0[(i + 1) % 4], r * .6); bar(c0[i], c1[(i + 1) % 4], r * .55); bar(c0[(i + 1) % 4], c1[i], r * .55)
    o = mesh(name, v, f, m); P = [o]; dm = mat(name + 'd', (1, .95, .85), .5, emit=3.0)
    for z, s, hh in deck: P.append(box('dk', (0, 0, z), (s, s, hh), mat('ddk2', (.10, .10, .11), .5), .5)); P.append(box('dkl', (0, 0, z), (s + .3, s + .3, hh * .35), dm, 0))
    P.append(box('ant', (0, 0, h + h * .04), (w1 * .09, w1 * .09, h * .08), m, 0)); e = empty(name + 'e'); par(e, *P); return e


def crowd(n, x=(-4, 4), y0=0, dy=.85, seed=3, up=0, rows=4, hands=True):
    """見上げる人たち（後ろ姿か前から）。型を4つ作って並べる。up＝手を上げてる人の型"""
    CC = ((.45, .09, .07), (.10, .13, .32), (.50, .38, .10), (.14, .32, .22)); M = []
    for i in range(4):
        q = Person('c%d' % i, ('female', 'male', 'female', 'male')[i], cloth=('female_casualsuit01', 'male_casualsuit03', 'female_casualsuit02', 'male_casualsuit05')[i], hair=('bob01', 'short04', 'bob02', 'short02')[i], shoes='shoes0%d' % (1 + i), top=pbr('tt%d' % i, 'rough_linen', (.35, .35), tint=CC[i], sat=0, val=2.1, coords='box', nor=.5)); mask(q); stand_pose(q, 'side'); q.rot('neck02', (1, 0, 0), -14); q.rot('head', (1, 0, 0), -12)
        if up:
            for s, d in (('L', 1), ('R', -1)): q.point('upperarm01.' + s, 'lowerarm01.' + s, (d * .45, -.35, .8)); q.point('lowerarm01.' + s, 'wrist.' + s, (-d * .42, -.15, .9))
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); L = []
        for o in q.obs: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); L.append(me); o.hide_render = True
        q.hairst.hide_render = True; M.append(L); q.arm.location.z = -900
    r = random.Random(seed); E = []
    for i in range(n):
        j = i % rows; c = n // rows; e = empty('cr', (x[0] + (x[1] - x[0]) * ((i // rows) + .5 * (j % 2) + .25) / c + r.uniform(-.12, .12), y0 + j * dy + r.uniform(-.12, .12), 0)); e.rotation_euler = (0, 0, math.pi + r.uniform(-.25, .25)); e.scale = (r.uniform(.94, 1.06),) * 3
        for me in M[r.randrange(4)]: o = link(bpy.data.objects.new('crp', me)); o.parent = e
        E.append(e)
    return E

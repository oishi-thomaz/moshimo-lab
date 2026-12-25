"""中山競馬場の舞台。芝・ラチ・ダート・スタンド・観客・ゴール板・ターフビジョン・木立・町並み"""
import bpy, numpy as np, math, os, random
from mathutils import Vector
from actor import link, mesh, nodes, simple, rgb, tube, tubeF, GEN
import course as C
PA = os.environ.get('ARIMA_PA', '/home/claude/work/pa')
SUN_EL = 18.4; SUN_AZ = math.radians(-128)       # 太陽のある向き（世界の x から反時計回り）。スタンド側の左前から低く差す
HAZE = (.62, .70, .80)


def tex(N, L, path, uvs, scale, nc=False):
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True)
    if nc: t.image.colorspace_settings.name = 'Non-Color'
    m = N.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = (scale, scale, scale); L.new(uvs, m.inputs[0]); L.new(m.outputs[0], t.inputs[0]); return t


def ground_mat():
    m, N, L, b = nodes('ground'); g = N.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; A = N.new('ShaderNodeAttribute'); A.attribute_name = 'col'; K = N.new('ShaderNodeAttribute'); K.attribute_name = 'zone'      # zone r=芝 g=傷み b=ダート
    sep = N.new('ShaderNodeSeparateColor'); L.new(K.outputs['Color'], sep.inputs[0])
    def noise(sc, d=4, r=.6): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = r; L.new(P, n.inputs['Vector']); return n.outputs[0]
    def mr(x, a, c, e, f): q = N.new('ShaderNodeMapRange'); L.new(x, q.inputs[0]); [setattr(q.inputs[i + 1], 'default_value', v) for i, v in enumerate((a, c, e, f))]; return q.outputs[0]
    def mix(f, a, c, bl='MIX'):
        q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = bl
        if hasattr(f, 'links'): L.new(f, q.inputs[0])
        else: q.inputs[0].default_value = f
        for i, v in ((6, a), (7, c)):
            if hasattr(v, 'links'): L.new(v, q.inputs[i])
            else: q.inputs[i].default_value = (*v, 1)
        return q.outputs[2]
    def mth(op, a, c):
        q = N.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, c)):
            if hasattr(v, 'links'): L.new(v, q.inputs[i])
            else: q.inputs[i].default_value = v
        return q.outputs[0]
    big, mid, fine = noise(.05, 3), noise(.9, 5), noise(14, 6, .7); vfine = noise(70, 3, .7)
    # 芝：洋芝の緑に、冬の枯れ色と蹄跡の土が混じる
    green = mix(mr(big, .3, .7, 0, 1), rgb(104, 136, 56), rgb(126, 152, 70)); green = mix(mr(mid, .35, .75, 0, .6), green, rgb(158, 160, 92)); gt = tex(N, L, PA + '/sparse_grass.jpg', P, .33); wt = tex(N, L, PA + '/withered_grass.jpg', P, .29); green = mix(.35, green, mix(1, gt.outputs[0], (2.3, 2.5, 1.7), 'MULTIPLY'))
    dirt = mix(mr(fine, .35, .65, 0, 1), rgb(92, 74, 48), rgb(128, 108, 70)); w = mth('ADD', sep.outputs[1], mr(mid, .3, .7, -.42, .30)); w = mr(mth('ADD', w, mr(fine, .3, .7, -.25, .25)), .25, .75, 0, 1); worn = mix(.5, dirt, mix(1, wt.outputs[0], (1.2, 1.1, .95), 'MULTIPLY')); turf = mix(mth('MULTIPLY', w, .85), green, worn)
    turf = mix(1, turf, mix(mr(vfine, .25, .75, 0, 1), (.62, .62, .60), (1.35, 1.35, 1.3)), 'MULTIPLY')
    sand = mix(mr(fine, .3, .7, 0, 1), rgb(120, 98, 74), rgb(158, 134, 104)); col = mix(sep.outputs[0], A.outputs['Color'], turf); col = mix(sep.outputs[2], col, sand); L.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .92; b.inputs['Specular IOR Level'].default_value = .15
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .05; h = mth('ADD', mth('MULTIPLY', fine, 1.0), mth('MULTIPLY', vfine, .6)); L.new(h, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m


def ground():
    us = np.r_[np.arange(0, C.LAP, 3.0)]; ds = np.r_[-134.8, -110, -85, -62, -45, -34, -28.4, -28, -20, -12, -4.4, -4, -1.2, -.6, 0, .8, 1.6, 2.6, 4, 6, 9, 13, 18, 24, 27, 27.6, 34, 44, 60, 80, 110, 150, 220, 330, 500, 800, 1400, 9000]
    x, y, h = C.rail(us); X = x[:, None] - ds[None] * np.sin(h)[:, None]; Y = y[:, None] + ds[None] * np.cos(h)[:, None]; U = np.repeat(us[:, None], len(ds), 1); D = np.repeat(ds[None], len(us), 0); Z = C.gz(X, Y); Z = np.where(D < -26, C._zf(U) * np.clip(1 + (D + 26) / 90, 0, 1), Z); nu, nd = X.shape
    V = np.stack([X, Y, Z], -1).reshape(-1, 3); F = [(i * nd + j, ((i + 1) % nu) * nd + j, ((i + 1) % nu) * nd + j + 1, i * nd + j + 1) for i in range(nu) for j in range(nd - 1)]
    o = mesh('ground', V, F, ground_mat()); me = o.data; col = np.zeros((nu, nd, 3)); zone = np.zeros((nu, nd, 4)); zone[..., 3] = 1
    home = (U < 130) | (U > 1330); infield = D < -28.2; col[:] = rgb(96, 104, 62); col[(D > 27.3) & home] = rgb(116, 108, 98); col[infield] = rgb(92, 112, 52); col[(D > 100)] = rgb(104, 102, 84)
    zone[..., 0] = (D > -4.2) & (D < 27.3) | ((D >= 27.3) & (D < 90) & ~home) | (infield & (D > -70)); wr = np.exp(-(np.clip(D - 1.2, 0, None) / 2.6) ** 2) * (D > -1)
    hot = np.interp(U, [0, 100, 160, 500, 900, 1000, 1080, 1667], [.95, .75, .5, .45, .55, .85, 1.0, 1.0]); zone[..., 1] = wr * hot; zone[..., 2] = (D <= -4.0) & (D >= -28.1)
    c4 = np.concatenate([col, np.ones((nu, nd, 1))], -1)
    for n, v in (('col', c4), ('zone', zone)): a = me.attributes.new(n, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', v.astype(np.float32).ravel())
    return o


def rail_line(us, d, name, h=1.05, chute=False, post=2.0, mat=None, leg=(.03, .20, .10), r=.055):
    """白いラチ。上の管と緑の脚"""
    if chute: x, y, z, hh = C.pos(us, np.full(len(us), d))
    else: x, y, hh = C.rail(us); x, y = x - d * np.sin(hh), y + d * np.cos(hh); z = C.gz(x, y) if d > -26 else C.gz(x, y)
    P = np.c_[x, y, z + h]; mesh(name, tube(P, r, 8), tubeF(len(P), 8), mat or simple('railw', (.82, .83, .82), .35, coat=.3))
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :2], axis=0), axis=1))]; q = np.arange(0, s[-1], post); V, F = [], []
    for k in q:
        a = [np.interp(k, s, c) for c in (*P.T, np.unwrap(hh))]; n = np.array([-math.sin(a[3]), math.cos(a[3]), 0]); top = np.array(a[:3]); bot = top - n * .28 * (1 if d <= 0 else -1) - [0, 0, h + .1]; V.append(tube(np.array([top, bot]), .032, 5)); F += tubeF(2, 5, len(V) * 10 - 10)
    mesh(name + 'p', np.concatenate(V), F, simple('railg' + str(leg), leg, .45))


def box(x0, x1, y0, y1, z0, z1): V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; return V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


def boxes(L, name, mat):
    V, F = [], []
    for b in L: v, f = box(*b); F += [tuple(i + len(V) for i in q) for q in f]; V += v
    return mesh(name, V, F, mat, False)


def quad_img(name, P, path, emit=0, rough=.6):
    o = mesh(name, P, [(0, 1, 2, 3)], None, False); m, N, L, b = nodes('m' + name); t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True); L.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if emit: L.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    o.data.materials.append(m); o.data.uv_layers.new().data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); return o


def randmat(name, cols, rough=.8):
    m, N, L, b = nodes(name); o = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    while len(e) < len(cols): e.new(1)
    for i, c in enumerate(cols): e[i].position = i / len(cols); e[i].color = (*c, 1)
    L.new(o.outputs['Random'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; return m


def scatter(name, src, pts, nrm=None):
    """点ごとに src を置く（面なしの点の複製）"""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in pts], [], []); 
    if nrm is not None: pass
    o = link(bpy.data.objects.new(name, me)); o.instance_type = 'VERTS'; src.parent = o; return o


def person(k):
    """観客ひとり。向きは +Y（コース側）"""
    rnd = random.Random(k); V, F, M = [], [], []
    def ell(c, r, m, n=7, l=5):
        o = len(V)
        for i in range(l + 1):
            for j in range(n): t = math.pi * i / l; p = 2 * math.pi * j / n; V.append((c[0] + r[0] * math.sin(t) * math.cos(p), c[1] + r[1] * math.sin(t) * math.sin(p), c[2] + r[2] * math.cos(t)))
        for i in range(l):
            for j in range(n): F.append((o + i * n + j, o + (i + 1) * n + j, o + (i + 1) * n + (j + 1) % n, o + i * n + (j + 1) % n)); M.append(m)
    h = rnd.uniform(-.08, .08); ell((0, 0, 1.12 + h), (.24, .16, .36), 0); ell((0, 0, .5), (.17, .13, .52), 1); ell((0, .02, 1.60 + h), (.095, .11, .13), 2); ell((0, -.015, 1.64 + h), (.105, .11, .12), 3)
    for s in (1, -1):
        up = rnd.random() < .3
        ell((s * .24, .12, 1.12 + h) if not up else (s * .2, .10, 1.52 + h), (.06, .16, .16) if not up else (.055, .06, .24), 0, 5, 4)
    o = mesh(f'person{k}', V, F); me = o.data
    for m in (bpy.data.materials['crowdcoat'], bpy.data.materials['crowdleg'], simple('crowdskin', (.52, .33, .23), .6), bpy.data.materials['crowdhair']): me.materials.append(m)
    me.polygons.foreach_set('material_index', M); return o


def tree(k, rnd):
    V, F, M = [], [], []; h = rnd.uniform(5, 14); fx = rnd.uniform(.75, 1.35); ev = k % 3 != 2; nl = 1300
    t = tube(np.array([[0, 0, -.5], [.05, .1, h * .35], [0, .2, h * .8]]), .18, 6); V += [tuple(v) for v in t]; F += tubeF(3, 6); M += [0] * len(F)
    for i in range(nl):
        a, b = rnd.random() * 6.283, math.acos(rnd.uniform(-1, 1)); r = rnd.random() ** .4; p = np.array([math.cos(a) * math.sin(b) * h * .30 * fx, math.sin(a) * math.sin(b) * h * .30 * fx, math.cos(b) * h * .36 + h * .62]) * [r, r, 1]; s = rnd.uniform(.17, .40) * h / 10; n = np.array([rnd.gauss(0, 1) for _ in range(3)]); n /= np.linalg.norm(n); u = np.cross(n, [0, 0, 1.]); u /= np.linalg.norm(u) + 1e-6; w = np.cross(n, u); o = len(V); V += [tuple(p + s * (c * u + d * w)) for c, d in ((-1, -.6), (.2, -1), (1, .3), (-.1, 1))]; F.append((o, o + 1, o + 2, o + 3)); M.append(1)
    o = mesh(f'tree{k}', V, F); o.data.materials.append(simple('trunk', (.09, .065, .045), .9)); m = bpy.data.materials.get('leafE' if ev else 'leafW') or randmat('leafE' if ev else 'leafW', [rgb(52, 70, 34), rgb(64, 78, 40), rgb(44, 60, 34), rgb(74, 82, 44)] if ev else [rgb(120, 88, 50), rgb(134, 100, 56), rgb(108, 84, 56), rgb(146, 104, 52)]); o.data.materials.append(m); o.data.polygons.foreach_set('material_index', M); return o


def build(near=None, crowd=1.0):
    rnd = random.Random(12); rg = np.random.default_rng(12); S = bpy.context.scene
    # 空と太陽
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexSky'); e.sky_type = 'MULTIPLE_SCATTERING'; e.sun_disc = False; e.sun_elevation = math.radians(SUN_EL); e.sun_rotation = math.pi / 2 - SUN_AZ; e.altitude = 30; e.air_density = 1.0; e.aerosol_density = 1.3; e.ozone_density = 1.6; L.new(e.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .20
    s = link(bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))); s.data.energy = 5.2; s.data.color = (1, .84, .62); s.data.angle = .012; el = math.radians(SUN_EL); d = Vector((math.cos(SUN_AZ) * math.cos(el), math.sin(SUN_AZ) * math.cos(el), math.sin(el))); s.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    ground()
    allu = np.arange(0, C.LAP + 1, 3.0); rail_line(allu, -.35, 'railin'); rail_line(allu, -28.6, 'railin2'); rail_line(np.arange(1300, 1667 + 140, 3.0), 27.6, 'railout'); rail_line(np.arange(130, 930, 3.0), 28.5, 'railout2'); rail_line(np.arange(0, 196, 3.0), -.35, 'railch', chute=True)
    # 正面スタンド（走路から外へ：スロープ → 段々の客席 → ガラスの建物 → 屋根）
    conc = simple('conc', (.42, .41, .39), .85); T = []; 
    for i in range(22): T.append((-150, 285, -(44 + i * 1.0 + 1.0), -(44 + i * 1.0), -3, .3 + i * .52))
    boxes(T, 'tier', conc); glass = simple('glass', (.05, .08, .11), .08, coat=1); boxes([(-150, 285, -84, -67, -3, 11.5), (-150, 285, -84, -72, 14, 20), (-150, 285, -84, -74, 23, 29)], 'glassb', glass); boxes([(-153, 288, -86, -62, 11.5, 13.2), (-153, 288, -86, -66, 20, 21.6), (-155, 290, -88, -58, 29, 30.2)] + [(x, x + .8, -84, -63, 0, 29) for x in range(-150, 286, 16)], 'slab', simple('white', (.62, .62, .60), .6))
    V2 = []
    for i in range(16): V2.append((-150, 285, -(72 - i * .5), -(71.4 - i * .5), 13.2, 13.4 + (15 - i) * .33))
    boxes(V2, 'tier2', conc)
    for n in ('tier', 'glassb', 'slab', 'tier2'): bpy.data.objects[n].visible_shadow = False       # 冬の夕方でも走路に日が当たるように
    # 観客
    randmat('crowdcoat', [rgb(*c) for c in ((30, 30, 34), (52, 54, 62), (24, 28, 44), (92, 86, 78), (142, 128, 108), (180, 176, 168), (68, 46, 40), (120, 30, 34), (44, 62, 84), (34, 44, 38), (206, 200, 190), (28, 26, 26), (74, 74, 78), (196, 150, 60))]); randmat('crowdleg', [rgb(28, 30, 38), rgb(20, 20, 22), rgb(52, 56, 70), rgb(70, 62, 52)]); randmat('crowdhair', [rgb(20, 17, 16), rgb(28, 22, 19), rgb(48, 36, 28), rgb(24, 20, 20), rgb(90, 88, 88), rgb(176, 172, 164)])
    pts = []
    for y in np.arange(30.2, 43.5, .62): xs = np.arange(-150, 285, .60); xs = xs + rg.normal(0, .12, len(xs)); k = rg.random(len(xs)) < .93 * crowd; pts.append(np.c_[xs, -(y + rg.normal(0, .12, len(xs))), C.gz(xs, np.full(len(xs), -y))][k])
    for i in range(22): xs = np.arange(-149, 284, .56) + rg.normal(0, .08); k = rg.random(len(xs)) < .94 * crowd; pts.append(np.c_[xs, np.full(len(xs), -(44.5 + i)), np.full(len(xs), .3 + i * .52)][k])
    for i in range(16): xs = np.arange(-149, 284, .56) + rg.normal(0, .08); k = rg.random(len(xs)) < .9 * crowd; pts.append(np.c_[xs, np.full(len(xs), -(71.7 - i * .5)), np.full(len(xs), 13.4 + (15 - i) * .33)][k])
    ix = np.arange(-70, 230, .75)                                                              # 内馬場の観客
    for y in np.arange(31.5, 40, .9): k = rg.random(len(ix)) < .7 * crowd; pts.append(np.c_[ix + rg.normal(0, .2, len(ix)), np.full(len(ix), y + rg.normal(0, .1)), C.gz(ix, np.full(len(ix), y))][k])
    pts = np.concatenate(pts); which = rg.integers(0, 10, len(pts)); inn = pts[:, 1] > 0
    for k in range(10): scatter(f'cr{k}', person(k), pts[(which == k) & ~inn]); 
    for k in range(3): p = person(20 + k); p.data.transform(__import__('mathutils').Matrix.Rotation(math.pi, 4, 'Z')); scatter(f'ci{k}', p, pts[(which % 3 == k) & inn])
    # ゴール板・ターフビジョン・花壇
    gx = 0; quad_img('goalb', [(gx - .9, 1.0, .6), (gx + .9, 1.0, .6), (gx + .9, 1.0, 6.4), (gx - .9, 1.0, 6.4)], GEN + '/goal.png'); boxes([(gx - 1.05, gx + 1.05, 1.03, 1.35, -.2, 6.6)], 'goalp', simple('goalw', (.75, .74, .70), .4)); quad_img('goalb2', [(gx + .9, 1.38, .6), (gx - .9, 1.38, .6), (gx - .9, 1.38, 6.4), (gx + .9, 1.38, 6.4)], GEN + '/goal.png')
    boxes([(-126, -88, 58.1, 60, -2, 15.2)], 'visb', simple('visf', (.10, .10, .11), .5)); quad_img('vis', [(-125.4, 58, 1.8), (-88.6, 58, 1.8), (-88.6, 58, 14.8), (-125.4, 58, 14.8)], GEN + '/vision.png', emit=.55)
    quad_img('ban', [(-34, .55, .15), (46, .55, .15), (46, .55, .95), (-34, .55, .95)], GEN + '/banner.png'); fl = randmat('flower', [rgb(200, 24, 30), rgb(236, 190, 30), rgb(214, 60, 90), rgb(240, 236, 226), rgb(210, 90, 24)]); f = mesh('flo', [(-.12, -.12, 0), (.12, -.12, 0), (.12, .12, 0), (-.12, .12, 0), (0, 0, .28)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], fl); X = rg.uniform(-34, 46, 2600); Yy = rg.uniform(1.6, 3.6, 2600); k = np.abs(X) > 1.6; scatter('flos', f, np.c_[X, Yy, C.gz(X, Yy) + .05][k])
    # ハロン棒
    for k in range(2, 24, 2):
        s_ = C.TOT - k * 100; x, y, z, h = [float(q[0]) for q in C.pos(np.array([s_]), np.array([-1.2]))]; T_ = np.array([math.cos(h), math.sin(h), 0]); n = np.array([-math.sin(h), math.cos(h), 0]); c = np.array([x, y, z]); st = []
        mesh(f'hp{k}', tube(np.array([c - [0, 0, .3], c + [0, 0, 2.7]]), .10, 10), tubeF(2, 10), simple('polew', (.8, .8, .8), .4)); [mesh(f'hr{k}{i}', tube(np.array([c + [0, 0, .35 + i * .8], c + [0, 0, .75 + i * .8]]), .104, 10), tubeF(2, 10), simple('poler', (.65, .02, .03), .4)) for i in range(2)]
        for sg in (1, -1): p = c + [0, 0, 2.2] + n * .12 * sg; e_ = T_ * .30 * -sg; quad_img(f'hf{k}{sg}', [p - e_ + [0, 0, -.55], p + e_ + [0, 0, -.55], p + e_ + [0, 0, .6], p - e_ + [0, 0, .6]] if sg > 0 else [p - e_ + [0, 0, -.55], p + e_ + [0, 0, -.55], p + e_ + [0, 0, .6], p - e_ + [0, 0, .6]], f'{GEN}/f{k:02d}.png')
    # 木立と町並み
    tr = [tree(k, rnd) for k in range(12)]; P = []; 
    for _ in range(3200):
        a = rnd.random() * C.LAP; q = rnd.choice((44, 52, 66, 90, 130, 180)) + rnd.uniform(-4, 14); home = a < 230 or a > 1240
        if home: q += 120
        x, y, h = C.rail(np.array([a])); X, Y = float(x[0] - q * math.sin(h[0])), float(y[0] + q * math.cos(h[0]))
        cx, cy = 401 - math.cos(math.radians(43)) * 90, 234 + math.sin(math.radians(43)) * 90; t_ = np.clip(((X - 254) * 147 + (Y - 370) * -136) / (147 ** 2 + 136 ** 2), -.6, 1.1); dc = math.hypot(X - 254 - 147 * t_, Y - 370 + 136 * t_)
        if dc < 48 or q < 74 and 900 < a < 1240: continue
        P.append((X, Y, float(C.gz(np.array([X]), np.array([Y]))[0]) - .2))
    P = np.array(P); wh = rg.integers(0, 12, len(P)); [scatter(f'trs{k}', tr[k], P[wh == k]) for k in range(12)]
    b = mesh('hs', *box(-6, 6, -5, 5, -4, 7), randmat('house', [rgb(200, 196, 188), rgb(170, 164, 156), rgb(150, 140, 128), rgb(186, 176, 160), rgb(128, 128, 134)]), False); b2 = mesh('hb', *box(-14, 14, -8, 8, -4, 26), randmat('bldg', [rgb(196, 194, 190), rgb(170, 172, 176), rgb(188, 178, 164)]), False); Q, Q2 = [], []
    for _ in range(1500):
        a = rnd.random() * 6.283; r = rnd.uniform(430, 1250); X, Y = 100 + r * math.cos(a), 135 + r * math.sin(a) * .9
        if Y < -60 and abs(X - 70) < 260: continue
        (Q2 if rnd.random() < .10 and r > 560 else Q).append((X, Y, 0))
    scatter('hss', b, Q); scatter('hbs', b2, Q2)
    # 遠くのかすみ：カメラからの距離で空の色に寄せる
    for m in bpy.data.materials:
        if not m.node_tree or m.name.startswith('mvis'): continue
        N, L = m.node_tree.nodes, m.node_tree.links; out = next((q for q in N if q.type == 'OUTPUT_MATERIAL'), None)
        if out: haze(m, N, L, out)


def haze(m, N, L, out):
    src = out.inputs[0].links[0].from_socket; cd = N.new('ShaderNodeCameraData'); lp = N.new('ShaderNodeLightPath'); mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 230; mr.inputs['From Max'].default_value = 1900; mr.inputs['To Max'].default_value = .66; L.new(cd.outputs['View Distance'], mr.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(mr.outputs[0], mu.inputs[0]); L.new(lp.outputs['Is Camera Ray'], mu.inputs[1]); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*HAZE, 1); em.inputs[1].default_value = .85; mx = N.new('ShaderNodeMixShader'); L.new(mu.outputs[0], mx.inputs[0]); L.new(src, mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])


def gate():
    """発馬機。返り値の扉は開くときに動かす"""
    x, y, z, h = C.pos(np.array([0.]), np.array([0.])); h = float(h[0]); o = np.array([x[0], y[0], z[0]]); T = np.array([math.cos(h), math.sin(h), 0]); N_ = np.array([-math.sin(h), math.cos(h), 0]); W = lambda a, b, c: o + T * a + N_ * b + np.array([0, 0, c]); gm = simple('gateg', (.02, .22, .12), .45); wm = simple('gatew', (.78, .78, .76), .4); pd = simple('gatep', (.05, .12, .30), .7); V, F, V2, F2 = [], [], [], []
    def bx(a0, a1, b0, b1, c0, c1, VV, FF): v = [tuple(W(a, b, c)) for a in (a0, a1) for b in (b0, b1) for c in (c0, c1)]; k = len(VV); VV += v; FF += [tuple(i + k for i in q) for q in box(0, 1, 0, 1, 0, 1)[1]]
    e = [2.0 + 1.22 * (i - .5) for i in range(17)]
    for b in e: bx(-2.9, .25, b - .05, b + .05, .55, 1.75, V2, F2); bx(.05, .22, b - .06, b + .06, 0, 2.75, V, F); bx(-2.9, -2.75, b - .05, b + .05, 0, 2.75, V, F)
    bx(-3.1, .35, e[0] - .4, e[-1] + .4, 2.75, 3.15, V, F); bx(.2, .5, e[0] - .4, e[-1] + .4, 2.62, 3.3, V, F)
    objs = [mesh('gateA', V, F, wm, False), mesh('gateB', V2, F2, pd, False)]
    for i in range(16): b = 2.0 + 1.22 * i; c = W(.52, b, 2.96); r = N_ * .26; objs.append(quad_img(f'gn{i+1}', [c - r - [0, 0, .26], c + r - [0, 0, .26], c + r + [0, 0, .26], c - r + [0, 0, .26]], f'{GEN}/g{i+1:02d}.png'))
    doors = []
    for i in range(16):
        for sg in (1, -1): hb = 2.0 + 1.22 * i + sg * .58; d = mesh(f'door{i}{sg}', [(0, 0, .62), (0, -sg * .56, .62), (0, -sg * .56, 1.52), (0, 0, 1.52)], [(0, 1, 2, 3)], gm, False); d.location = W(.12, hb, 0); d.rotation_euler = (0, 0, h); doors.append((d, sg, h)); objs.append(d)
    return objs, doors


def tufts(pts, seed=1):
    """近くを映すカットだけ、本物の草の束を生やす"""
    rg = np.random.default_rng(seed); src = []
    for k in range(5):
        V, F = [], []
        for i in range(34):
            a, r = rg.random() * 6.28, rg.random() ** .6 * .11; b = np.array([r * math.cos(a), r * math.sin(a), 0]); L_ = rg.uniform(.05, .11); w = .0028; d = np.array([rg.normal(0, .5), rg.normal(0, .5), 1.2]); d /= np.linalg.norm(d); s = np.array([math.cos(a), math.sin(a), 0]) * w; j = len(V); V += [b - s, b + s, b + d * L_ * .6 + s * .8, b + d * L_ * .6 - s * .8, b + d * L_ + np.array([d[0], d[1], -.3]) * L_ * .25]; F += [(j, j + 1, j + 2, j + 3), (j + 3, j + 2, j + 4)]
        src.append(mesh(f'tf{k}', V, F, bpy.data.materials.get('tuft') or randmat('tuft', [rgb(94, 124, 48), rgb(112, 138, 58), rgb(82, 110, 42), rgb(140, 142, 78), rgb(104, 130, 54)], .6)))
    w = rg.integers(0, 5, len(pts)); [scatter(f'tfs{k}', src[k], pts[w == k]) for k in range(5)]

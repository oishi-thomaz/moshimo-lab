"""16頭ぶんの馬体・馬具・騎手を作り、毎コマ形を更新する"""
import bpy, numpy as np, os, math
from scipy.spatial import cKDTree
import horse as HH
from data import H as CAST, CAP
GEN = os.environ.get('ARIMA_GEN', '/home/claude/work/gen')
HERE = os.path.dirname(os.path.abspath(__file__))
lin = lambda c: np.where(np.array(c) <= .04045, np.array(c) / 12.92, ((np.array(c) + .055) / 1.055) ** 2.4)
rgb = lambda r, g, b: lin(np.array([r, g, b]) / 255.)
#            体        黒い部分（脚・鼻）  たてがみ・尾   腹・脇の色
COAT = {'chestnut': (rgb(138, 74, 38), rgb(112, 58, 30), rgb(78, 44, 26), rgb(168, 100, 56)), 'chestnut2': (rgb(166, 92, 46), rgb(150, 82, 42), rgb(172, 104, 56), rgb(190, 122, 70)),
        'bay': (rgb(112, 60, 32), rgb(24, 18, 16), rgb(18, 14, 13), rgb(140, 82, 46)), 'bay2': (rgb(104, 52, 28), rgb(26, 18, 16), rgb(20, 14, 13), rgb(132, 72, 40)), 'bay3': (rgb(74, 42, 26), rgb(20, 15, 14), rgb(16, 12, 12), rgb(98, 60, 36)), 'bay4': (rgb(118, 68, 36), rgb(24, 18, 16), rgb(18, 14, 13), rgb(150, 94, 54)),
        'dark': (rgb(50, 34, 26), rgb(18, 14, 13), rgb(14, 11, 11), rgb(72, 48, 34)), 'dark2': (rgb(40, 28, 23), rgb(16, 13, 12), rgb(13, 11, 11), rgb(62, 42, 30)), 'dark3': (rgb(56, 38, 28), rgb(20, 15, 14), rgb(15, 12, 11), rgb(78, 52, 36)),
        'black': (rgb(30, 24, 23), rgb(15, 12, 12), rgb(11, 10, 10), rgb(46, 33, 27)), 'black2': (rgb(24, 21, 21), rgb(13, 12, 12), rgb(10, 9, 10), rgb(38, 30, 27)),
        'grey': (rgb(112, 110, 110), rgb(52, 50, 51), rgb(66, 64, 66), rgb(150, 148, 147))}


def link(o): bpy.context.scene.collection.objects.link(o); return o


def mesh(name, V, F, mat=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(int(i) for i in f) for f in F]); 
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if mat: me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']


def simple(name, col, rough=.5, spec=.5, coat=0, metal=0):
    m = bpy.data.materials.get(name)
    if m: return m
    m, N, L, b = nodes(name); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Coat Weight'].default_value = coat; b.inputs['Metallic'].default_value = metal; return m


def coatmat(kind):
    m = bpy.data.materials.get('coat' + kind)
    if m: return m
    m, N, L, b = nodes('coat' + kind); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'col'; r = N.new('ShaderNodeAttribute'); r.attribute_name = 'rest'; k = N.new('ShaderNodeAttribute'); k.attribute_name = 'kind'
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 5; n1.inputs['Detail'].default_value = 4; L.new(r.outputs['Vector'], n1.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .80; mr.inputs['To Max'].default_value = 1.22; L.new(n1.outputs[0], mr.inputs[0])
    mul = N.new('ShaderNodeVectorMath'); mul.operation = 'SCALE'; L.new(a.outputs['Color'], mul.inputs[0]); src = mr.outputs[0]
    if kind == 'grey':                                                                 # 銭形（れんがみたいなまだら）
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 17; w = N.new('ShaderNodeMapRange'); w.inputs['From Min'].default_value = .18; w.inputs['From Max'].default_value = .62; w.inputs['To Min'].default_value = 1.35; w.inputs['To Max'].default_value = .55; L.new(r.outputs['Vector'], v.inputs['Vector']); L.new(v.outputs['Distance'], w.inputs[0]); mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L.new(w.outputs[0], mm.inputs[0]); L.new(src, mm.inputs[1]); mx = N.new('ShaderNodeMix'); L.new(k.outputs['Fac'], mx.inputs[0]); L.new(mm.outputs[0], mx.inputs[2]); mx.inputs[3].default_value = 1; src = mx.outputs[0]
    L.new(src, mul.inputs['Scale']); L.new(mul.outputs[0], b.inputs['Base Color'])
    # 毛並みと筋肉・血管の凹凸
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (4, 5, 6); L.new(r.outputs['Vector'], mp.inputs[0]); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.05; n2.inputs['Detail'].default_value = 2.5; L.new(mp.outputs[0], n2.inputs['Vector'])
    mp3 = N.new('ShaderNodeMapping'); mp3.inputs['Scale'].default_value = (60, 260, 260); L.new(r.outputs['Vector'], mp3.inputs[0]); n3 = N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 1; L.new(mp3.outputs[0], n3.inputs['Vector'])
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'musc'; ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L.new(n2.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .7; L.new(at.outputs['Fac'], ad.inputs[2])
    b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .34; b1.inputs['Distance'].default_value = .022; L.new(ad.outputs[0], b1.inputs['Height']); b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .12; b2.inputs['Distance'].default_value = .002; L.new(n3.outputs[0], b2.inputs['Height']); L.new(b1.outputs[0], b2.inputs['Normal']); L.new(b2.outputs[0], b.inputs['Normal'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = .44; rr.inputs['To Max'].default_value = .62; L.new(k.outputs['Fac'], rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value = .5; b.inputs['Sheen Weight'].default_value = .16; b.inputs['Sheen Roughness'].default_value = .4
    return m


def texmat(name, path, rough=.6, sheen=0):
    m, N, L, b = nodes(name); t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True); L.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Sheen Weight'].default_value = sheen
    if sheen: n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; tc = N.new('ShaderNodeAttribute'); tc.attribute_name = 'rest'; L.new(tc.outputs['Vector'], n.inputs['Vector']); q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .6; q.inputs['Distance'].default_value = .02; L.new(n.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Normal'])
    return m


def attr(me, name, val, typ='FLOAT_VECTOR'):
    a = me.attributes.get(name) or me.attributes.new(name, typ, 'POINT'); a.data.foreach_set({'FLOAT_VECTOR': 'vector', 'FLOAT_COLOR': 'color', 'FLOAT': 'value'}[typ], np.asarray(val, np.float32).ravel())


def normals(V, F):
    n = np.zeros_like(V); a = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); [np.add.at(n, F[:, k], a) for k in range(F.shape[1])]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


class Shared:
    def __init__(s):
        s.b = b = HH.Base(); V, F = b.V, b.F; X, Y, Z = V.T; s.N = normals(V, F); hd = b.w[:, HH.BI['head']]
        # 首と頭の細部：頭は鼻先へ向かう軸で測る（0=うなじ 1=鼻先）
        ax = HH.RJ['NOSE'] - HH.RJ['N3']; L = np.linalg.norm(ax); u = ax / L; q = np.c_[X, Z] - HH.RJ['N3']; s.ha = q @ u / L; s.hp = q @ np.array([-u[1], u[0]]) ; s.hd = hd
        lm = np.zeros(len(V)); s.leg = {}
        for S in 'LR':
            for a, bs in (('f', 'uce'), ('h', 'smp')): s.leg[a + S] = b.w[:, [HH.BI[a + c + S] for c in bs]].sum(1)
        # 筋肉の陰影：肩・肘・肋・腿・頸溝の線
        def ridge(pts, w, amp, y=.06):
            P = np.array(pts); P = np.c_[-P[:, 0], P[:, 1] + HH.G]; d = np.full(len(V), 9.)
            for i in range(len(P) - 1): a, c = P[i], P[i + 1]; t = np.clip(((np.c_[X, Z] - a) @ (c - a)) / ((c - a) @ (c - a)), 0, 1); d = np.minimum(d, np.linalg.norm(np.c_[X, Z] - (a + t[:, None] * (c - a)), axis=1))
            return amp * np.exp(-(d / w) ** 2) * (np.abs(Y) > y)
        m = ridge([(.98, 1.08), (.86, .82), (.72, .66)], .035, -.9) + ridge([(1.12, .98), (1.06, .74), (.95, .62)], .035, -.8) + ridge([(.92, .72), (.86, .62), (.90, .5)], .05, .7) + ridge([(1.98, .92), (1.93, .72), (1.86, .56)], .035, -.7) + ridge([(2.12, .82), (2.08, .6), (2.06, .42)], .03, -.8) + ridge([(1.80, 1.0), (1.76, .80), (1.72, .64)], .04, -.6) + ridge([(.38, 1.30), (.56, 1.05), (.70, .84)], .025, -.7) + ridge([(2.0, .45), (2.05, .32), (2.08, .2)], .02, .6) + ridge([(.86, .42), (.87, .25), (.86, .1)], .018, -.5)
        for i in range(7): x = 1.16 + i * .062; m += ridge([(x, .86), (x + .05, .66)], .013, -.28)
        s.musc = m
        # ゼッケンの面を胴に沿わせる（馬の右・左）
        from mathutils.bvhtree import BVHTree; from mathutils import Vector
        T = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(f) for f in F]); nx, na = 12, 20; C = []; UV = []; FC = []
        xs = np.linspace(-1.64, -.98, nx); an = np.linspace(-1, 1, na * 2)
        for i, x in enumerate(xs):
            for a in an:
                th = a * R_(92 + 3 * i / nx); o = Vector((x, 0, .64 + HH.G)); d = Vector((0, math.sin(th), math.cos(th))); h = T.ray_cast(o + d * 1.0, -d, 1.0); p = h[0] if h[0] else o + d * .35; C.append(np.array(p + d * .018))
        C = np.array(C).reshape(nx, na * 2, 3); 
        for _ in range(3): C[1:-1] = .25 * C[:-2] + .5 * C[1:-1] + .25 * C[2:]
        for i in range(nx - 1):
            for j in range(na * 2 - 1):
                if j == na - 1: continue
                FC.append((i * na * 2 + j, (i + 1) * na * 2 + j, (i + 1) * na * 2 + j + 1, i * na * 2 + j + 1)); r = j >= na    # Y+ = 馬の左側
                vv = lambda jj: (1 - (abs(an[jj]) - .06) / .94)
                uu = lambda ii: ((1 - ii / (nx - 1)) if r else 1 + ii / (nx - 1)) * .5                                                  # 左側から見ると前は左
                UV += [(uu(i), vv(j)), (uu(i + 1), vv(j)), (uu(i + 1), vv(j + 1)), (uu(i), vv(j + 1))]
        s.cV, s.cF, s.cUV = C.reshape(-1, 3), FC, UV
        # 鞍・腹帯（帯は胴のまわり1周）
        def hoop(x, wd, off, a0=0, a1=2 * np.pi, k=56):
            P = []
            for a in np.linspace(a0, a1, k):
                for dx in (-wd / 2, wd / 2):
                    d = Vector((0, math.sin(a), math.cos(a))); o = Vector((x + dx, 0, .80 + HH.G)); h = T.ray_cast(o + d, -d, 1.2); p = h[0] if h[0] else o + d * .3; P.append(np.array(p + d * off))
            return np.array(P), [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k - 1)]
        s.girth = [hoop(-1.02, .045, .009), hoop(-1.10, .045, .009)]
        g = []; f = []
        for i, t in enumerate(np.linspace(0, 1, 9)):
            x = -.98 - .42 * t; top = T.ray_cast(Vector((x, 0, 2.6)), Vector((0, 0, -1)), 2); z = top[0].z + .035 + .03 * (2 * t - 1) ** 2; wd = .06 + .10 * math.sin(math.pi * min(1, t * .8 + .1))
            for a in np.linspace(-1, 1, 9): g.append((x, a * wd, z - .10 * abs(a) ** 2.2))
        s.sadV = np.array(g); s.sadF = [(i * 9 + j, i * 9 + j + 1, (i + 1) * 9 + j + 1, (i + 1) * 9 + j) for i in range(8) for j in range(8)]
        fl = []; ff = []                                                                   # あぶみ革とあぶみ
        for sg in (1, -1):
            k0 = len(fl)
            for z, y, x in ((1.55, .20, -1.12), (1.42, .30, -1.10), (1.30, .335, -1.08)):
                for dx in (-.012, .012): fl.append((x + dx, sg * y, z))
            ff += [(k0, k0 + 1, k0 + 3, k0 + 2), (k0 + 2, k0 + 3, k0 + 5, k0 + 4)]; k0 = len(fl); fl += [(-1.14, sg * .28, 1.235), (-1.14, sg * .39, 1.235), (-1.02, sg * .39, 1.235), (-1.02, sg * .28, 1.235), (-1.08, sg * .335, 1.31)]; ff += [(k0, k0 + 1, k0 + 2, k0 + 3), (k0, k0 + 4, k0 + 1), (k0 + 2, k0 + 4, k0 + 3)]
        s.stV, s.stF = np.array(fl), ff
        s.tw = [b.near(v) for v in [s.cV] + [q[0] for q in s.girth]]
        d = np.load(os.path.join(HERE, 'horse_raw.npz'), allow_pickle=True); ey = []; ef = []; k0 = 0
        for sg in (1, -1):                                                                 # 目玉
            c = np.array([-.17, sg * .098, 1.455 + HH.G]); nl, nm = 8, 12
            for i in range(nl + 1):
                for j in range(nm): t = math.pi * i / nl; p = 2 * math.pi * j / nm; ey.append(c + .024 * np.array([math.sin(t) * math.cos(p), math.cos(t) * sg, math.sin(t) * math.sin(p)]))
            ef += [(k0 + i * nm + j, k0 + i * nm + (j + 1) % nm, k0 + (i + 1) * nm + (j + 1) % nm, k0 + (i + 1) * nm + j) for i in range(nl) for j in range(nm)]; k0 = len(ey)
        s.eyV, s.eyF = np.array(ey), ef
        cu = []; cf = []; k0 = 0                                                              # ブリンカーのカップ（目の後ろに立つ半球）
        for sg in (1, -1):
            c = np.array([-.17, sg * .10, 1.455 + HH.G]); 
            for i in range(5):
                for j in range(9): t = math.pi / 2 * i / 4; p = math.pi * (.5 + j / 8); cu.append(c + np.array([.055 * math.sin(t) * math.cos(p) - .012, sg * (.045 * math.cos(t) + .004), .055 * math.sin(t) * math.sin(p)]))
            cf += [(k0 + i * 9 + j, k0 + i * 9 + j + 1, k0 + (i + 1) * 9 + j + 1, k0 + (i + 1) * 9 + j) for i in range(4) for j in range(8)]; k0 = len(cu)
        s.cuV, s.cuF = np.array(cu), cf
        # 騎手
        j = np.load(os.path.join(HERE, 'jockey.npz')); s.j = {k: j[k] for k in j.files}; F = s.j['F']; pt = s.j['part']; s.jpart = pt.argmax(1); r = s.j['rest']; up = pt[:, 4]
        inf = np.where(s.jpart == 0, .020, np.where(s.jpart == 4, .017, np.where(s.jpart == 1, .012, np.where(s.jpart >= 6, 0, .008)))); inf = inf * np.where((s.jpart == 6), 0, 1); s.jV = {k: s.j['V' + k] - 0 for k in 'ABCD'}
        for k in s.jV: n = normals(s.jV[k], F); n = n if (n * (s.jV[k] - s.jV[k].mean(0))).sum() > 0 else -n; s.jV[k] = s.jV[k] + n * inf[:, None]
        fp = np.stack([pt[F].mean(1)], 0)[0]; reg = fp.argmax(1); fz = r[F][:, :, 2].mean(1); mat = np.select([reg == 0, reg == 4, reg == 1, (reg == 2) & (fz > .43), reg == 2, reg == 3, reg == 5], [0, 0, 1, 1, 2, 2, 3], 4); s.jM = mat; s.jF = F
        # 勝負服の貼り付け：胴は正面投影、袖は肩→手首
        x, y, z = r.T; sh = np.array([.165, 1.32]); wr = np.array([r[s.jpart == 5][:, 0].max() - .08, r[(s.jpart == 5) & (x > 0)][:, 2].mean() + .06]); A = wr - sh; AL = np.linalg.norm(A); A /= AL; UV = np.zeros((len(F), 4, 2))
        for k in range(4):
            v = r[F[:, k]]; tu = np.clip((v[:, 0] + .215) / .43, .002, .998); tv = np.clip((v[:, 2] - .84) / .50, .002, .998); ax_ = np.c_[np.abs(v[:, 0]), v[:, 2]] - sh; au = np.clip(ax_ @ A / AL, .002, .998); av = np.clip((ax_ @ np.array([-A[1], A[0]])) / .15 + .5, .002, .998); arm = reg == 4; UV[:, k, 0] = np.where(arm, .5 + au * .5, tu * .5); UV[:, k, 1] = np.where(arm, av, tv)
        s.jUV = UV.reshape(-1, 2)
        # 帽子・ゴーグル（頭の骨の座標で作って、姿勢ごとの頭の行列でのせる）
        hv = r[(s.jpart == 6) & (z > 1.40)]; c = np.array([0, hv[:, 1].mean(), 1.512]); s.hc = c; hx, hy = .102, .132; P = []; Q = []
        for i in range(10):
            for k in range(28): t = math.pi * .60 * i / 9; p = 2 * math.pi * k / 28; fr = max(0, -math.sin(p)); low = 1.25 - .55 * fr * (i / 9) ** 3; P.append(c + np.array([hx * math.sin(t) * math.cos(p), hy * math.sin(t) * math.sin(p) + .012, .122 * math.cos(t) * (1 if math.cos(t) > 0 else low) + .006]))
        Q = [(i * 28 + k, i * 28 + (k + 1) % 28, (i + 1) * 28 + (k + 1) % 28, (i + 1) * 28 + k) for i in range(9) for k in range(28)]
        k0 = len(P)                                                                            # つば
        for i in range(2):
            for k in range(11): p = math.pi * (1.18 + .64 * k / 10); rr = 1 + .40 * i * math.sin(math.pi * k / 10); P.append(c + np.array([hx * rr * math.cos(p) * .99, hy * rr * math.sin(p) + .004, .022 - .020 * i]))
        Q += [(k0 + k, k0 + k + 1, k0 + 11 + k + 1, k0 + 11 + k) for k in range(10)]; s.hV, s.hF = np.array(P), Q
        P = []
        for i in range(4):
            for k in range(15): p = math.pi * (1.08 + .84 * k / 14); P.append(c + np.array([.088 * math.cos(p), .112 * math.sin(p) - .006 * math.sin(math.pi * i / 3), -.012 - .044 * i / 3]))
        s.gV = np.array(P); s.gF = [(i * 15 + k, i * 15 + k + 1, (i + 1) * 15 + k + 1, (i + 1) * 15 + k) for i in range(3) for k in range(14)]
        sc = (s.jpart == 6) & (z > 1.475); ce = s.hc + [0, .012, 0]
        for k in s.jV:
            Hk = s.j['H' + k]; cw = (Hk @ np.r_[ce, 1])[:3]; cw = np.array([-cw[1], cw[0], cw[2]]); s.jV[k][sc] = cw + (s.jV[k][sc] - cw) * .80
        s.jW = dict(L=r[(s.jpart == 5) & (x > 0)].mean(0)); s.hi = {q: np.where((s.jpart == 5) & ((x > 0) if q == 'L' else (x < 0)))[0] for q in 'LR'}
        # たてがみ・尾の毛束の根元
        crest = np.where((np.abs(Y) < .035) & (Z > 1.55) & (X > -.90) & (X < -.30) & (s.N[:, 2] > .3))[0]; s.crest = crest
        s.rng = np.random.default_rng(3)


R_ = np.radians


def tube(P, r, k=5):
    """折れ線を細い管に。P:(n,3)"""
    n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; A = np.cross(T, [0, 0, 1.]); A /= np.linalg.norm(A, axis=1, keepdims=True) + 1e-9; B = np.cross(T, A); a = np.arange(k) * 2 * np.pi / k; return (P[:, None] + r * (np.cos(a)[None, :, None] * A[:, None] + np.sin(a)[None, :, None] * B[:, None])).reshape(-1, 3)


def tubeF(n, k=5, o=0): return [(o + i * k + j, o + i * k + (j + 1) % k, o + (i + 1) * k + (j + 1) % k, o + (i + 1) * k + j) for i in range(n - 1) for j in range(k)]


class Actor:
    NM, NT, SG = 230, 260, 6

    def __init__(a, sh, h):
        a.s, a.h = sh, h; s = sh; b = s.b; V, F = b.V, b.F; X, Y, Z = V.T; n = h['n']; a.objs = []; body, pts, hair, belly = COAT[h['coat']]; col = np.tile(body, (len(V), 1)); kind = np.zeros(len(V)); g = lambda t: np.clip(t, 0, 1)[:, None]; mix = lambda c, t: col * (1 - g(t)) + np.array(c) * g(t)
        rs = np.random.default_rng(n * 7)
        col = mix(belly, np.clip((1.12 - Z) / .16, 0, 1) * (np.abs(X + 1.4) < .75) * .8); col = mix(body * .72, np.clip((Z - 1.45) / .16, 0, 1) * (X < -.7) * .55)
        for k, w in s.leg.items():                                                           # 脚先は黒く（栗毛はほぼ同じ色）
            t = np.clip((w - .5) * 3, 0, 1) * np.clip((.78 if k[0] == 'f' else .74) - Z, 0, .22) / .22; col = mix(pts, t)
            sd = (Y > 0) if k[1] == 'L' else (Y < 0); fr = (X > -1.4) if k[0] == 'f' else (X < -1.4); on = sd & fr & (w > .4)
            if k in h['sock']: q = h['sock'][k]; e = np.clip((q + rs.normal(0, .01) + .02 * np.sin(np.arctan2(Y, X + 1.4) * 9) - Z) / .02, 0, 1) * on; col = mix((.80, .77, .73), e); kind = np.maximum(kind, e)
            if k in h.get('band', {}): e = ((Z > .24) & (Z < .46) & on) * 1.; col = mix((.86, .86, .86), e); kind = np.maximum(kind, e); e = ((Z > .33) & (Z < .37) & on) * 1.; col = mix((.02, .04, .22), e)
            col = mix((.030, .026, .024) if k not in h['sock'] else (.12, .09, .07), np.clip((.085 - Z) / .012, 0, 1) * on)
        ha, hp, hd = s.ha, s.hp, s.hd > .6; col = mix(pts * .8, np.clip((ha - .70) / .22, 0, 1) * hd * (.9 if h['coat'][:4] != 'ches' else .5))
        f = np.clip((s.N[:, 0] * .72 + s.N[:, 2] * .69 - .55) / .2, 0, 1) * hd               # 顔の正面
        fc = {'star': np.exp(-((ha - .27) / .055) ** 2 - (Y / .026) ** 2) * 1.6, 'snip': np.exp(-((ha - .90) / .10) ** 2 - (Y / .038) ** 2) * 1.8, 'blaze': np.clip((.050 - np.abs(Y)) / .012, 0, 1) * (ha > .14), 'white': np.clip((ha - .02) / .1, 0, 1) * .95, '': 0 * ha}[h['face']]
        fac = fc * (f if h['face'] != 'white' else hd); 
        if h['face'] == 'snip': fac = fc * hd * (s.N[:, 0] > .1)
        if h['face'] == 'star': fac = fac + .5 * np.exp(-((ha - .50) / .20) ** 2 - (Y / .012) ** 2) * f * (n == 13)
        col = mix((.80, .77, .74), fac); kind = np.maximum(kind, np.clip(fac, 0, 1))
        ear = hd & (hp > .10) & (ha < .12) & (np.abs(Y) > .03) & (Z > 2.16)
        if 'hood' in h:                                                                       # メンコ：うなじ〜鼻の上まで。目のまわりは開ける
            ed = np.sqrt((X + .17) ** 2 + (Z - 1.455 - HH.G) ** 2); e = np.clip((ha - .00) / .06, 0, 1) * np.clip((.60 - ha) / .03, 0, 1) * np.clip((ed - .032) / .012, 0, 1) * hd * ~ear; col = mix(h['hood'], e); kind = np.maximum(kind, e); col = mix(h['ear'], ear * 1.); kind = np.maximum(kind, ear * 1.)
        for key, r0, r1 in (('noseband', .60, .70),):
            if key in h: e = (hd & (ha > r0) & (ha < r1)) * 1.; col = mix(h[key], e); kind = np.maximum(kind, e)
        bl = (hd & ((np.abs(ha - .62) < .020) | (np.abs(ha - .06) < .02) | ((np.abs(hp + .02 - (.62 - ha) * .06) < .014) & (ha < .62) & (ha > .06)))) * 1.; col = mix((.018, .012, .010) if n != 3 else (.82, .82, .80), bl); kind = np.maximum(kind, bl)
        for key, sg in (('cheek', 0), ('cheekL', 1)):                                         # チークピーシズ
            if key in h: e = (hd & (ha > .12) & (ha < .56) & (np.abs(hp + .02) < .034) & (np.abs(Y) > .04) & ((Y * sg >= 0) if sg else True)) * 1.; col = mix(h[key], e); kind = np.maximum(kind, e)
        a.o = mesh(f'body{n}', V, F, coatmat('grey' if h['coat'] == 'grey' else 'std')); me = a.o.data; attr(me, 'col', np.c_[col, np.ones(len(col))], 'FLOAT_COLOR'); attr(me, 'rest', V + n * 3.7); attr(me, 'kind', kind, 'FLOAT'); attr(me, 'musc', s.musc, 'FLOAT')
        # 馬具（胴に付くもの）
        th = [(s.cV, s.cF, texmat(f'cloth{n}', f'{GEN}/cloth{n:02d}.png', .75), s.cUV)] + [(v, f, simple('girth', (.82, .82, .80), .7) if n not in (6, 9) else simple(f'girth{n}', (.02, .02, .02) if n == 6 else (.02, .10, .30), .6), None) for v, f in s.girth] + [(s.sadV, s.sadF, simple('saddle', (.030, .022, .018), .38, coat=.3), None), (s.stV, s.stF, simple('stirrup', (.35, .35, .36), .35, metal=.6), None)]
        a.tho = []
        for i, (v, f, m, uv) in enumerate(th):
            o = mesh(f'tack{n}_{i}', v, f, m); a.tho.append((o, v))
            if uv: o.data.uv_layers.new().data.foreach_set('uv', np.array(uv, np.float32).ravel())
        a.hdg = [(mesh(f'eye{n}', s.eyV, s.eyF, simple('eye', (.006, .004, .003), .06, coat=1)), s.eyV)]
        if 'cup' in h: a.hdg.append((mesh(f'cup{n}', s.cuV, s.cuF, simple(f'cup{n}', h['cup'], .45)), s.cuV))
        # 手綱
        a.rn = 12; a.rein = mesh(f'rein{n}', np.zeros((a.rn * 5 * 2, 3)), tubeF(a.rn) + tubeF(a.rn, o=a.rn * 5), simple(f'rein{n}', h['rein'], .5))
        # 騎手
        a.j = mesh(f'jk{n}', s.jV['A'], s.jF, texmat(f'silk{n}', f'{GEN}/silk{n:02d}.png', .42, .25)); me = a.j.data
        for m in (simple('breech', (.80, .80, .79), .6), simple('boot', (.012, .011, .011), .22, coat=.4), simple('glove', (.03, .03, .032), .6), simple('skin', (.50, .29, .19), .5)): me.materials.append(m)
        me.polygons.foreach_set('material_index', s.jM.astype(np.int32)); me.uv_layers.new().data.foreach_set('uv', s.jUV.astype(np.float32).ravel()); attr(me, 'rest', s.j['rest'] * 1.0 + n)
        a.cap = mesh(f'cap{n}', s.hV, s.hF, simple(f'cap{h["w"]}', CAP[h['w']], .28, coat=.5)); a.gog = mesh(f'gog{n}', s.gV, s.gF, simple('goggle', (.012, .012, .015), .08, coat=1)); a.whip = mesh(f'whip{n}', np.zeros((8 * 5, 3)), tubeF(8), simple('whip', (.015, .013, .012), .5))
        # 毛束：帯状の細い面
        def strips(k): return [(i * a.SG * 2 + 2 * j, i * a.SG * 2 + 2 * j + 1, i * a.SG * 2 + 2 * j + 3, i * a.SG * 2 + 2 * j + 2) for i in range(k) for j in range(a.SG - 1)]
        hm = simple('hair' + h['coat'], hair, .42); a.mane = mesh(f'mane{n}', np.zeros((a.NM * a.SG * 2, 3)), strips(a.NM), hm); a.tail = mesh(f'tail{n}', np.zeros((a.NT * a.SG * 2, 3)), strips(a.NT), hm)
        t = rs.random(a.NM); a.mt = np.sort(t); a.mr = rs.normal(size=(a.NM, 6)); a.ml = rs.uniform(.10, .19, a.NM) * (1 if h['coat'] != 'black2' else .8); a.tr = rs.normal(size=(a.NT, 6)); a.tl = rs.uniform(.70, .98, a.NT); a.all = [a.o, a.j, a.rein, a.cap, a.gog, a.whip, a.mane, a.tail] + [o for o, _ in a.tho] + [o for o, _ in a.hdg]

    def shape(a, ph, st):
        """形（馬の座標）を返す。ph=歩様位相, st: ride=0道中..1追う, up=1でゴール後の起き上がり, whip, t=秒, spd"""
        s, h = a.s, a.h; g = dict(h['gait']); g.update(st.get('gait', {})); M, at = HH.pose(ph, g); return a.dress(M, at, ph, st), at

    def shape_from(a, M, st):
        J = HH.RJ; B = HH.BI; at = dict(saddle=M[B['tho']], head=M[B['head']], tail=J['TR'], pel=0., C=J['T'], pit=0., M=M); return a.dress(M, at, .4, st)

    def dress(a, M, at, ph, st):
        s, h = a.s, a.h; out = []; out.append(s.b.skin(M)); S = at['saddle']; ride, up = st.get('ride', 0), st.get('up', 0); tt = st['t']
        # 騎手：馬の上下動をひざで吸収。追うときは首の動きに合わせて前後に押す
        c = math.cos(2 * math.pi * (ph - .42)); wB = ride * (.5 + .5 * c); wC = ride * (.5 - .5 * c); wA = (1 - ride); w = dict(A=wA * (1 - up), B=wB * (1 - up), C=wC * (1 - up), D=up); jv = sum(w[k] * s.jV[k] for k in 'ABCD'); C0 = HH.RJ['T']; bz = at['C'][1] - C0[1]; Sj = HH.xf(at['pit'] * .25, C0, C0 + [0, bz * .55 - .035]); wv = .004 * np.sin(jv[:, 0] * 34 + tt * 38 + h['n']) * (s.jpart == 0) * np.clip(-(jv[:, 0] + .95) * 3, 0, 1); jv = jv + np.c_[0 * wv, 0 * wv, wv]; J = HH.app(Sj, jv); out.append(J)
        Hm = sum(w[k] * s.j['H' + k] for k in 'ABCD'); tr = lambda P: HH.app(Sj, (lambda q: np.c_[-q[:, 1], q[:, 0], q[:, 2]])((Hm @ np.c_[P, np.ones(len(P))].T).T[:, :3])); 
        # 手綱：はみ → 手
        rv = []
        for q, sg in (('L', 1), ('R', -1)):
            m0 = HH.app(at['head'], np.array([[-.035 - .02, sg * .055, 1.235 + HH.G - .02]]))[0]; m1 = J[s.hi[q]].mean(0) + [0, 0, .01]; t = np.linspace(0, 1, a.rn)[:, None]; sag = (.05 * (1 - ride * .5) + .02 * math.sin(2 * math.pi * ph)); P = m0 * (1 - t) + m1 * t + np.c_[0 * t, sg * .115 * np.sin(np.pi * t) ** .8, -sag * np.sin(np.pi * t)]; rv.append(tube(P, .0065))
        out.append(np.concatenate(rv)); out.append(tr(s.hV)); out.append(tr(s.gV)); wh = J[s.hi['R']].mean(0); k = st.get('whip', 0); d0 = np.array([-.55, -.22, .62]); d1 = np.array([-.92, -.25, .15]); d = d0 * (1 - k) + d1 * k; d /= np.linalg.norm(d); t = np.linspace(-.08, .50, 8)[:, None]; out.append(tube(wh + d * t, .006))
        # たてがみ
        cr = s.crest; Vc = out[0][cr]; o = np.argsort(s.b.V[cr][:, 0]); Vc = Vc[o]; u = a.mt * (len(Vc) - 1); i0 = u.astype(int); f = (u - i0)[:, None]; i1 = np.minimum(i0 + 1, len(Vc) - 1); root = Vc[i0] * (1 - f) + Vc[i1] * f + [0, 0, -.012]; sp = st.get('spd', 17) / 17; r = a.mr; e = np.linspace(0, 1, a.SG); d = np.c_[-1.0 * sp - .12 * r[:, 0],   .30 + .20 * r[:, 1], .10 + .16 * r[:, 2] + .24 * np.sin(2 * np.pi * (ph - .1) + r[:, 3] * .7)]; d /= np.linalg.norm(d, axis=1, keepdims=True); P = root[:, None] + d[:, None] * (a.ml[:, None] * e)[..., None]; P[..., 2] -= (a.ml[:, None] * e ** 2) * (.45 - .25 * sp); P[..., 2] += .012 * np.sin(e * 6 - tt * 30 + r[:, 4:5] * 2) * e; out.append(a.rib(P, .0085, r[:, 5]))
        # 尾
        pr = at['pel']; T0 = at['tail'] + HH.rot(pr) @ np.array([.02, .02]); r = a.tr; root = np.c_[T0[0] + .012 * r[:, 0], .022 * r[:, 1], T0[1] + .014 * r[:, 2]]; L = a.tl; lift = R_(18 + 20 * sp + 7 * np.sin(2 * np.pi * (ph - .25))) + pr * .5; P = np.zeros((a.NT, a.SG, 3)); P[:, 0] = root; an = lift + .13 * r[:, 3] * 1.0; yaw = .12 * r[:, 4]
        for k in range(1, a.SG): q = k / (a.SG - 1); aa = an - R_(62 - 14 * sp) * q + .16 * np.sin(2 * np.pi * (ph - q * .55)) * q; yy = yaw + .13 * np.sin(2 * np.pi * (ph * 1 - q * .5) + 1) * q + .05 * np.sin(tt * 3 + q * 2); aa = aa - .10 * r[:, 3] * q; yy = yy - .10 * r[:, 4] * q; P[:, k] = P[:, k - 1] + (L / (a.SG - 1))[:, None] * np.c_[-np.cos(aa) * np.cos(yy), np.sin(yy), np.sin(aa)]
        P[:, 1:, 1] += .030 * r[:, 1:2] * np.linspace(.4, 1, a.SG - 1); P[:, 1:, 2] += .022 * r[:, 2:3]; out.append(a.rib(P, .011, r[:, 5]))
        for i, (_, v) in enumerate(a.tho): out.append(s.b.skinw(M, v, s.tw[i]) if i < 3 else HH.app(S, v))
        for _, v in a.hdg: out.append(HH.app(at['head'], v))
        return out

    def rib(a, P, w, r):
        T = np.gradient(P, axis=1); T /= np.linalg.norm(T, axis=2, keepdims=True) + 1e-9; ax = np.stack([0 * r, np.cos(r * 1.5), np.sin(r * 1.5)], -1)[:, None]; B = np.cross(T, ax); B /= np.linalg.norm(B, axis=2, keepdims=True) + 1e-9; tp = (w * (1 - .75 * np.linspace(0, 1, P.shape[1]) ** 1.5))[None, :, None]; return np.stack([P - B * tp / 2, P + B * tp / 2], 2).reshape(-1, 3)

    def put(a, V, vel=None):
        """世界の座標で形を入れる。vel=ぶれ用の速度"""
        for i, o in enumerate(a.all):
            me = o.data; me.vertices.foreach_set('co', V[i].astype(np.float32).ravel())
            if vel is not None: attr(me, 'velocity', vel[i])
            me.update()

    def hide(a, v):
        for o in a.all: o.hide_render = v


def place(V, pos, yaw, pitch=0, roll=0):
    cy, sy = math.cos(yaw), math.sin(yaw); cp, sp = math.cos(pitch), math.sin(pitch); cr, sr = math.cos(roll), math.sin(roll)
    Rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]]); Ry = np.array([[cp, 0, -sp], [0, 1, 0], [sp, 0, cp]]); Rx = np.array([[1, 0, 0], [0, cr, -sr], [0, sr, cr]]); M = Rz @ Ry @ Rx; return [v @ M.T + pos for v in V]

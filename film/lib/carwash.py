"""門型洗車機。門は Y 方向に走る。原点＝人の立つところ。幅3.6・高さ2.84・奥行き2.4"""
from temple import *


def bristle(r=.46, rc=.07, n=64, cols=((.03, .12, .62), (.03, .12, .62), (.75, .04, .05)), seed=0, w=.020, th=.07, sag=.0):
    """ブラシの輪1段。スポンジの短冊が外へ広がる"""
    rd = random.Random(seed); v, f, mi = [], [], []; ms = [mat('br%d%.2f' % (i, c[0]), c, .62, sheen=.3) for i, c in enumerate(cols)]; K = 7
    for i in range(n):
        a = 2 * math.pi * (i + rd.uniform(-.3, .3)) / n; z0 = rd.uniform(-th / 2, th / 2); rr = r * rd.uniform(.90, 1.04); tw = rd.uniform(-.5, .5); cu = rd.uniform(.25, .55); m = rd.randrange(len(cols)); b = len(v)
        for k in range(K + 1):
            t = k / K; q = rc + (rr - rc) * t; an = a - cu * t * t; d = Vector((math.cos(an), math.sin(an), 0)); s = Vector((-math.sin(an), math.cos(an), 0)); wd = w * (1 + .25 * t); sd = (s * math.sin(tw) + Vector((0, 0, math.cos(tw)))) * wd / 2; p = d * q + Vector((0, 0, z0 + rd.uniform(-.004, .004) - sag * t * t)); v += [tuple(p - sd), tuple(p + sd)]
        for k in range(K): f.append((b + 2 * k, b + 2 * k + 1, b + 2 * k + 3, b + 2 * k + 2)); mi.append(m)
    me = mesh('bri', v, f, ms, smooth=True); [setattr(p, 'material_index', mi[i]) for i, p in enumerate(me.data.polygons)]; me.modifiers.new('s', 'SOLIDIFY').thickness = .005; return me


def brush(h=2.15, r=.46, seed=0, cols=None):
    """縦のブラシ。軸の下端が原点。回すのは返り値の子 spin"""
    e = empty('bru'); sp = empty('spin'); sp.parent = e; n = int(h / .062); B = [bristle(r, seed=seed * 7 + j, **({'cols': cols} if cols else {})) for j in range(4)]; rd = random.Random(seed)
    for i in range(n):
        o = B[i % 4] if i < 4 else link(B[i % 4].copy()); o.parent = sp; o.location = (0, 0, .05 + i * .062); o.rotation_euler = (0, 0, rd.uniform(0, 6.28))
    a_ = lathe('ax', [(0, 0), (.075, 0), (.075, h + .1), (0, h + .1)], steel('gz', .45, .45), (0, 0, 0), 20); a_.parent = sp; e['spin'] = sp.name; return e


def gate(txt='w_wash'):
    """門の本体。親の原点＝門の真ん中の床"""
    e = empty('gate'); bl = mat('gblue', (.015, .07, .36), .25, coat=.6); wh = mat('gwh', (.72, .74, .76), .28, coat=.5); dk = mat('sgb', (.02, .025, .04), .4); st = steel('gz', .45, .45); P = []
    for s in (-1, 1):
        P += [box('gs', (s * 1.55, 0, 1.38), (.50, 2.2, 2.62), wh, .06, 5), box('gs2', (s * 1.55, -1.105, 1.38), (.40, .03, 2.3), bl, .03, 4), box('gr', (s * 1.55, 0, .05), (.34, 2.3, .09), dk, .01)]
        for z in np_range(.35, 2.3, .28): P.append(lathe('nz', [(0, .05), (.012, .05), (.018, .02), (.022, 0)], st, (s * 1.29, -.95, z), 12)); P[-1].rotation_euler = (0, R(-90 * s), 0)
        le = box('led', (s * 1.315, -1.0, 1.35), (.03, .05, 2.2), mat('ledm', (.25, .75, 1), .4, emit=5), .01); P.append(le)
    P += [box('gt', (0, 0, 2.74), (3.6, 2.2, .44), wh, .06, 5), box('gt2', (0, -1.105, 2.74), (3.5, .03, .36), bl, .03, 4)]
    for x in np_range(-1.1, 1.11, .22): P.append(lathe('nz', [(0, .05), (.012, .05), (.018, .02), (.022, 0)], st, (x, -.95, 2.50), 12)); P[-1].rotation_euler = (R(180), 0, 0)
    P.append(box('ledt', (0, -1.0, 2.505), (2.6, .05, .03), mat('ledm', (.25, .75, 1), .4, emit=5), .01)); par(e, *P); q = quad('sg', (0, -1.13, 2.74), 1.9, .317, imat('w_sign', G_() + 'w_sign.png', .35, emit=.8), rot=(R(90), 0, 0)); q.parent = e
    for s in (-1, 1): l = area('ledl', (s * 1.28, -1.0, 1.35), (0, -1.0, 1.35), .05, 26, (.35, .75, 1), 2.2); l.parent = e
    return e


def np_range(a, b, s):
    o = []
    while a <= b + 1e-6: o.append(a); a += s
    return o
def G_(): return A + 'gen/'


def panel(txt, c=(0, 0, 0), w=1.1, rz=0, emit=1.0):
    e = empty('pn', c); e.rotation_euler = (0, 0, rz); b = box('pb', (0, .03, 0), (w + .08, .06, w * .443 + .08), mat('sgb', (.02, .025, .04), .4), .015, 3); q = quad(txt, (0, -.003, 0), w, w * .443, imat(txt, G_() + txt + '.png', .35, emit=emit), rot=(R(90), 0, 0)); b.parent = q.parent = e; return e


def bay(wet=.16):
    """洗車場。濡れた床・レール・横の壁・屋根の明かり"""
    m = pbr('wetf', 'concrete_floor_worn_001', (2.4, 2.4), val=.55, rough=.6)
    if 'wt' not in m:
        m['wt'] = 1; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; b.inputs['Coat Weight'].default_value = .9; b.inputs['Coat Roughness'].default_value = .04; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 9; t.inputs['Detail'].default_value = 3; q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .12; q.inputs['Distance'].default_value = .01; L.new(tc.outputs['Object'], t.inputs[0]); L.new(t.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Coat Normal'])
    quad('fl', (0, 0, 0), 40, 40, m, uvm=True); st = steel('gz', .45, .45); ye = mat('yel', (.70, .42, .02), .45, noise=.12)
    for s in (-1, 1):
        box('rl', (s * 1.55, 0, .012), (.10, 16, .03), st, .004); w_ = quad('sw', (s * 3.3, 0, 1.6), 16, 3.2, pbr('swl', 'corrugated_iron_02', (2, 2), tint=(.55, .62, .72), val=1.5, sat=.3), rot=(R(90), 0, R(90 * -s)), uvm=True); [box('sp', (s * 3.2, y, 1.7), (.14, .14, 3.4), mat('gblue', (.015, .07, .36), .25, coat=.6), .01) for y in (-7.5, -3.7, 0, 3.7, 7.5)]; box('yl', (s * 1.2, 0, .006), (.10, 12, .004), ye, 0)
        for y in (-5.5, -1.8, 1.8, 5.5): tube((s * 2.6, y, 3.35), 1.6, 0, 62, (.90, .96, 1), 9)
    quad('rf', (0, 0, 3.55), 6.8, 16, mat('roof', (.30, .32, .35), .6), rot=(R(180), 0, 0)); box('dr', (0, .0, .004), (.24, 12, .006), mat('grate', (.05, .05, .055), .4, .8), 0)


def drops(n, fn, size=.006, L=.05, seed=1, m=None, st=1, N=0, name='dp'):
    """水しぶき。fn(i, rnd)→(生まれるコマ, 位置, 速さ[m/コマ], 寿命, 重力)。くり返し飛ぶ"""
    m = m or mat('waterm', (.80, .90, 1), .03, trans=.9, emit=.05); m.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.33; r = random.Random(seed); b = mesh(name, [(0, 0, .5), (.25, 0, 0), (0, .25, 0), (-.25, 0, 0), (0, -.25, 0), (0, 0, -.5)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], m, smooth=True); O = []
    for i in range(n): o = b if i == 0 else link(b.copy()); o.rotation_mode = 'QUATERNION'; s = size * r.uniform(.5, 1.7); o['s'] = s; k0, p, v, life, g = fn(i, r); O.append((o, k0, Vector(p), Vector(v), life, g, s))
    def go_(k):
        for o, k0, p, v, life, g, s in O:
            t = (k - k0) % life; q = p + v * t + Vector((0, 0, -g * t * t / 2)); vv = v + Vector((0, 0, -g * t)); o.location = q; o.rotation_quaternion = vv.to_track_quat('Z', 'Y') if vv.length > 1e-6 else (1, 0, 0, 0); o.scale = (s, s, max(s, min(.35, vv.length * L * 10))); o.hide_render = k < k0 or q.z < .01
    return go_


def foamon(p, n=2600, seed=3, rmax=.030, zlo=0, zhi=9):
    """体の表面に泡。grow(u)＝0..1 でふくらむ（上から下へ）"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); r = random.Random(seed); T = []
    for o in p.obs:
        if o.type != 'MESH' or 'strap' in o.name: continue
        e = o.evaluated_get(dg); me = e.to_mesh(); W = e.matrix_world.copy(); N3 = W.to_3x3()
        for q in me.polygons: T.append((W @ q.center, (N3 @ q.normal).normalized(), q.area))
        e.to_mesh_clear()
    T = [t for t in T if zlo < t[0].z < zhi]; A_ = []; s = 0
    for t in T: s += t[2]; A_.append(s)
    import bisect; fm = mat('foam', (.93, .95, .98), .35, sss=.5, sssr=(1, 1, 1), bump=.5, nscale=260, coat=.3); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); b = bpy.context.object; b.data.materials.append(fm); [setattr(q, 'use_smooth', True) for q in b.data.polygons]; b.location = (0, 0, -9); O = []
    for _ in range(n):
        c, nn, _a = T[min(len(T) - 1, bisect.bisect(A_, r.random() * s))]; o = link(bpy.data.objects.new('fo', b.data)); rr = rmax * (r.uniform(.25, 1) ** 1.4 if r.random() < .55 else r.uniform(.12, .32)) + .003; o.location = c + nn * rr * .35 + Vector([r.gauss(0, .008) for _ in range(3)]); O.append((o, rr, c.z + r.uniform(-.25, .25)))
    zt = max(t[0].z for t in T); zb = min(t[0].z for t in T)
    def grow(u, wipe=None):
        for o, rr, z in O:
            x = max(0, min(1, (u * 1.5 - (zt - z) / (zt - zb) * .5))); x = 0 if wipe is not None and wipe(o.location) else x; o.scale = (rr * x,) * 3; o.hide_render = x < .02
    return grow


def wet(p, coat=1.0, dark=.62):
    """濡れた服と肌（暗く、つやが出る）"""
    for o in p.obs:
        for m in getattr(o.data, 'materials', []):
            if m and m.use_nodes and 'Principled BSDF' in m.node_tree.nodes: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06

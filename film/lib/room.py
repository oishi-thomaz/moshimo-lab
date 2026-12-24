"""大みそかの和室（こたつ・障子・畳・鏡もち）と札束。寸法は実物と同じ"""
from base import *
import bmesh
G = A + 'gen/'
TT = .385          # こたつの天板の上の高さ


def washi(emit=0, col=(.93, .90, .82)):
    k = 'washi%.2f%.2f' % (emit, col[2])
    if k in _m_(): return _m_()[k]
    m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .9
    tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 14; t.inputs['Detail'].default_value = 8; t.inputs['Distortion'].default_value = 1.6; L.new(tc.outputs['Object'], t.inputs[0])
    r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .65; r.inputs[3].default_value = .86; r.inputs[4].default_value = 1.05; L.new(t.outputs[0], r.inputs[0])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[6].default_value = (*col, 1); L.new(r.outputs[0], x.inputs[7])
    tr = n.new('ShaderNodeBsdfTranslucent'); L.new(x.outputs[2], tr.inputs[0]); L.new(x.outputs[2], b.inputs['Base Color'])
    mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .62; L.new(b.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], n['Material Output'].inputs[0])
    _m_()[k] = m; return m


def _m_():
    import base
    return base._m


def wood(kind='pillar'):
    return {'pillar': lambda: pbr('hinoki', 'oak_veneer_02', (1, 1), tint=(.72, .62, .50), sat=.8, rough=1.0, nor=.6),
            'dark': lambda: pbr('darkwood', 'silver_oak_veneer_01', (1, 1), tint=(.30, .19, .11), rough=.8, nor=.7),
            'top': lambda: pbr('topwood', 'oak_veneer_02', (1, 1), tint=(.20, .125, .085), sat=.55, rough=.85, nor=.6, coat=.08),
            'ceil': lambda: pbr('ceilwood', 'kitchen_wood', (.9, .9), tint=(.75, .58, .40), rough=1.1, nor=.6)}[kind]()


def shoji(x, y, w, h, rot=0, z=0, lit=0, cols=4, rows=7):
    """障子1枚。桟は本物と同じ細さ、紙は光を通す"""
    e = link(bpy.data.objects.new('shoji', None)); W = wood('pillar'); obs = []
    a = obs.append
    fr = .032
    a(box('f', (0, 0, h - fr / 2), (w, .03, fr), W, .0015)); a(box('f', (0, 0, .035), (w, .03, .07), W, .0015))
    for s in (-1, 1): a(box('f', (s * (w / 2 - fr / 2), 0, h / 2), (fr, .031, h), W, .0015))
    iw, ih = w - 2 * fr, h - fr - .07
    for i in range(1, cols): a(box('k', (-iw / 2 + iw * i / cols, -.004, .07 + ih / 2), (.007, .013, ih), W, 0))
    for j in range(1, rows): a(box('k', (0, -.0045, .07 + ih * j / rows), (iw, .012, .007), W, 0))
    a(quad('p', (0, .004, .07 + ih / 2), iw, ih, washi(lit), rot=(R(90), 0, 0)))
    for o in obs: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, 0, rot); return e


def bundle_mesh(seed=0, b=True):
    """100万円の束（160×76×10mm・帯つき）。紙の端の細かい線と、1束ずつのわずかなゆがみ"""
    rnd = random.Random(seed); l, w, h = .160, .076, .0102; nx, ny = 12, 4
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).x) > .5], cuts=nx - 1)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).y) > .5], cuts=ny - 1)
    uv = bm.loops.layers.uv.new(); amp = rnd.uniform(-.0012, .0016); tw = rnd.uniform(-.0008, .0008)
    for f in bm.faces:
        nz = abs(f.normal.z) > .5; f.material_index = 0 if nz else 1; f.smooth = True
        for q in f.loops:
            p = q.vert.co
            q[uv].uv = ((p.x + .5) if f.normal.z > 0 else (.5 - p.x), p.y + .5) if nz else ((p.x + p.y) * 1.0, p.z + .5)
    sk = rnd.uniform(-.0009, .0009)
    for v in bm.verts:
        x, y, z = v.co; u = x * 2; pinch = 1 - .16 * math.exp(-(x / .11) ** 2) if b else 1
        v.co = (x * l + z * sk * 2 , y * w + z * sk, (z * h) * pinch + amp * (u * u - .3) + tw * u * y * 2)
    me = bpy.data.meshes.new('bundle%d' % seed); bm.to_mesh(me); bm.free()
    me.materials.append(imat('note', G + 'note.png', .72, bump=.22)); me.materials.append(edge())
    if b:                                           # 帯
        t = bmesh.new(); bw = .0165; hh = h / 2 * .86 + .00035; yy = w / 2 + .0004; pr = []
        pts = [(-yy, -hh), (yy, -hh), (yy, hh), (-yy, hh)]; ul = t.loops.layers.uv.new()
        for i in range(4):
            (y0, z0), (y1, z1) = pts[i], pts[(i + 1) % 4]
            vs = [t.verts.new(p) for p in ((-bw, y0, z0), (bw, y0, z0), (bw, y1, z1), (-bw, y1, z1))]; f = t.faces.new(vs); f.material_index = 2
            for q, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): q[ul].uv = c if i in (0, 2) else (c[0], c[1] * .08)
        m2 = bpy.data.meshes.new('bd'); t.to_mesh(m2); t.free(); me.materials.append(imat('band', G + 'band.png', .8))
        q = bmesh.new(); q.from_mesh(me); q.from_mesh(m2); q.to_mesh(me); q.free()
    return me


def edge():
    if 'edge' in _m_(): return _m_()['edge']
    m = bpy.data.materials.new('edge'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (5, 5, 5200); L.new(tc.outputs['Object'], mp.inputs[0])
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1; t.inputs['Detail'].default_value = 2; L.new(mp.outputs[0], t.inputs[0])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = (.34, .28, .19, 1); r.color_ramp.elements[1].position = .6; r.color_ramp.elements[1].color = (.84, .80, .69, 1); L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .85; q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .5; q.inputs['Distance'].default_value = .0003; L.new(t.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Normal'])
    _m_()['edge'] = m; return m


_bm = []


def bundle(c=(0, 0, 0), rz=0, parent=None):
    if not _bm or not _alive(_bm[0]): _bm[:] = [bundle_mesh(i) for i in range(7)]
    o = bpy.data.objects.new('B', random.choice(_bm)); link(o); o.location = c; o.rotation_euler = (0, 0, rz + (math.pi if random.random() < .5 else 0))
    if parent: o.parent = parent
    return o


def _alive(m):
    try: m.name; return True
    except ReferenceError: return False


def stack(c, n, cols=(1, 1), jitter=.0016, rz=0):
    """札束を cols=(横,奥) に並べて n 束積む。下から順のリストを返す"""
    e = link(bpy.data.objects.new('stack', None)); e.location = c; e.rotation_euler = (0, 0, rz); out = []; k = 0; lay = 0
    while k < n:
        for j in range(cols[1]):
            for i in range(cols[0]):
                if k >= n: break
                q = random.gauss
                o = bundle(((i - (cols[0] - 1) / 2) * .1635 + q(0, jitter), (j - (cols[1] - 1) / 2) * .0785 + q(0, jitter), .0052 + lay * .01035), q(0, .012), e); out.append(o); k += 1
        lay += 1
    return e, out


def mikan(c, r=.034, seed=0, leaf=False, rot=None):
    rnd = random.Random(seed)
    if 'mikan' not in _m_():
        m = mat('mikan', (.86, .27, .018), .36, sss=.25, sssr=(1, .35, .08), coat=.12); n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord')
        v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 620; L.new(tc.outputs['Object'], v.inputs[0]); q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .38; q.inputs['Distance'].default_value = .0009; L.new(v.outputs[0], q.inputs['Height'])
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 70; L.new(tc.outputs['Object'], t.inputs[0]); q2 = n.new('ShaderNodeBump'); q2.inputs['Strength'].default_value = .25; q2.inputs['Distance'].default_value = .002; L.new(t.outputs[0], q2.inputs['Height']); L.new(q.outputs[0], q2.inputs['Normal']); L.new(q2.outputs[0], b.inputs['Normal'])
        c1 = n.new('ShaderNodeValToRGB'); c1.color_ramp.elements[0].color = (.78, .20, .008, 1); c1.color_ramp.elements[1].color = (.90, .36, .03, 1); t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 25; L.new(tc.outputs['Object'], t2.inputs[0]); L.new(t2.outputs[0], c1.inputs[0]); L.new(c1.outputs[0], b.inputs['Base Color'])
    v, f = [], []; N, M = 48, 28
    for j in range(M + 1):
        th = math.pi * j / M
        for i in range(N):
            a = 2 * math.pi * i / N; s = math.sin(th); lob = 1 + .012 * math.cos(9 * a + seed) * s ** .5 * math.exp(-((th - .5) / .7) ** 2) + .010 * math.sin(3 * a + seed)
            z = math.cos(th) * .80; z -= .10 * math.exp(-(th / .24) ** 2); z += .06 * math.exp(-((math.pi - th) / .22) ** 2)
            v.append((r * s * lob * math.cos(a), r * s * lob * math.sin(a), r * z))
    for j in range(M):
        for i in range(N): f.append((j * N + i, (j + 1) * N + i, (j + 1) * N + (i + 1) % N, j * N + (i + 1) % N))
    o = mesh('mikan', v, f, _m_()['mikan'], smooth=True); o.location = c
    st = mat('heta', (.16, .22, .05), .7, bump=.4, nscale=300); sv = [(0, 0, 0)]; 
    for i in range(10):
        a = math.pi * i / 5; q = r * (.17 if i % 2 == 0 else .08); sv.append((q * math.cos(a), q * math.sin(a), -.0006 if i % 2 == 0 else 0))
    h = mesh('heta', sv, [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], st); h.location = (0, 0, r * .712); h.parent = o; s = h.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0012; s.offset = 1
    o.rotation_euler = rot or (rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(0, 6)); return o


def yunomi(c, tea=True):
    g = mat('yaki', (.10, .13, .15), .32, noise=.5, nscale=28, coat=.5, bump=.25)
    o = lathe('yunomi', [(0, .004), (.022, .004), (.024, 0), (.027, .003), (.033, .012), (.0365, .04), (.0375, .082), (.0365, .0835), (.0345, .082), (.0335, .04), (.029, .013), (0, .010)], g, c)
    if tea:
        t = quad('tea', (c[0], c[1], c[2] + .068), .066, .066, mat('tea', (.20, .23, .04), .04, coat=1)); t.data.clear_geometry(); v = [(0, 0, 0)] + [(.0345 * math.cos(i * math.pi / 24), .0345 * math.sin(i * math.pi / 24), 0) for i in range(48)]; t.data.from_pydata(v, [], [(0, 1 + i, 1 + (i + 1) % 48) for i in range(48)])
        t.data.materials.append(mat('tea', (.2, .23, .04), .04)) if not t.data.materials else None
    return o


def kagami(c, s=1.0):
    """鏡もち（三方・もち2段・だいだい）"""
    W = wood('pillar'); e = link(bpy.data.objects.new('kagami', None)); x, y, z = 0, 0, 0; ob = []
    ob.append(box('s', (0, 0, .045), (.13, .13, .09), W, .001)); ob.append(box('s', (0, 0, .094), (.20, .20, .007), W, .001))
    for a in range(4): ob.append(box('s', (.099 * math.cos(a * math.pi / 2), .099 * math.sin(a * math.pi / 2), .106), (.004, .20, .022), W, .0008, rot=(0, 0, a * math.pi / 2)))
    m = mat('mochi', (.88, .86, .80), .55, sss=.5, sssr=(1, .85, .6), bump=.15, nscale=60)
    def mo(r, h, z): return lathe('mochi', [(0, 0), (r * .8, 0), (r * .97, h * .18), (r, h * .42), (r * .9, h * .74), (r * .6, h * .95), (0, h)], m, (0, 0, z))
    ob += [mo(.078, .055, .0985), mo(.054, .042, .1485)]; ob.append(mikan((0, 0, .1485 + .042 + .021), .027, 5, rot=(0, 0, 1)))
    for o in ob: o.parent = e
    e.location = c; e.scale = (s,) * 3; return e


def kotatsu(drape=None):
    top = box('top', (0, 0, TT - .02), (1.05, .75, .04), wood('top'), .006, 4)
    fut = pbr('futon', 'quatrefoil_jacquard_fabric', (.28, .28), tint=(.62, .50, .58), rough=1.0, nor=1.2, sheen=.25)
    f = drape and os.path.exists(drape)
    if f:
        import numpy as np
        d = np.load(drape); o = mesh('futon', d['v'].tolist(), d['f'].tolist(), fut, d['uv'].reshape(-1, 2).tolist(), smooth=True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .022; s.offset = -1; q = o.modifiers.new('q', 'SUBSURF'); q.levels = q.render_levels = 1
        return top, o
    return top, None


def zabuton(c, rot=0, col=(.16, .24, .42), s=.55):
    N = 26; v, f, uv = [], [], []; rnd = random.Random(int(c[0] * 100 + c[1] * 77))
    for sgn in (1, -1):
        for j in range(N + 1):
            for i in range(N + 1):
                a, b = i / N * 2 - 1, j / N * 2 - 1; q = max(0, (1 - abs(a) ** 3.2) * (1 - abs(b) ** 3.2)) ** .55; dm = .018 * math.exp(-(a * a + b * b) / .012)
                pin = 1 - .035 * (1 - abs(a * b)); v.append((a * s / 2 * (pin if abs(b) > .9 else 1), b * s / 2 * (pin if abs(a) > .9 else 1), .042 + sgn * (.038 * q - dm + .0015 * math.sin(a * 9 + b * 4))))
    O = (N + 1) ** 2
    for g, sgn in ((0, 1), (O, -1)):
        for j in range(N):
            for i in range(N):
                k = g + j * (N + 1) + i; q = (k, k + 1, k + N + 2, k + N + 1); q = q if sgn > 0 else q[::-1]; f.append(q); uv += [((p - g) % (N + 1) / N * s, (p - g) // (N + 1) / N * s) for p in q]
    o = mesh('zabuton', v, f, pbr('zab%.2f' % col[0], 'floral_jacquard', (.25, .38), tint=None, val=1.0) if col is None else fabric(col), uv, smooth=True); o.location = c; o.rotation_euler = (0, 0, rot); m = o.modifiers.new('s', 'SUBSURF'); m.render_levels = 1; return o


def fabric(col):
    k = 'fab%.2f%.2f%.2f' % col
    m = pbr(k, 'rough_linen', (.27, .27), sat=0, val=1.5, tint=col, nor=2.4, sheen=.08); return m


def room(night=True, shoji_open=False, lamp=1.0, outside=None):
    """x -1.82〜1.82・y -2.7〜1.85。障子は奥（y=1.85）、床の間側の壁は左、ふすまは右"""
    tat = pbr('tatami', 'tatami_mat', (1.82, 1.82), tint=(1.0, .95, .80), rough=1.0, nor=1.0)
    for i in range(-2, 2): quad('tatami', (-1.82 + .91 + 0 + 1.82 * (i % 2), -2.73 + .91 + 1.82 * (i // 2 + 1), 0), 1.82, 1.82, tat, uvm=True)
    quad('tatami', (-.91, 1.82, 0), 1.82, 1.82, tat, uvm=True); quad('tatami', (.91, 1.82, 0), 1.82, 1.82, tat, uvm=True)
    W = wood('pillar'); D = wood('dark'); wall = pbr('juraku', 'clay_plaster', (2, 2), tint=(1.35, 1.25, 1.02), sat=.75, val=1.5, rough=1.1, nor=.6)
    Y = 1.85
    # 奥：敷居・鴨居・小壁・柱
    box('shiki', (0, Y + .02, .012), (3.64, .12, .024), W); box('kamoi', (0, Y + .02, 1.79), (3.64, .12, .05), W); box('nageshi', (0, Y - .05, 1.85), (3.64, .03, .09), W)
    quad('kabe', (0, Y, 2.15), 3.64, .62, wall, rot=(R(90), 0, 0), uvm=True)
    for s in (-1, 1): box('hashira', (s * 1.82, Y, 1.22), (.115, .115, 2.45), W, .004)
    sh = [shoji(-1.33, Y + .035, .90, 1.765, z=.024), shoji(-.445, Y, .90, 1.765, z=.024), shoji(.445, Y, .90, 1.765, z=.024), shoji(1.33, Y + .035, .90, 1.765, z=.024)]
    if shoji_open: sh[1].location.x -= .80; sh[2].location.x += .80
    # 左右の壁
    quad('kabeL', (-1.82, -.45, 1.22), 4.6, 2.45, wall, rot=(R(90), 0, R(90)), uvm=True); box('habaki', (-1.81, -.45, .03), (.02, 4.6, .06), W)
    fus = pbr('fusuma', 'white_plaster_02', (2, 2), tint=(.95, .91, .80), nor=.12); 
    for k in range(3):
        y = 1.32 - k * .93; box('fus', (1.80, y, .90), (.02, .925, 1.76), fus, .002); 
        for q in (-1, 1): box('fr', (1.785, y + q * .455, .90), (.02, .018, 1.76), D, .001)
        for z in (.03, 1.77): box('fr', (1.785, y, z), (.02, .925, .02), D, .001)
        h = lathe('hik', [(0, .001), (.018, .001), (.022, .004), (.026, .004), (.027, 0)], mat('hikite', (.10, .08, .06), .35, .9), (1.788, y - .37, .85), 32); h.rotation_euler = (0, R(-90), 0)
    box('kamoiR', (1.80, -.45, 1.80), (.06, 4.6, .05), W); quad('kabeR', (1.815, -.45, 2.14), 4.6, .65, wall, rot=(R(90), 0, R(-90)), uvm=True)
    quad('kabeF', (0, -2.73, 1.22), 3.64, 2.45, wall, rot=(R(-90), 0, 0), uvm=True)
    c = quad('tenjo', (0, -.44, 2.42), 3.64, 4.6, wood('ceil'), rot=(R(180), 0, 0), uvm=True)
    for i in range(9): box('sao', (0, 1.7 - i * .45, 2.405), (3.64, .028, .03), W, .001)
    if lamp:                                         # 和紙のペンダントライト
        L = [box('lp', (sx * .23, sy * .23, 1.72), (.014, .014, .17), D, .001) for sx in (-1, 1) for sy in (-1, 1)]
        for z in (1.64, 1.80):
            for a in (0, 1): 
                for s in (-1, 1): box('lp', (0 if a else s * .23, s * .23 if a else 0, z), (.47, .012, .012) if a else (.012, .47, .012), D, .001)
        sh_ = mat('lampwashi', (1, .80, .56), .8, emit=1.9 * lamp); box('lpw', (0, 0, 1.72), (.445, .445, .145), sh_, .002); box('cord', (0, 0, 2.1), (.006, .006, .6), D, 0)
        area('lampL', (0, 0, 1.635), (0, 0, 0), .44, 34 * lamp, (1, .83, .63)); u = area('lampU', (0, 0, 1.81), (0, 0, 3), .44, 7 * lamp, (1, .83, .63))
    return sh


def outside(night=True):
    """障子の外の光。夜は雪あかりの青"""
    if night:
        area('out', (0, 3.4, 1.4), (0, 1.8, .9), 3.8, 17, (.40, .58, 1.0), 2.2)
    else:
        area('out', (0, 3.4, 1.6), (0, 1.8, .9), 3.8, 260, (1, .96, .9), 2.4)

"""鐘楼と大きな梵鐘。鐘の中心＝原点の真上。Z=0 は石の床。撞木は -X 側から来る"""
from airport import *
BH, BR, BT, BB = 3.0, 1.40, .28, 1.02      # 高さ・口の半径・厚み・口の高さ（床から）


def bronze():
    m = mat('bronze', (.13, .17, .145), .46, .85); n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    if 'pt' not in m:                               # 緑青と、すれて光るところ
        m['pt'] = 1; tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3.2; t.inputs['Detail'].default_value = 10; t.inputs['Roughness'].default_value = .68; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .35); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .36; e[0].color = (.085, .070, .045, 1); e[1].position = .68; e[1].color = (.13, .235, .185, 1); q = e.new(.52); q.color = (.105, .125, .085, 1)
        L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); L.new(t.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs['Base Color']); r = n.new('ShaderNodeMapRange'); r.inputs[3].default_value = .34; r.inputs[4].default_value = .72; L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Roughness']); g = n.new('ShaderNodeMapRange'); g.inputs[3].default_value = .95; g.inputs[4].default_value = .35; L.new(t.outputs[0], g.inputs[0]); L.new(g.outputs[0], b.inputs['Metallic'])
        t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 60; t2.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], t2.inputs[0]); k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = .18; k.inputs['Distance'].default_value = .004; L.new(t2.outputs[0], k.inputs['Height']); L.new(k.outputs[0], b.inputs['Normal'])
    return m


def rad(z):
    """外側の半径。z＝0（口）〜1（肩）"""
    return BR * (1 - .05 * z - .13 * z ** 3 - .03 * math.sin(z * math.pi) * -1) if z < .86 else BR * (.868 - 0) * math.sqrt(max(0, 1 - ((z - .86) / .14) ** 2.3))


def bell(cut=False):
    """梵鐘。cut なら手前半分を切って中を見せる"""
    e = empty('bell', (0, 0, 0)); M = bronze(); N_ = 60; out = [(rad(i / N_), BB + BH * i / N_) for i in range(N_ + 1)]; out[0] = (BR + .015, BB); out.insert(0, (BR - .02, BB - .01)); inn = [(max(0, rad(i / N_) - BT * (.95 - .25 * i / N_)), BB + BH * .93 * i / N_) for i in range(N_ + 1)]; inn[-1] = (0, BB + BH * .925); prof = inn[::-1] + [(BR - BT + .02, BB - .01)] + out; seg = 128; v, f = [], []; n = len(prof); a0, a1 = (0, 2 * math.pi) if not cut else (math.pi * .0, math.pi * 1.0); m_ = seg if not cut else seg // 2 + 1
    for i in range(m_):
        a = a0 + (a1 - a0) * i / (seg if not cut else seg // 2)
        for r, z in prof: v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(seg if not cut else m_ - 1):
        for j in range(n - 1): k = (i + 1) % m_; f.append((i * n + j, k * n + j, k * n + j + 1, i * n + j + 1))
    o = mesh('bellb', v, f, M, smooth=True); o.parent = e
    if cut:                                         # 切り口
        for i in (0, m_ - 1): q = mesh('cutf', [v[i * n + j] for j in range(n)], [tuple(range(n))], mat('cutm', (.62, .36, .16), .32, .9)); q.parent = e
    P = []
    def ring(z, h, d, a=(0, 2 * math.pi)):
        r0 = rad((z - BB) / BH); pr = [(r0 - .01, z - h / 2), (r0 + d, z - h / 2), (r0 + d, z + h / 2), (r0 - .01, z + h / 2)]; vv, ff = [], []; K = 128 if not cut else 64
        for i in range(K + 1): t = (2 * math.pi if not cut else math.pi) * i / K; vv += [(r * math.cos(t), r * math.sin(t), y) for r, y in pr]
        for i in range(K): ff += [(i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + j + 1, i * 4 + j + 1) for j in range(3)]
        P.append(mesh('ring', vv, ff, M))
    for z, h, d in ((.10, .10, .020), (.20, .025, .014), (.24, .018, .010), (1.02, .05, .018), (1.09, .018, .012), (1.16, .05, .018), (1.95, .035, .014), (2.01, .018, .010), (2.62, .04, .014)): ring(BB + z, h, d)
    if not cut:
        for k in range(4):                          # 縦の帯と、乳（にゅう＝ぶつぶつ）
            an = k * math.pi / 2
            for w in (-.10, -.055, .055, .10):
                vv, ff = [], []
                for i in range(25): z = .24 + 2.38 * i / 24; r = rad(z / BH) + .014; t = an + w / BR; vv += [(r * math.cos(t - .006), r * math.sin(t - .006), BB + z), (r * math.cos(t + .006), r * math.sin(t + .006), BB + z)]
                for i in range(24): ff.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
                q = mesh('ob', vv, ff, M); q.modifiers.new('s', 'SOLIDIFY').thickness = .03; P.append(q)
            r = rad(.34) + .012; z = BB + .98; d = V3(math.cos(an), math.sin(an), 0); q = lathe('za', [(0, .035), (.05, .034), (.055, .022), (.10, .030), (.15, .020), (.155, .004), (.17, 0)], mat('zam', (.30, .22, .11), .28, .95), tuple(d * (r - .004) + Vector((0, 0, z))), 32); q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = d.to_track_quat('Z', 'Y'); P.append(q)
            for i in range(5):
                for j in range(5): t = an + math.pi / 4 + (i - 2) * .20; zz = 2.10 + j * .115; r = rad(zz / BH); d = V3(math.cos(t), math.sin(t), .1); q = lathe('nyu', [(0, .065), (.016, .060), (.024, .040), (.020, .024), (.032, .012), (.036, 0)], M, (r * math.cos(t), r * math.sin(t), BB + zz), 14); q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = d.to_track_quat('Z', 'Y'); P.append(q)
        for s in (-1, 1): q = box('ryu', (0, s * .13, BB + BH + .12), (.16, .12, .36), M, .05, 4); P.append(q)
        P.append(box('ryu2', (0, 0, BB + BH + .30), (.17, .40, .14), M, .05, 4))
    for p in P: p.parent = e
    return e


def V3(*a): return Vector(a)


def shumoku(c=(-2.6, 0, BB + .98), L=4.0, r=.19):
    """撞木（4m の丸太）。先端が +X。親を返す（先端＝原点）"""
    e = empty('log', c); w = pbr('logw', 'kitchen_wood', (.9, .9), val=.95, sat=.75, rough=1.1); o = lathe('lg', [(0, 0), (r * .86, 0), (r, -.03), (r * 1.02, -L * .5), (r * .98, -L + .03), (r * .85, -L), (0, -L)], w, (0, 0, 0), 48); uv = o.data.uv_layers.new()
    for p in o.data.polygons:
        for li in p.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = (math.atan2(v.y, v.x) * r, v.z)
    o.rotation_euler = (0, R(90), 0); o.parent = e; en = lathe('le', [(0, .004), (r * .84, .004), (r * .87, -.01)], mat('endw', (.34, .22, .12), .8, noise=.35, nscale=14, bump=.6), (0, 0, 0), 40); en.rotation_euler = (0, R(90), 0); en.parent = e
    rp = mat('rope', (.55, .47, .33), .95, noise=.3, nscale=90, bump=1)
    for x in (-.9, -3.1): q = lathe('rb', [(r + .002, -.09), (r + .03, -.08), (r + .034, 0), (r + .03, .08), (r + .002, .09)], rp, (x, 0, 0), 32); q.rotation_euler = (0, R(90), 0); q.parent = e
    return e


def rope(p, q, r=.016, sag=0, parent=None, m=None):
    c = bpy.data.curves.new('rope', 'CURVE'); c.dimensions = '3D'; s = c.splines.new('POLY'); K = 12; s.points.add(K); p, q = Vector(p), Vector(q)
    for i in range(K + 1): t = i / K; x = p.lerp(q, t); x.z -= sag * 4 * t * (1 - t); s.points[i].co = (*x, 1)
    c.bevel_depth = r; c.bevel_resolution = 3; c.materials.append(m or mat('rope', (.55, .47, .33), .95, noise=.3, nscale=90, bump=1)); o = link(bpy.data.objects.new('rope', c)); o.parent = parent; return o


def belfry(W=3.1, H=6.2, skip=()):
    """鐘楼：石の床・太い柱4本・貫・屋根裏"""
    wd = pbr('bw', 'wood_table_001', (1.6, 1.6), tint=(.55, .42, .32), rough=1.1); st = pbr('bs', 'granite_tile', (1.4, 1.4), val=1.9, sat=.3, rough=.9); sw = pbr('bsw', 'granite_wall', (2, 2), val=1.3, sat=.4)
    box('base', (0, 0, -.25), (W * 2 + 2.2, W * 2 + 2.2, .5), st, .02); box('base2', (0, 0, -.72), (W * 2 + 3.0, W * 2 + 3.0, .5), sw, .03)
    for x in (-1, 1):
        for y in (-1, 1):
            if (x, y) in skip: continue
            o = lathe('col', [(.26, 0), (.25, .05), (.24, H * .5), (.22, H)], wd, (x * W, y * W, .10), 32); uv = o.data.uv_layers.new(); [setattr(uv.data[li], 'uv', (o.data.vertices[o.data.loops[li].vertex_index].co.z, math.atan2(o.data.vertices[o.data.loops[li].vertex_index].co.y, o.data.vertices[o.data.loops[li].vertex_index].co.x) * .24)[::-1]) for p in o.data.polygons for li in p.loop_indices]; lathe('so', [(.0, .12), (.34, .12), (.42, .05), (.46, 0)], st, (x * W, y * W, 0), 32)
    for z, h in ((4.9, .30), (5.75, .34)):
        for s in (-1, 1): box('nk', (0, s * W, z), (W * 2 + 1.2, .16, h), wd, .01); box('nk', (s * W, 0, z), (.16, W * 2 + 1.2, h), wd, .01)
    box('hb', (0, 0, BB + BH + .62), (W * 2, .46, .50), wd, .02); [box('hc', (x, 0, 6.15), (.30, W * 2 + .6, .30), wd, .015) for x in (-1.6, 0, 1.6)]
    for i in range(-12, 13): box('tk', (i * .38, 0, 6.52), (.11, W * 2 + 3.4, .13), wd, .005)
    box('nt', (0, 0, 6.66), (W * 2 + 3.6, W * 2 + 3.6, .06), wd, .005); return wd


def monk(name, pose='pull', seed=0):
    """お坊さん（後ろ姿・横から）。黒い衣"""
    p = Person(name, cloth='male_casualsuit02', hair=None, top=mat('koromo', (.008, .008, .010), .8, sheen=.3, bump=.3, nscale=700), age=('middleage', 'young')[seed % 2], shoes=None); p.zero(); rb = mat('koromo', (.008, .008, .010), .8)
    K = 48; v, f = [], []; hz = p.hips().z
    for j in range(11):
        t = j / 10; z = hz + .16 - t * (hz + .08)
        for i in range(K): a = 2 * math.pi * i / K; r = .17 + .15 * t + .012 * math.sin(a * 9 + j * .3 + seed) * t + .010 * math.sin(a * 17 + seed) * t; v.append((r * 1.05 * math.cos(a), r * .86 * math.sin(a) + .01, z))
    for j in range(10):
        for i in range(K): f.append((j * K + i, j * K + (i + 1) % K, (j + 1) * K + (i + 1) % K, (j + 1) * K + i))
    o = mesh(name + 'robe', v, f, rb, smooth=True); o.parent = p.arm; o.modifiers.new('s', 'SOLIDIFY').thickness = .006; p.obs.append(o); ke = mat('kesa', (.42, .24, .05), .7, sheen=.3, bump=.4, nscale=500); return p


def standing(z=0, top=(.60, .60, .59), arms='side', c=(0, 0), rz=0, name='you', sq=0, hair='short04', knee=0, **k):
    """立ってる主人公。足の裏が z。rz＝0 で -Y 向き"""
    p = Person(name, cloth='male_casualsuit02', hair=hair, shoes='shoes02', top=pbr('tee%.2f' % top[0], 'rough_linen', (.35, .35), tint=top, sat=0, val=2.1, coords='box', nor=.5), **k); mask(p); p.zero(); stand_pose(p, arms, knee); p.arm.location = (*c, z + .015); p.arm.rotation_euler = (0, 0, rz); return p


def stand_pose(p, arms='side', knee=0, jit=0):
    p.zero()
    for q, s in (('L', 1), ('R', -1)):
        p.point('upperleg01.' + q, 'lowerleg01.' + q, (s * .09, -knee, -1)); p.point('lowerleg01.' + q, 'foot.' + q, (s * .03, knee * .9 + .02, -1))
        if arms == 'side': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .18, .03, -1)); p.point('lowerarm01.' + q, 'wrist.' + q, (s * .03, -.12, -1))
        elif arms == 'ears': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .95, -.20, .35)); p.point('lowerarm01.' + q, 'wrist.' + q, (-s * .55, .02, .85))
        elif arms == 'pray': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .35, -.20, -1)); p.point('lowerarm01.' + q, 'wrist.' + q, (-s * .62, -.75, .45))
        elif arms == 'out': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .9, -.1, -.35)); p.point('lowerarm01.' + q, 'wrist.' + q, (s * .7, -.5, .1))


def night(st=1.0):
    """夜空（地平線がほんのり明るい）と、山・木の影、遠くの灯り"""
    w = bpy.context.scene.world; w.use_nodes = True; n = w.node_tree.nodes; L = w.node_tree.links; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .0; e[0].color = (.060, .060, .085, 1); e[1].position = .55; e[1].color = (.004, .007, .020, 1); q = e.new(.14); q.color = (.020, .030, .062, 1); L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[2], c.inputs[0]); L.new(c.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = st
    area('moon', (6, -9, 11), (0, 0, 1), 4, 420, (.55, .70, 1)); r = random.Random(8); bk = mat('hill', (.004, .006, .010), 1)
    for d, h, sd in ((34, 7, 1), (24, 3.4, 2)):      # 山なみ・木立
        v, f = [], []; K = 220; rr = random.Random(sd); ph = [rr.uniform(0, 6) for _ in range(6)]
        for i in range(K + 1): a = 2 * math.pi * i / K; z = h * (.62 + .25 * math.sin(a * 3 + ph[0]) + .12 * math.sin(a * 7 + ph[1])) + (.5 * abs(math.sin(a * 41 + ph[2])) + .35 * abs(math.sin(a * 67 + ph[3])) + .2 * abs(math.sin(a * 113))) * (1 if sd == 2 else .25); v += [(d * math.cos(a), d * math.sin(a), -1.2), (d * math.cos(a), d * math.sin(a), z)]
        for i in range(K): f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        mesh('hill', v, f, bk)
    gl = mat('farl', (1, .60, .25), .5, emit=26)
    for _ in range(46): a = r.uniform(0, 6.28); d = r.uniform(14, 22); o = lathe('fl', [(0, .09), (.08, .04), (.08, -.04), (0, -.09)], gl, (d * math.cos(a), d * math.sin(a), r.uniform(.2, 1.7)), 10)

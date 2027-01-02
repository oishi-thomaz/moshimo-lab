"""人（MakeHuman の CC0 素体・肌・服・髪）。顔は映さない使い方だけ：後ろ姿・ぼけ・手元・障子の影。
素体は -Y が前。座った姿勢・腕の向きは骨を世界の向きで回して作る"""
from base import *
import gzip, json, functools
from mathutils import Quaternion
MH = os.environ.get('FILM_MH', '/home/claude/work') + '/'
D = MH + 'mpfb2/src/mpfb/data/'


@functools.lru_cache(None)
def base_obj():
    V, UV, F, gr = [], [], [], {}; g = None
    for l in open(D + '3dobjs/base.obj'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': x, y, z = map(float, p[1:4]); V.append((x, y, z))
        elif p[0] == 'vt': UV.append((float(p[1]), float(p[2])))
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f':
            a = [int(q.split('/')[0]) - 1 for q in p[1:]]; b = [int(q.split('/')[1]) - 1 for q in p[1:]]; F.append((g, a, b)); gr.setdefault(g, set()).update(a)
    W = json.load(open(D + 'rigs/standard/weights.default.json'))['weights']; RG = json.load(open(D + 'rigs/standard/rig.default_no_toes.json')); RG = RG.get('bones', RG)
    return V, UV, F, gr, W, RG


def target(P, f, w):
    if not w: return
    for l in gzip.open(D + 'targets/macrodetails/' + f + '.target.gz', 'rt'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#':
            i = int(p[0])
            for k in range(3): P[i][k] += float(p[k + 1]) * w


def skinmat(sex, age):
    k = f'skin{sex}{age}'
    import base
    if k in base._m: return base._m[k]
    d = f'{MH}mh/skins/{age}_asian_{sex}/'; f = [q for q in os.listdir(d) if 'diffuse' in q][0]
    m = mat(k, (1, 1, 1), .46, sss=.16, sssr=(1, .32, .14), sheen=.05); n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; x = n.new('ShaderNodeTexImage'); x.image = img(d + f); L.new(x.outputs[0], b.inputs['Base Color'])
    tc = n.new('ShaderNodeTexCoord'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 1100; t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 260; t.inputs['Detail'].default_value = 4
    L.new(tc.outputs['Object'], v.inputs[0]); L.new(tc.outputs['Object'], t.inputs[0]); a = n.new('ShaderNodeMath'); L.new(v.outputs[0], a.inputs[0]); L.new(t.outputs[0], a.inputs[1])
    q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .22; q.inputs['Distance'].default_value = .0006; L.new(a.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Normal']); b.inputs['Subsurface Scale'].default_value = .006
    return m


def knit(col, tex='knitted_fleece'):
    return pbr('knit%s%.2f%.2f%.2f' % (tex, *col), tex, (.20, .20), tint=col, sat=0, val=1.7, coords='box', nor=1.6, sheen=.05)


class Person:
    def __init__(s, name, sex='male', age='young', cloth='male_casualsuit02', hair='short02', top=None, weight='average', haircol=(.05, .035, .03), scale=1.0, old=0, shoes=None):
        V, UV, F, gr, W, RG = base_obj(); P = [list(v) for v in V]
        target(P, f'asian-{sex}-young', 1 - old); target(P, f'asian-{sex}-old', old)
        for a, w in (('young', 1 - old), ('old', old)): target(P, f'universal-{sex}-{a}-averagemuscle-{weight}weight', w)
        fz = min(P[i][1] for i in gr['body']); P = [Vector((p[0] * .1, -p[2] * .1, (p[1] - fz) * .1)) * scale for p in P]; s.P = P; s.name = name
        wb = {}
        for b, lst in W.items():
            for i, w in lst: wb.setdefault(i, {})[b] = w
        # 骨
        def pos(q):
            t = q['strategy']
            if t == 'CUBE': idx = gr[q['cube_name']]
            elif t == 'VERTEX': idx = [q['vertex_index']]
            else: idx = q['vertex_indices']
            return sum((P[i] for i in idx), Vector()) / len(idx)
        ad = bpy.data.armatures.new(name); s.arm = arm = link(bpy.data.objects.new(name, ad)); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
        for b, q in RG.items():
            e = ad.edit_bones.new(b); e.head = pos(q['head']); e.tail = pos(q['tail']); e.roll = q.get('roll', 0)
            if (e.tail - e.head).length < 1e-4: e.tail = e.head + Vector((0, 0, .01))
        for b, q in RG.items():
            if q.get('parent'): ad.edit_bones[b].parent = ad.edit_bones[q['parent']]
        bpy.ops.object.mode_set(mode='OBJECT')
        # 体（服の下に隠れる面は消す）
        dele = set(); cl = s.clo(f'{MH}mh/clothes/{cloth}/{cloth}') if cloth else None
        if cl: dele = cl['del']
        sh = s.clo(f'{MH}mh/clothes/{shoes}/{shoes}') if shoes else None
        if sh: dele = set(dele) | sh['del']
        fs, fu = [], []
        for g, a, b in F:
            if g == 'body' and not all(i in dele for i in a): fs.append(a); fu.append(b)
        s.body = s.build('body', P, fs, fu, UV, wb, skinmat(sex, age)); s.obs = [s.body]
        if cl:
            c = s.build('cloth', cl['v'], cl['f'], cl['fu'], cl['uv'], cl['w'](wb), s.clothmat(cloth, None)); s.obs.append(c); s.cloth = c
            if top:
                c.data.materials.append(top); zc = P[RG['spine05']['head'].get('vertex_index', 0)].z if 0 else sum((P[i] for i in gr['joint-pelvis']), Vector()).z / len(gr['joint-pelvis'])
                for f in c.data.polygons:
                    if f.center.z > zc + .005: f.material_index = 1
        if sh: s.obs.append(s.build('shoes', sh['v'], sh['f'], sh['fu'], sh['uv'], sh['w'](wb), s.clothmat(shoes, None)))
        if hair:
            h = s.clo(f'{MH}mh/hair/{hair}/{hair}'); m = s.clothmat(hair, haircol, 'hair'); s.obs.append(s.build('hair', h['v'], h['f'], h['fu'], h['uv'], h['w'](wb), m, sub=0)); s.strands(h, haircol, hair)
        s.rest = {}

    def strands(s, h, col, kind):
        """髪を1本ずつの毛にする。髪の形の面の上を、つむじから下へ流れる向きに毛を生やす。頭の骨にくっつける"""
        rnd = random.Random(5); V, F = h['v'], h['f']; import mathutils; bv = mathutils.bvhtree.BVHTree.FromPolygons([tuple(v) for v in V], F); c = sum(V, Vector()) / len(V); top = max(v.z for v in V); wh = Vector((c.x + .012, c.y + .030, top)); long = kind.startswith('bob')
        A = []; T = 0
        for f in F:
            a, b, d = V[f[0]], V[f[1]], V[f[2]]; q = (b - a).cross(d - a).length / 2; q += ((V[f[2]] - V[f[0]]).cross(V[f[3]] - V[f[0]]).length / 2 if len(f) == 4 else 0); T += q; A.append(T)
        import bisect; n = 26000 if long else 21000; K = 9; pts = []
        for i in range(n):
            f = F[min(len(F) - 1, bisect.bisect(A, rnd.random() * T))]; w = [rnd.random() for _ in f]; z = sum(w); p = sum((V[j] * k for j, k in zip(f, w)), Vector()) / z; L = rnd.uniform(.05, .11) if long else rnd.uniform(.022, .045); lift = rnd.uniform(.0004, .0035); wob = Vector((rnd.gauss(0, .16), rnd.gauss(0, .16), rnd.gauss(0, .10))); clump = Vector((math.sin(p.x * 210 + p.z * 90), math.sin(p.y * 190), 0)) * .10
            for k in range(K):
                r = bv.find_nearest(p)
                if r[0] is None: pts += [p] * (K - k); break
                nn = r[1]; nn = nn if nn.dot(r[0] - c) > 0 else -nn; pts.append(r[0] + nn * (lift + (.0035 if not long else .001) * (k / K) ** 2)); d = (p - wh); d.z *= .35; d = d.normalized() * (1 if (p.xy - wh.xy).length < .06 else .25) + Vector((0, -.25 if p.y < c.y else .05, -1 if (p.xy - wh.xy).length > .045 else -.2)) + wob + clump; d -= nn * d.dot(nn); p = r[0] + (d.normalized() if d.length > 1e-6 else Vector((0, 0, -1))) * (L / K)
        cu = bpy.data.hair_curves.new(s.name + 'hair'); cu.add_curves([K] * n); cu.attributes['position'].data.foreach_set('vector', [x for p in pts for x in p]); ra = cu.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', [.000050 * (1 - .75 * (k / (K - 1)) ** 2) for _ in range(n) for k in range(K)])
        m = bpy.data.materials.new('hairst'); m.use_nodes = True; N = m.node_tree.nodes; b = N.new('ShaderNodeBsdfHairPrincipled'); b.parametrization = 'MELANIN'; b.inputs['Melanin'].default_value = .93; b.inputs['Melanin Redness'].default_value = .4; b.inputs['Roughness'].default_value = .34; b.inputs['Radial Roughness'].default_value = .45; b.inputs['Random Roughness'].default_value = .2; b.inputs['Random Color'].default_value = .15; m.node_tree.links.new(b.outputs[0], N['Material Output'].inputs[0]); cu.materials.append(m)
        o = link(bpy.data.objects.new(s.name + 'hairst', cu)); o.parent = s.arm; o.parent_type = 'BONE'; o.parent_bone = 'head'; bpy.context.view_layer.update(); o.matrix_world = Matrix(); s.obs[-1].data.materials[0] = mat('hairbase', (.012, .010, .009), .95); s.hairst = o

    def clo(s, f):
        P = s.P; L = open(f + '.mhclo').read().split('\n'); vs = []; dl = set(); sc = {}; mode = None
        for l in L:
            p = l.split()
            if not p: continue
            if p[0].endswith('_scale') and p[0][0] in 'xyz': a, b = P[int(p[1])], P[int(p[2])]; sc[p[0][0]] = abs((a - b)[{'x': 0, 'z': 1, 'y': 2}[p[0][0]]]) / float(p[3])
            elif p[0] == 'verts': mode = 'v'
            elif p[0] == 'delete_verts': mode = 'd'
            elif mode == 'v' and (p[0].isdigit()): vs.append(p)
            elif mode == 'd':
                i = 0
                while i < len(p):
                    if i + 2 < len(p) and p[i + 1] == '-': dl.update(range(int(p[i]), int(p[i + 2]) + 1)); i += 3
                    elif p[i].isdigit(): dl.add(int(p[i])); i += 1
                    else: break
        out, src = [], []
        for p in vs:
            if len(p) == 1: out.append(P[int(p[0])].copy()); src.append([(int(p[0]), 1)]); continue
            a = [int(q) for q in p[:3]]; w = [float(q) for q in p[3:6]]; d = [float(q) for q in p[6:9]] if len(p) >= 9 else [0, 0, 0]
            out.append(sum((P[i] * k for i, k in zip(a, w)), Vector()) + Vector((d[0] * sc.get('x', .1), -d[2] * sc.get('z', .1), d[1] * sc.get('y', .1)))); src.append(list(zip(a, w)))
        uv, fa, fu = [], [], []
        for l in open(f + '.obj', errors='ignore'):
            p = l.split()
            if not p: continue
            if p[0] == 'vt': uv.append((float(p[1]), float(p[2])))
            elif p[0] == 'f': fa.append([int(q.split('/')[0]) - 1 for q in p[1:]]); fu.append([int(q.split('/')[1]) - 1 for q in p[1:]])

        def ww(wb):
            r = {}
            for j, sr in enumerate(src):
                d = {}
                for i, k in sr:
                    for b, w in s.near(wb, i).items(): d[b] = d.get(b, 0) + max(k, 0) * w
                r[j] = d
            return r
        return dict(v=out, f=fa, fu=fu, uv=uv, w=ww, **{'del': dl})

    def near(s, wb, i):
        if i in wb: return wb[i]
        if not hasattr(s, 'kd'):
            from mathutils import kdtree
            s.kd = kdtree.KDTree(len(wb)); [s.kd.insert(s.P[j], j) for j in wb]; s.kd.balance()
        return wb[s.kd.find(s.P[i])[1]]

    def build(s, n, v, f, fu, UV, w, m, sub=1):
        me = bpy.data.meshes.new(s.name + n); me.from_pydata([tuple(p) for p in v], [], f); l = me.uv_layers.new(); k = 0
        for q in fu:
            for i in q: l.data[k].uv = UV[i]; k += 1
        for p in me.polygons: p.use_smooth = True
        me.materials.append(m); o = link(bpy.data.objects.new(s.name + n, me)); vg = {}
        for i, d in w.items():
            for b, k in d.items():
                if k > 1e-4: vg.setdefault(b, o.vertex_groups.new(name=b) if b not in vg else vg[b]).add([i], k, 'REPLACE')
        a = o.modifiers.new('a', 'ARMATURE'); a.object = s.arm; o.parent = s.arm
        if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = 0; q.render_levels = 1
        return o

    def clothmat(s, n, col, kind='clothes'):
        d = f'{MH}mh/{kind}/{n}/'; k = n + str(col)
        m = mat(k, (1, 1, 1), .8, sheen=.2); N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; x = N.new('ShaderNodeTexImage'); x.image = img(d + n + '_diffuse.png'); L.new(x.outputs[0], b.inputs['Base Color'])
        if kind == 'hair':
            L.new(x.outputs[1], b.inputs['Alpha']); h = N.new('ShaderNodeHueSaturation'); h.inputs[1].default_value = .3; h.inputs[2].default_value = .42; L.new(x.outputs[0], h.inputs['Color']); L.new(h.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .42; b.inputs['Sheen Weight'].default_value = 0
        p = d + n + '_normal.png'
        if os.path.exists(p): t = N.new('ShaderNodeTexImage'); t.image = img(p, True); q = N.new('ShaderNodeNormalMap'); L.new(t.outputs[0], q.inputs[1]); L.new(q.outputs[0], b.inputs['Normal'])
        return m

    # ---- 姿勢 ----
    def rot(s, bone, ax, deg):
        """骨を、体の向き（x 右手側・y 後ろ・z 上）の軸 ax のまわりに deg 度まわす"""
        p = s.arm.pose.bones[bone]; bpy.context.view_layer.update(); M = p.matrix.copy(); h = p.matrix.translation.copy()
        p.matrix = Matrix.Translation(h) @ Matrix.Rotation(R(deg), 4, Vector(ax)) @ Matrix.Translation(-h) @ M; bpy.context.view_layer.update()

    def point(s, b0, b1, d):
        """b0 の付け根から b1 の付け根への向きを d に合わせる（二の腕・前腕・太ももなど）"""
        p = s.arm.pose.bones; bpy.context.view_layer.update(); a = p[b1].matrix.translation - p[b0].matrix.translation if b1 in p else p[b0].tail - p[b0].head
        q = a.rotation_difference(Vector(d)); h = p[b0].matrix.translation.copy(); M = p[b0].matrix.copy(); p[b0].matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; bpy.context.view_layer.update()

    def key(s, fr):
        for b in s.arm.pose.bones: b.rotation_mode = 'QUATERNION'; b.keyframe_insert('rotation_quaternion', frame=fr)

    def zero(s):
        for b in s.arm.pose.bones: b.matrix_basis = Matrix()
        bpy.context.view_layer.update()

    def sit(s, lean=0, L=((-.25, -.35, -.9), (.15, -.9, -.25)), RR=((.25, -.35, -.9), (-.15, -.9, -.25)), head=(0, 0, 0)):
        """床に座ってこたつに足を入れた姿勢。L・RR＝(二の腕の向き, 前腕の向き)。.L は体の左（+x）"""
        s.zero()
        for q in 'LR':
            sx = 1 if q == 'L' else -1; s.point('upperleg01.' + q, 'lowerleg01.' + q, (sx * .22, -1, .10)); s.point('lowerleg01.' + q, 'foot.' + q, (-sx * .3, -1, -.12))
        if lean: s.rot('spine04', (1, 0, 0), lean * .5); s.rot('spine02', (1, 0, 0), lean * .5)
        for q, (u, f) in (('L', (Vector((-RR[0][0] * -1, *RR[0][1:])), RR[1])), ('R', (L[0], L[1]))):
            s.point('upperarm01.' + q, 'lowerarm01.' + q, u); s.point('lowerarm01.' + q, 'wrist.' + q, f)
        if any(head):
            for ax, d in zip(((1, 0, 0), (0, 1, 0), (0, 0, 1)), head):
                if d: s.rot('neck02', ax, d * .5); s.rot('head', ax, d * .5)

    def hips(s): 
        V, UV, F, gr, W, RG = base_obj(); return sum((s.P[i] for i in gr['joint-pelvis']), Vector()) / len(gr['joint-pelvis'])

    def place(s, c, rz):
        """お尻を床の c に置く。rz＝0 で -Y を向く"""
        h = s.hips(); s.arm.rotation_euler = (0, 0, rz); s.arm.location = Vector(c) - Matrix.Rotation(rz, 3, 'Z') @ Vector((h.x, h.y, h.z - .10))


def reach(s, q, T, pole=(0, 0, -1)):
    """腕を2本の骨で T（世界座標の手首の位置）に伸ばす。q='L'/'R'"""
    bpy.context.view_layer.update(); p = s.arm.pose.bones; I = s.arm.matrix_world.inverted(); T = I @ Vector(T); po = I.to_3x3() @ Vector(pole)
    S = p['upperarm01.' + q].matrix.translation; E = p['lowerarm01.' + q].matrix.translation; Wr = p['wrist.' + q].matrix.translation; a, b = (E - S).length, (Wr - E).length
    d = T - S; L = min(d.length, (a + b) * .995); u = d.normalized(); x = (a * a - b * b + L * L) / (2 * L); h = math.sqrt(max(0, a * a - x * x)); n = (po - u * po.dot(u)).normalized()
    s.point('upperarm01.' + q, 'lowerarm01.' + q, u * x + n * h); s.point('lowerarm01.' + q, 'wrist.' + q, u * L - (p['lowerarm01.' + q].matrix.translation - S))


def hand(s, q, fwd, palm, curl=15, spread=0):
    """手の向き。fwd＝指先の向き・palm＝手のひらの向き（世界座標）。curl＝指の曲げ"""
    p = s.arm.pose.bones; I = s.arm.matrix_world.inverted().to_3x3(); f = (I @ Vector(fwd)).normalized(); pa = I @ Vector(palm); pa = (pa - f * pa.dot(f)).normalized(); bpy.context.view_layer.update()
    w = p['wrist.' + q].matrix.translation; mid = p['finger3-1.' + q].matrix.translation; a = (mid - w).normalized(); i5 = p['finger5-1.' + q].matrix.translation; i2 = p['finger2-1.' + q].matrix.translation
    side = (i5 - i2); n = a.cross(side).normalized() * (1 if q == 'L' else -1); n = -n if n.dot(s._palm0(q)) < 0 else n
    A = Matrix((a, n, a.cross(n))).transposed(); B = Matrix((f, pa, f.cross(pa))).transposed(); Q = B @ A.inverted(); b = p['wrist.' + q]; M = b.matrix.copy(); h = M.translation.copy(); b.matrix = Matrix.Translation(h) @ Q.to_4x4() @ Matrix.Translation(-h) @ M; bpy.context.view_layer.update()
    ax = f.cross(pa)
    for k in range(2, 6):
        for j, m in ((1, .8), (2, 1.1), (3, .7)): s.rot(f'finger{k}-{j}.{q}', ax, curl * m)


def _palm0(s, q):
    """いまの手のひらの向き（親指の付け根のある側から推定）"""
    p = s.arm.pose.bones; w = p['wrist.' + q].matrix.translation; a = (p['finger3-1.' + q].matrix.translation - w).normalized(); th = p['finger1-3.' + q].matrix.translation - p['finger2-1.' + q].matrix.translation
    i5, i2 = p['finger5-1.' + q].matrix.translation, p['finger2-1.' + q].matrix.translation; sd = (i2 - i5).normalized(); r = th - a * th.dot(a) - sd * th.dot(sd); return r


Person.reach = reach; Person.hand = hand; Person._palm0 = _palm0

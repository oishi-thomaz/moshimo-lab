"""空港の荷物レーンの部品：ベルト・黒いゴムのカーテン・スーツケース・寝てる人。ベルトは +Y へ流れる"""
from base import *; from person import *
BZ = .46; BW = 1.02      # ベルトの高さ・幅


def steel(k='brushed', v=.62, r=.32):
    m = mat('steel' + k, (v, v, v * 1.01), r, 1); n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    if 'an' not in m:
        m['an'] = 1; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (260, 1.2, 260); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.5; t.inputs['Detail'].default_value = 4
        q = n.new('ShaderNodeMapRange'); q.inputs[3].default_value = r * .75; q.inputs[4].default_value = r * 1.45; L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); L.new(t.outputs[0], q.inputs[0]); L.new(q.outputs[0], b.inputs['Roughness'])
    return m


def rubber():
    m = mat('rubber', (.018, .018, .020), .58, bump=.35, nscale=900); n = m.node_tree.nodes; L = m.node_tree.links
    if 'sc' not in m:                                  # すり傷とほこり
        m['sc'] = 1; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9, 1.3, 9); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .72
        c = n.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .46; c.color_ramp.elements[0].color = (.014, .014, .016, 1); c.color_ramp.elements[1].position = .80; c.color_ramp.elements[1].color = (.085, .082, .078, 1)
        L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); L.new(t.outputs[0], c.inputs[0]); L.new(c.outputs[0], b.inputs['Base Color'])
    return m


def empty(n='flow', c=(0, 0, 0)): e = link(bpy.data.objects.new(n, None)); e.location = c; return e
def par(e, *o):
    for q in o: q.parent = e
    return o[0]


def belt(y0, y1, flow=None, x=0, w=BW, z=BZ, skirt=True, legs=True, guard=.16):
    """ベルト1本。flow に乗せるとゴムの面ごと動く"""
    L = y1 - y0; c = (y0 + y1) / 2; o = box('belt', (x, c, z - .006), (w, L, .012), rubber(), .002)
    if flow: o.parent = flow
    st = steel()
    for s in (-1, 1):
        box('rail', (x + s * (w / 2 + .045), c, z - .02), (.085, L, .16), st, .006); box('lip', (x + s * (w / 2 + .012), c, z + .012), (.022, L, .03), mat('blackpl', (.02, .02, .022), .4), .004)
        if guard: box('gd', (x + s * (w / 2 + .075), c, z + .06 + guard / 2), (.012, L, guard), st, .003)
        if skirt: box('sk', (x + s * (w / 2 + .07), c, z / 2 - .05), (.012, L, z - .12), mat('skirt', (.30, .32, .34), .45, .1, noise=.1), .002)
    if legs and not skirt:
        for i in range(int(L / 2) + 1):
            for s in (-1, 1): box('leg', (x + s * (w / 2 + .04), y0 + i * 2 + .3, z / 2 - .05), (.06, .06, z), mat('legp', (.10, .18, .32), .45, noise=.15), .004)
    return o


def curtain(y, w=BW + .04, top=1.28, n=9, x=0, z=BZ, seed=3):
    """黒いゴムの短冊。near(x) で下を通る物の高さに合わせて、毎コマめくれる。戻り値は per に入れる関数"""
    rnd = random.Random(seed); K = 30; H = top - z - .012; sw = w / n * 1.12; S = []; m = mat('strip', (.012, .012, .013), .42, coat=.15, bump=.25, nscale=300)
    for lay in (0, 1):
        for i in range(n - lay):
            cx = x - w / 2 + w / n * (i + .5 + lay * .5); v = []; f = []
            for k in range(K + 1): v += [(cx - sw / 2, y + lay * .03, top - H * k / K), (cx + sw / 2, y + lay * .03, top - H * k / K)]
            for k in range(K): f.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
            o = mesh('strip', v, f, m, smooth=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; S.append([o, cx, y + lay * .03, 0., rnd.random() * 6, rnd.uniform(.85, 1.15)])
    st = {'k': None}

    def go(k, height):
        """height(x,y)＝その位置にある物の上面の高さ（なければベルトの高さ）"""
        for s in S:
            o, cx, yy, lag, ph, a = s; prof = [max(height(cx + d, yy + j * .05) for d in (-sw * .3, 0, sw * .3)) for j in range(0, 14)]; h0 = max(prof[0], height(cx, yy - .03)); d = max(0, h0 - z); sway = (.012 * math.sin(k * .19 + ph)) * a
            pts = []; ang = .0 + sway; py, pz = yy, top; seg = H / K
            for i in range(K + 1):
                pts.append((py, pz)); j = (py - yy) / .05; j0 = max(0, min(12, int(j))); hs = max(z, prof[j0] + (prof[j0 + 1] - prof[j0]) * max(0, min(1, j - j0))) + .008
                tgt = .10 * min(1, d / .2) + sway
                if pz - seg * 2.2 < hs: tgt = 1.50 if d > .03 else tgt
                ang += (tgt - ang) * .42; py += seg * math.sin(ang); pz = max(hs, pz - seg * math.cos(ang))
            co = []
            for i, (p, q) in enumerate(pts): co += [cx - sw / 2, p, q + .002, cx + sw / 2, p, q]
            o.data.vertices.foreach_set('co', co); o.data.update()
    go.strips = [s[0] for s in S]; return go


def hmap(obs, x0, x1, y0, y1, st=.03, z=BZ):
    """物の上面の高さの地図（物の集まりが動く前の位置で1回だけ測る）。h(x, y) を返す"""
    import numpy as np; dg = bpy.context.evaluated_depsgraph_get(); dg.update(); nx, ny = int((x1 - x0) / st) + 1, int((y1 - y0) / st) + 1; M = np.full((nx, ny), z); 
    for o in obs:
        if o.type != 'MESH': continue
        e = o.evaluated_get(dg); me = e.to_mesh(); n = len(me.vertices); c = np.empty(n * 3); me.vertices.foreach_get('co', c); c = c.reshape(-1, 3); T = np.array(e.matrix_world); c = c @ T[:3, :3].T + T[:3, 3]
        fa = np.array([p.center for p in me.polygons]) if len(me.polygons) else np.zeros((0, 3)); fa = fa @ T[:3, :3].T + T[:3, 3]; c = np.concatenate([c, fa])
        if n < 300:                               # 大きい面だけの箱は面の中も埋める
            t = [T[:3, :3] @ np.array(me.vertices[i].co) + T[:3, 3] for i in range(n)]; lo, hi = np.min(t, 0), np.max(t, 0); g = np.array([(a, b, hi[2]) for a in np.arange(lo[0], hi[0], st) for b in np.arange(lo[1], hi[1], st)]); c = np.concatenate([c, g]) if len(g) else c
        i = ((c[:, 0] - x0) / st).round().astype(int); j = ((c[:, 1] - y0) / st).round().astype(int); ok = (i >= 0) & (i < nx) & (j >= 0) & (j < ny); np.maximum.at(M, (i[ok], j[ok]), c[ok, 2]); e.to_mesh_clear()
    N = M.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1): N = np.maximum(N, np.roll(np.roll(M, a, 0), b, 1))
    def h(x, y):
        i, j = int(round((x - x0) / st)), int(round((y - y0) / st)); return float(N[i, j]) if 0 <= i < nx and 0 <= j < ny else z
    return h


COL = {'silver': (.52, .54, .56), 'navy': (.025, .045, .11), 'red': (.34, .025, .03), 'black': (.02, .02, .022), 'mint': (.25, .46, .42), 'yellow': (.62, .40, .04), 'pink': (.62, .30, .32), 'white': (.72, .72, .70), 'green': (.05, .14, .09)}


def suitcase(c=(0, 0, BZ), col='navy', h=.66, w=.45, d=.27, rot=(0, 0, 0), lie=True, flow=None, tag=True, soft=False):
    """キャリーケース。lie なら寝かせて、取っ手を -Y に向ける。底の中心が原点"""
    e = empty('case'); C = COL[col]; M = mat('case' + col + str(soft), C, .34 if not soft else .85, coat=.0 if soft else .35, bump=.12 if not soft else .5, nscale=500 if not soft else 1400, noise=.08); bk = mat('blackpl', (.02, .02, .022), .4); al = steel('tele', .7, .22)
    P = []; r = .045 if not soft else .03
    b = box('sh', (0, 0, h / 2 + .045), (w, d, h), M, r, 6); P.append(b)
    if not soft:
        n = 7
        for i in range(n):
            x = (i - (n - 1) / 2) * w * .115
            for s in (-1, 1): P.append(box('rib', (x, s * d / 2, h / 2 + .045), (w * .055, .010, h * .84), M, .0045, 3))
    else:
        for s, hh in ((-1, .46), (-1, .24)): P.append(box('pk', (0, s * (d / 2 + .012), .045 + h * (.36 if hh > .3 else .78)), (w * .82, .03, h * hh), M, .012, 3))
    P.append(box('zip', (0, 0, h / 2 + .045), (w + .004, .012, h + .004), bk, r, 5))
    for x in (-1, 1):
        P.append(box('tl', (x * w * .24, d * .36, h + .075), (.014, .010, .10), al, .002))
        for y in (-1, 1):
            o = lathe('wh', [(0, -.012), (.022, -.012), (.025, -.008), (.025, .008), (.022, .012), (0, .012)], bk, (x * (w / 2 - .05), y * (d / 2 - .045), .024), 20); o.rotation_euler = (0, R(90), 0); P.append(o); P.append(box('wb', (x * (w / 2 - .05), y * (d / 2 - .045), .043), (.05, .045, .022), bk, .006))
        for z in (.03, h + .06): P.append(box('cor', (x * (w / 2 - .035), 0, z + .0), (.07, d * .96, .03), bk, .012, 3)) if soft else None
    P = [p for p in P if p]; P.append(box('hd', (0, d * .36, h + .128), (w * .52, .024, .024), bk, .009, 3)); P.append(box('gp', (0, 0, h + .065), (.15, .03, .022), bk, .008, 3))
    if tag: t = quad('tg', (w * .10, -.02, h + .075), .30, .05, mat('tagw', (.82, .82, .80), .55), rot=(R(70), .3, .5)); t.modifiers.new('s', 'SOLIDIFY').thickness = .0006; P.append(t)
    for p in P: p.parent = e
    q = (R(90), 0, 0) if lie else (0, 0, 0); g = empty('caseg', c); e.parent = g; e.rotation_euler = q; e.location = (0, (h + .09) / 2, d / 2 + .004) if lie else (0, 0, 0)
    g.rotation_euler = rot
    if flow: g.parent = flow
    g['obs'] = [p.name for p in P]; return g


def lying(flow, y=0, x=0, z=BZ, name='you', top=(.6, .6, .6), arms='side', hair='short04', head_up=0, cloth='male_casualsuit02', knee=0, rz=0, **k):
    """あお向け。足が -Y・頭が +Y。y＝腰の位置"""
    p = Person(name, cloth=cloth, hair=hair, top=pbr('tee%.2f' % top[0], 'rough_linen', (.35, .35), tint=top, sat=0, val=2.1, coords='box', nor=.5) if top else None, **k); mask(p); p.zero()
    for q, s in (('L', 1), ('R', -1)):
        p.point('upperleg01.' + q, 'lowerleg01.' + q, (s * .07, -.02 - knee * .4, -1)); p.point('lowerleg01.' + q, 'foot.' + q, (s * .05, .03 + knee * .5, -1)); p.point('foot.' + q, 'nofoot', (s * .30, -.80, -.55)) if 0 else None
        if arms == 'side': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .26, .06, -1)); p.point('lowerarm01.' + q, 'wrist.' + q, (s * .05, -.10, -1))
        elif arms == 'chest': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .42, .08, -1)); p.point('lowerarm01.' + q, 'wrist.' + q, (-s * .72, -.34, .42))
        elif arms == 'grip': p.point('upperarm01.' + q, 'lowerarm01.' + q, (s * .75, .10, -.75)); p.point('lowerarm01.' + q, 'wrist.' + q, (s * .25, .02, -1))
    if head_up: p.rot('neck02', (1, 0, 0), head_up * .5); p.rot('head', (1, 0, 0), head_up * .5)
    h = p.hips(); e = empty('you', (x, y, z)); e.rotation_euler = (0, 0, rz); p.arm.parent = e; p.arm.rotation_euler = (R(-90), 0, 0); p.arm.location = (-h.x, -h.z, .118 + h.y)
    if flow: e.parent = flow
    p.root = e; return p


def mask(p):
    """アイマスク：目のまわりの肌の面を少し浮かせて布にし、頭の後ろへゴムひもを回す"""
    V_, UV, F, gr, W, RG = base_obj(); P = p.P; ez = (sum((P[i] for i in gr['joint-l-eye']), Vector()) / len(gr['joint-l-eye'])); hc = sum((P[i] for i in gr['joint-head']), Vector()) / len(gr['joint-head']); v = []; f = []; ix = {}
    from mathutils.bvhtree import BVHTree
    bf = [a for g, a, b in F if g == 'body']; bv = BVHTree.FromPolygons([tuple(q) for q in P], bf); NX, NZ = 40, 16; cy = hc.y; 
    for j in range(NZ + 1):
        for i in range(NX + 1):
            u = (i / NX - .5) * 2; t = (j / NZ - .5) * 2; an = u * 1.28; h = .036 * (1 - .28 * abs(u) ** 3) * (1 - .30 * math.exp(-(u / .16) ** 2) * (t < 0)); z = ez.z - .002 + t * h; d = Vector((math.sin(an), -math.cos(an), 0)); o = Vector((0, cy + .01, z)) + d * .3; r = bv.ray_cast(o, -d); q = r[0] if r[0] else o - d * .2; ed = max(abs(t), abs(u)); v.append(q + d * (.0095 - .005 * max(0, ed - .8) * 5))
    # でこぼこをならす（鼻と目のくぼみに布が張る）
    for _ in range(10):
        w = [q.copy() for q in v]
        for j in range(1, NZ):
            for i in range(1, NX): k = j * (NX + 1) + i; m = (w[k - 1] + w[k + 1] + w[k - NX - 1] + w[k + NX + 1]) / 4; v[k] = m if (m - Vector((0, cy, m.z))).length > (w[k] - Vector((0, cy, w[k].z))).length else w[k]
    f = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NZ) for i in range(NX)]; m = mat('emask', (.012, .016, .05), .55, sheen=.3, bump=.3, nscale=900); o = mesh(p.name + 'mask', [tuple(q) for q in v], f, m, smooth=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .005; q.offset = 1; q = o.modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = 1
    a, b = v[(NZ // 2) * (NX + 1)], v[(NZ // 2) * (NX + 1) + NX]; R1 = abs(a.x) + .006; sv = []; sf = []; K = 30; back = max(q.y for q in P if q.z > ez.z - .01 and q.z < ez.z + .02 and abs(q.x) < .05) + .020
    for i in range(K + 1):
        t = math.pi * i / K; x = -R1 * math.cos(t); y = a.y + (back - a.y) * math.sin(t) ** .8
        for dz in (-.007, .007): sv.append((x, y, ez.z + dz + .012 * math.sin(t)))
    so = mesh(p.name + 'strap', sv, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(K)], m, smooth=True); so.modifiers.new('s', 'SOLIDIFY').thickness = .003
    for o_ in (o, so): o_.parent = p.arm; o_.parent_type = 'BONE'; o_.parent_bone = 'head'; bpy.context.view_layer.update(); o_.matrix_world = Matrix(); p.obs.append(o_)


def kids(e): return [bpy.data.objects[n] for n in e['obs']]


def tube(c, l, rot=0, p=40, col=(.93, .97, 1), e=14):
    """直管の蛍光灯（LED）。見える管＋面の明かり"""
    g = empty('tube', c); g.rotation_euler = (0, 0, rot); b = box('tb', (0, 0, 0), (.035, l, .03), mat('tubem%d' % e, col, .5, emit=e), .008); h = box('th', (0, 0, .035), (.09, l + .04, .04), mat('lampw', (.75, .76, .77), .4), .004); b.parent = h.parent = g
    a = area('tubeL', (c[0], c[1], c[2] - .03), (c[0], c[1], c[2] - 1), l if rot else .05, p, col, sy=.05 if rot else l); b.visible_shadow = False; return g

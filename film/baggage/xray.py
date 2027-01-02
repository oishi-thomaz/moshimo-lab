"""X線の検査画面。物を通るほど色が濃くなる（かけ算の透明）。骨は部品を組んで作る"""
import bpy, math, random
from mathutils import Vector as V


def xm(name, col, edge=1.0, base=1.0):
    """col＝1枚通ったときに残る色。ふちほど濃い"""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .35; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*[1 - (1 - c) * base for c in col], 1); x.inputs[7].default_value = (*[c ** (1 + 2.2 * edge) for c in col], 1); L.new(w.outputs['Facing'], x.inputs[0]); L.new(x.outputs[2], t.inputs[0]); L.new(t.outputs[0], o.inputs[0]); return m


def build(g):
    globals().update({k: g[k] for k in ('link', 'box', 'mesh', 'lathe', 'quad', 'empty', 'par', 'lying', 'go', 'N', 'S', 'per', 'a', 'area', 'camera', 'aim', 'mat', 'imat', 'G', 'R', 'ease', 'BG', 'YOU', 'suitcase', 'cam', 'lerp')})
    S.cycles.transparent_max_bounces = 90; S.cycles.max_bounces = 90; S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'; S.view_settings.exposure = 0
    OR = xm('org', (.985, .86, .66), .8); OR2 = xm('org2', (.97, .74, .44), .8); GR = xm('grn', (.55, .86, .60), .9); BL = xm('blu', (.34, .50, .90), .8); BO = xm('bone', (.40, .62, .66), 1.1, 1.0); BK = xm('blk', (.10, .12, .25), .5); r = random.Random(6); fl = empty('fl')

    def cyl(p, q, r0, r1=None, m=BO, k=.0):
        p, q = V(p), V(q); d = q - p; L = d.length; r1 = r1 or r0; pr = [(0, -r0 * .6), (r0 * 1.5, -r0 * .2), (r0 * 1.55, r0 * .7), (r0, L * .16), (r0 * .86, L * .5), (r1, L * .84), (r1 * 1.55, L - r1 * .7), (r1 * 1.5, L + r1 * .2), (0, L + r1 * .6)]; o = lathe('bn', pr, m, (0, 0, 0), 16); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.location = p; o.parent = fl; return o

    def curve(pts, rad, m=BO):
        c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]; s.use_endpoint_u = True; s.order_u = 3; c.bevel_depth = rad; c.bevel_resolution = 3; c.materials.append(m); o = link(bpy.data.objects.new('c', c)); o.parent = fl; return o

    def ball(c, s, m=BO, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20); o = bpy.context.object; o.data.materials.append(m); o.location = c; o.scale = s; o.rotation_euler = rot; [setattr(p, 'use_smooth', True) for p in o.data.polygons]; o.parent = fl; return o
    # 人：画面は上から見た絵（x＝画面の縦、y＝画面の横）。頭が +Y
    y0 = -.15; you = lying(fl, y0, z=0, arms='side', hair=None, shoes=None); SK = xm('skin', (.99, .90, .74), .55); CL = xm('cloth', (.995, .95, .87), .6)
    for o in you.obs: o.data.materials.clear(); o.data.materials.append(SK if 'body' in o.name else CL); [setattr(p, 'material_index', 0) for p in o.data.polygons]
    bpy.context.view_layer.update(); B = {b.name: you.arm.matrix_world @ b.matrix.translation for b in you.arm.pose.bones}; B = {k: V((v.x, v.y, v.z)) for k, v in B.items()}
    hd = B['head']; c = V((0, hd.y + .085, hd.z)); ball(c + V((0, .018, .0)), (.072, .088, .080)); ball(c + V((0, -.062, .018)), (.052, .048, .050)); [ball(c + V((s * .030, -.030, .050)), (.019, .017, .03), BK) for s in (-1, 1)]; ball(c + V((0, -.062, .055)), (.011, .016, .02), BK)
    curve([(-.055, c.y - .045, c.z), (-.050, c.y - .092, c.z + .01), (0, c.y - .118, c.z + .03), (.050, c.y - .092, c.z + .01), (.055, c.y - .045, c.z)], .010); [box('th', (i * .0092, c.y - .088 + .0012 * i * i * .5, c.z + .05), (.0075, .015, .01), BO, .002).__setattr__('parent', fl) for i in range(-4, 5)]
    top, bot = c.y - .12, B['upperleg01.L'].y + .05; n = 22; z = hd.z - .01
    for i in range(n): t = i / (n - 1); y = top + (bot - top) * t; w = .013 + .013 * t; o = box('vt', (0, y, z), (w * 2, abs(bot - top) / n * .72, .03), BO, .005, 2); o.parent = fl; o = box('vp', (0, y, z), (w * 3.4, .007, .012), BO, .003); o.parent = fl
    sh = B['upperarm01.L'].y; cw = [.055, .085, .105, .120, .128, .132, .132, .126, .112, .088]
    for i, w in enumerate(cw):
        y = sh + .035 - i * .0285
        for s in (-1, 1): e = 1 if i < 7 else .62 - .1 * (i - 7); curve([(s * .012, y, z - .02), (s * w * .62, y + .006, z - .045), (s * w, y - .018, z + .01), (s * w * .86, y - .046, z + .075), (s * max(.016, w * (1 - e) + .02), y - .052 + .01 * (i > 4), z + .10)], .0052)
    box('stn', (0, sh - .05, z + .10), (.030, .17, .012), BO, .006).parent = fl
    for s, q in ((1, 'L'), (-1, 'R')):
        S0, E, Wr = B['upperarm01.' + q], B['lowerarm01.' + q], B['wrist.' + q]; cyl(S0, E, .0125); d = (Wr - E).cross(V((0, 0, 1))).normalized() * .011; cyl(E + d, Wr + d, .0075); cyl(E - d, Wr - d, .0075); ball(S0, (.022,) * 3); curve([(s * .012, sh + .035, z + .09), (s * .07, sh + .055, z + .08), (S0.x - s * .01, S0.y + .02, S0.z + .02)], .0065)
        mesh('sc', [(s * .060, sh + .02, z - .03), (s * .150, sh + .01, z - .03), (s * .085, sh - .13, z - .03)], [(0, 1, 2)], BO).parent = fl
        for f in range(1, 6):
            c_ = [B[f'finger{f}-{j}.{q}'] for j in (1, 2, 3) if f'finger{f}-{j}.{q}' in B]; c_ = [Wr + (c_[0] - Wr) * .12] + c_ + [c_[-1] + (c_[-1] - c_[-2]) * .9]; [cyl(c_[i], c_[i] + (c_[i + 1] - c_[i]) * .86, .0042 if i else .0048) for i in range(len(c_) - 1)]
        Hp, K, An = B['upperleg01.' + q], B['lowerleg01.' + q], B['foot.' + q]; cyl(Hp + V((s * .012, 0, 0)), K, .0165, .019); cyl(K + V((-s * .008, -.01, 0)), An, .014, .012); cyl(K + V((s * .024, -.03, 0)), An + V((s * .02, 0, 0)), .006); ball(K + V((0, 0, .03)), (.020, .022, .015)); ball(Hp, (.024,) * 3)
        curve([(s * .015, bot + .055, z), (s * .075, bot + .095, z), (s * .125, bot + .07, z + .02), (s * .118, bot + .015, z + .04), (s * .085, bot - .02, z + .03), (s * .05, bot - .065, z + .03), (s * .022, bot - .070, z + .05), (s * .012, bot - .035, z + .06)], .0125); mesh('il', [(s * .015, bot + .05, z), (s * .075, bot + .09, z), (s * .122, bot + .065, z), (s * .10, bot + .0, z), (s * .03, bot + .0, z)], [(0, 1, 2, 3, 4)], BO).parent = fl
        ft = An; [cyl(ft + V((s * (i - 2) * .012, -.02, .04)), ft + V((s * (i - 2) * .016, -.035, .15)), .0045) for i in range(5)]; ball(ft + V((0, -.02, -.01)), (.026, .024, .032))
    # スーツケースと中身
    def case(y, h, w, rz, seed):
        q = random.Random(seed); e = empty('cs', (q.uniform(-.06, .06), y, 0)); e.rotation_euler = (0, 0, rz); e.parent = fl; I = []
        I += [box('s', (0, 0, .13), (w, h, .25), OR, .05, 6), box('s2', (0, 0, .13), (w - .03, h - .03, .22), OR, .04, 5)]; I += [box('fr', (s * (w / 2 - .01), 0, .13), (.008, h * .9, .03), BL, .003) for s in (-1, 1)] + [box('ha', (s * w * .22, h * .12, .03), (.009, h * .78, .008), BL, .002) for s in (-1, 1)] + [box('hb', (0, h / 2 + .03, .03), (w * .46, .016, .016), BL, .005)]
        for sx in (-1, 1):
            for sy in (-1, 1): o = lathe('wl', [(.008, -.01), (.022, -.01), (.022, .01), (.008, .01)], BL, (sx * (w / 2 - .05), -h / 2 - .01, .06 + .1 * (sy > 0)), 20); o.rotation_euler = (0, R(90), 0); I.append(o)
        for _ in range(7): a1, b1 = q.uniform(.08, .2), q.uniform(.08, .22); I.append(box('c', (q.uniform(-1, 1) * (w / 2 - .12), q.uniform(-1, 1) * (h / 2 - .14), .1), (a1, b1, .05), q.choice((OR, OR, OR2)), .02, 4, rot=(0, 0, q.uniform(-.5, .5))))
        k = q.randrange(3)
        if k == 0: I += [box('pc', (.02, .05, .12), (.17, .25, .012), GR, .008, 3), box('pb', (.02, .0, .12), (.12, .07, .01), BL, .004)]
        elif k == 1: I += [lathe('bt', [(0, 0), (.03, 0), (.032, .12), (.012, .15), (.012, .17), (0, .17)], OR2, (-.08, .08, .1), 24)]; I[-1].rotation_euler = (R(90), 0, .5); [I.append(box('k', (.07 + i * .012, -.10, .1), (.007, .05, .004), BL, .002, rot=(0, 0, i * .5))) for i in range(3)]
        else: I += [box('dr', (.05, .0, .1), (.055, .16, .05), GR, .02, 3), box('dm', (.05, -.03, .1), (.035, .05, .035), BL, .01)]; o = lathe('um', [(.006, -.2), (.006, .2)], BL, (-.10, 0, .1), 12); o.rotation_euler = (R(90), 0, .15); I.append(o)
        par(e, *I)
    for y, h, w, rz, sd in ((1.36, .62, .42, .12, 1), (2.22, .52, .37, 1.35, 5), (3.0, .66, .45, -.1, 3), (3.9, .6, .42, 1.6, 4), (-1.52, .60, .42, -.15, 2), (-2.35, .66, .45, 1.45, 6), (-3.2, .55, .4, .1, 7)): case(y, h, w, rz, sd)
    # 背景は白い光。画面は縦向き：流れは下から上
    BG.inputs[0].default_value = (1, 1, 1, 1); BG.inputs[1].default_value = 1; bk = mat('bez', (.004, .004, .005), .35)
    gr = bpy.data.materials.new('bgm'); gr.use_nodes = True; n = gr.node_tree.nodes; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (.93, .95, .97, 1); gr.node_tree.links.new(e.outputs[0], o.inputs[0]); quad('bg', (0, 0, -.25), 6, 14, gr)
    fl.location.y = 0; go(fl, lambda k: setattr(fl, 'location', (0, -1.55 + 1.35 * ease(k / (N * .42)) + .10 * max(0, k - N * .42) / N, 0)))
    c_ = bpy.data.cameras.new('cam'); c_.type = 'ORTHO'; c_.sensor_fit = 'VERTICAL'; o = link(bpy.data.objects.new('cam', c_)); S.camera = o; o.location = (0, 0, 4)
    for k in range(-1, N + 2): c_.ortho_scale = 2.35 - .30 * ease((k - N * .30) / (N * .45)); c_.keyframe_insert('ortho_scale', frame=k)

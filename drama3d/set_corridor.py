# 置き配：コーポ白樺 2階の共用廊下（夜明け前）。人形劇・クレイ風のセット
import bpy, math, random
from mathutils import Vector
from lib import *
from character import srgb
import textures as T

def world_dawn(strength=1.0):
    w = bpy.data.worlds.new('dawn')
    bpy.context.scene.world = w
    nt = w.node_tree
    nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputWorld', (600, 0))
    bg = node(nt, 'ShaderNodeBackground', (400, 0))
    bg.inputs['Strength'].default_value = strength
    tc = node(nt, 'ShaderNodeTexCoord', (-400, 0))
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-200, 0))
    ramp = node(nt, 'ShaderNodeValToRGB', (0, 0))
    cr = ramp.color_ramp
    cr.elements[0].position = 0.0; cr.elements[0].color = (*srgb(232, 150, 110), 1)   # 地平線の朝焼け
    cr.elements[1].position = 0.32; cr.elements[1].color = (*srgb(22, 34, 72), 1)     # 夜明け前の群青
    e = cr.elements.new(0.08); e.color = (*srgb(120, 112, 150), 1)
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w

def build(seed=4):
    rnd = random.Random(seed)
    world_dawn(0.9)
    M = dict(
        floor=clay('floor', srgb(120, 128, 134), rough=0.75, bump=0.25, prints=0.15, scale=0.6),
        wall=clay('wall', srgb(196, 188, 172), rough=0.85, bump=0.3, prints=0.2, scale=0.5),
        concrete=clay('concrete', srgb(168, 164, 156), rough=0.9, bump=0.5, prints=0.2, scale=0.7),
        ceiling=clay('ceiling', srgb(206, 204, 196), rough=0.9, bump=0.2, scale=0.5),
        door=clay('door', srgb(150, 140, 122), rough=0.45, bump=0.12, prints=0.1, scale=0.8),
        frame=clay('doorframe', srgb(110, 104, 96), rough=0.5, bump=0.1),
        rail=metal('rail', srgb(150, 152, 150), rough=0.35),
        handle=metal('handle', srgb(200, 196, 186), rough=0.2),
        dark=clay('dark', srgb(40, 42, 46), rough=0.6),
        meter=clay('meterbox', srgb(170, 170, 162), rough=0.6, bump=0.15),
        card=clay('cardboard', srgb(176, 130, 82), rough=0.8, bump=0.45, prints=0.3, scale=1.5),
        tape=clay('tape', srgb(196, 160, 110), rough=0.3, bump=0.05),
        tube=emissive('tube', (0.92, 1.0, 0.95), 20.0),
        lamp_cover=clay('lampcover', srgb(235, 235, 228), rough=0.4),
        inner_wall=clay('innerwall', srgb(214, 200, 176), rough=0.85, bump=0.2),
        inner_floor=clay('innerfloor', srgb(140, 100, 70), rough=0.55, bump=0.25, scale=1.2),
        bldg=clay('bldg', srgb(34, 38, 52), rough=0.9, bump=0.0),
        pole=clay('pole', srgb(70, 72, 76), rough=0.8),
    )
    WALL_Y, RAIL_Y, H = 0.8, -0.65, 2.45
    # 床・天井・壁
    box('floor', (14, 2.2, 0.2), (3, 0.0, -0.1), M['floor'], bevel=0.02)
    box('ceiling', (14, 1.7, 0.18), (3, 0.0, H + 0.09), M['ceiling'], bevel=0.02)
    # 壁（ドアの開口を残す）
    doors_x = [0.0, 3.2, 6.4]
    xs = [-4.0] + sum([[x - 0.48, x + 0.48] for x in doors_x], []) + [10.0]
    for i in range(0, len(xs), 2):
        a, b = xs[i], xs[i + 1]
        box(f'wall{i}', (b - a, 0.2, H), ((a + b) / 2, WALL_Y + 0.1, H / 2), M['wall'], bevel=0.015)
    for x in doors_x:
        box(f'lintel{x}', (0.96, 0.2, H - 2.02), (x, WALL_Y + 0.1, (H + 2.02) / 2), M['wall'], bevel=0.015)
    # 端の壁（突き当たり）
    box('endwall', (0.2, 1.6, H), (9.6, 0.05, H / 2), M['wall'], bevel=0.015)
    # 腰壁と手すり
    box('parapet', (14, 0.16, 1.02), (3, RAIL_Y, 0.51), M['concrete'], bevel=0.02)
    cylinder('handrail', 0.025, 14, (3, RAIL_Y + 0.02, 1.08), M['rail'], rot=(0, math.radians(90), 0))
    for x in [-1.6, 1.6, 4.8, 8.0]:
        cylinder(f'railpost{x}', 0.012, 0.08, (x, RAIL_Y + 0.02, 1.04), M['rail'])
    # 柱（腰壁側）
    for x in [-3.2, 1.6, 4.8, 8.0]:
        box(f'pillar{x}', (0.32, 0.3, H), (x, RAIL_Y - 0.02, H / 2), M['concrete'], bevel=0.02)
    # 排水溝の線
    box('gutter', (14, 0.06, 0.01), (3, RAIL_Y + 0.13, 0.003), M['dark'], bevel=0.0)

    # ドア（203は開けて、ほかは閉める）
    plates = {0.0: '203', 3.2: '202', 6.4: '201'}
    ctrl = {}
    for x in doors_x:
        # 枠
        for dx in (-0.45, 0.45):
            box(f'jamb{x}{dx}', (0.05, 0.12, 2.04), (x + dx, WALL_Y - 0.02, 1.02), M['frame'], bevel=0.008)
        box(f'head{x}', (0.95, 0.12, 0.05), (x, WALL_Y - 0.02, 2.04), M['frame'], bevel=0.008)
        piv = link(bpy.data.objects.new(f'hinge{x}', None))
        piv.location = (x + 0.42, WALL_Y - 0.03, 0)
        leaf = box(f'door{x}', (0.84, 0.045, 1.99), (x, WALL_Y - 0.03, 1.0), M['door'], bevel=0.012)
        lev = box(f'lever{x}', (0.13, 0.025, 0.025), (x - 0.30, WALL_Y - 0.085, 1.0), M['handle'], bevel=0.008)
        cyl = cylinder(f'rose{x}', 0.03, 0.02, (x - 0.36, WALL_Y - 0.065, 1.0), M['handle'], rot=(math.radians(90), 0, 0))
        eye = cylinder(f'peep{x}', 0.009, 0.01, (x, WALL_Y - 0.06, 1.52), M['handle'], rot=(math.radians(90), 0, 0))
        slot = box(f'slot{x}', (0.28, 0.01, 0.045), (x, WALL_Y - 0.058, 0.82), M['handle'], bevel=0.004)
        for o in (leaf, lev, cyl, eye, slot):
            o.parent = piv; o.matrix_parent_inverse = piv.matrix_world.inverted()
        ctrl[plates[x]] = piv
        # 部屋番号の札
        pm = image_mat(f'plate{x}', T.plate(plates[x]), rough=0.5)
        pl = plane(f'plate{x}', 0.16, 0.088, (x - 0.66, WALL_Y - 0.002, 1.62), pm, rot=(math.radians(90), 0, 0))
        # インターホン
        box(f'intercom{x}', (0.08, 0.03, 0.12), (x - 0.66, WALL_Y - 0.012, 1.38), M['lamp_cover'], bevel=0.01)
        cylinder(f'icbtn{x}', 0.014, 0.01, (x - 0.66, WALL_Y - 0.03, 1.35), M['dark'], rot=(math.radians(90), 0, 0))
    # 203 を開ける（外開き）
    ctrl['203'].rotation_euler = (0, 0, math.radians(-78))

    # メーターボックスと配管
    box('meterbox', (0.7, 0.08, 1.1), (-1.6, WALL_Y - 0.04, 1.15), M['meter'], bevel=0.015)
    box('meterwin', (0.22, 0.01, 0.14), (-1.6, WALL_Y - 0.085, 1.45), glossy('meterglass', srgb(30, 34, 40), 0.05), bevel=0.004)
    cylinder('pipe1', 0.025, H, (-2.15, WALL_Y - 0.05, H / 2), M['meter'])
    box('meterbox2', (0.7, 0.08, 1.1), (4.8, WALL_Y - 0.04, 1.15), M['meter'], bevel=0.015)

    # 天井の蛍光灯
    lights = []
    for i, x in enumerate([-1.6, 1.6, 4.8, 8.0]):
        box(f'fixture{x}', (0.7, 0.14, 0.06), (x, 0.15, H - 0.03), M['lamp_cover'], bevel=0.015)
        tube = cylinder(f'tube{x}', 0.016, 0.6, (x, 0.15, H - 0.075), M['tube'], rot=(0, math.radians(90), 0))
        l = area_light(f'fl{x}', (x, 0.15, H - 0.1), 0.6, 18, (0.88, 1.0, 0.93), size_y=0.08)
        l.rotation_euler = (0, 0, 0)
        lights.append((tube, l))

    # 部屋の中（玄関）：暖かい明かり
    box('genkan_floor', (1.0, 1.4, 0.04), (0, WALL_Y + 0.85, 0.02), M['inner_floor'], bevel=0.005)
    box('step', (1.0, 1.0, 0.18), (0, WALL_Y + 1.9, 0.09), M['inner_floor'], bevel=0.01)
    box('inner_l', (0.06, 2.6, H), (-0.5, WALL_Y + 1.4, H / 2), M['inner_wall'], bevel=0.0)
    box('inner_r', (0.06, 2.6, H), (0.5, WALL_Y + 1.4, H / 2), M['inner_wall'], bevel=0.0)
    box('inner_back', (1.1, 0.06, H), (0, WALL_Y + 2.7, H / 2), M['inner_wall'], bevel=0.0)
    box('inner_ceil', (1.1, 2.6, 0.05), (0, WALL_Y + 1.4, H), M['inner_wall'], bevel=0.0)
    box('shoebox', (0.3, 0.9, 0.95), (0.33, WALL_Y + 1.0, 0.5), clay('shoebox', srgb(200, 180, 150), rough=0.6), bevel=0.015)
    area_light('genkan_light', (0, WALL_Y + 1.3, H - 0.08), 0.4, 50, srgb(255, 196, 140))

    # 置き配の段ボール（ドアの前）
    bx = box('parcel', (0.42, 0.32, 0.26), (0.08, 0.22, 0.13), M['card'], bevel=0.008, seg=2, rot=(0, 0, math.radians(7)))
    tp = box('parcel_tape', (0.07, 0.322, 0.262), (0, 0, 0), M['tape'], bevel=0.002)
    tp.parent = bx
    lab = plane('parcel_label', 0.165, 0.11, (-0.118, -0.03, 0.1312), image_mat('label', T.label(), rough=0.55))
    lab.parent = bx

    # 外の景色：遠くのビル・電柱・電線
    for i in range(26):
        w = rnd.uniform(6, 16); d = rnd.uniform(6, 12); h = rnd.uniform(8, 34)
        x = rnd.uniform(-30, 40); y = rnd.uniform(-70, -18)
        b = box(f'bldg{i}', (w, d, h), (x, y, h / 2 - 6), None, bevel=0.0)
        wm = clay(f'bw{i}', srgb(30, 34, 48), rough=0.9, bump=0.0)
        img = bpy.data.images.load(T.windows(seed=i % 6))
        nt = wm.node_tree
        p = nt.nodes['Principled BSDF']
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
        tc = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (0.08, 0.08, 0.05)
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
        t.projection = 'BOX'
        nt.links.new(t.outputs['Color'], p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value = 1.6
        setmat(b, wm)
    cylinder('upole', 0.14, 14, (2.4, -3.0, 2.0), M['pole'])
    for k, z in enumerate([6.8, 6.4]):
        box(f'wire{k}', (40, 0.012, 0.012), (2.4, -3.0 - 0.05 * k, z), M['dark'], bevel=0.0)
    # 朝焼けの照り返し（外から入る冷たい光）
    area_light('sky_fill', (2, -6, 3.0), 6.0, 90, srgb(150, 170, 230), target=(2, 0.4, 1.0))
    return dict(M=M, doors=ctrl, parcel=bx, lights=lights)

# マンションの家（人形劇・クレイ風）：リビング・子ども部屋・家の廊下・ダイニング・夜勤の休憩所
# どのセットも自分のコレクションに入れて、ショットごとに use() で1つだけ描く。セットの原点は離して置く
import bpy, math, random
from mathutils import Vector
from lib import *
from person import srgb

ORIGIN = dict(living=(0, 0, 0), dining=(12, 0, 0), kid=(24, 0, 0), hall=(36, 0, 0), work=(48, 0, 0),
              genkan=(60, 0, 0), apart=(72, 0, 0), bedroom=(84, 0, 0), park=(100, 0, 0), entry=(120, 0, 0))
SETS = {}

def _collect(name, fn):
    before = set(bpy.data.objects)
    info = fn(Vector(ORIGIN[name])) or {}
    new = [o for o in bpy.data.objects if o not in before]
    col = bpy.data.collections.new('set_' + name)
    bpy.context.scene.collection.children.link(col)
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    info['collection'] = col
    info['origin'] = Vector(ORIGIN[name])
    SETS[name] = info
    return info

def use(name):
    """そのセットだけを描く（ほかのセットは外す）"""
    vl = bpy.context.view_layer
    for lc in vl.layer_collection.children:
        if lc.name.startswith('set_'):
            lc.exclude = (lc.name != 'set_' + name)
    w = SETS[name].get('world')
    if w: bpy.context.scene.world = w

def world_color(name, color, strength):
    w = bpy.data.worlds.new(name)
    nt = w.node_tree
    bg = nt.nodes['Background']
    bg.inputs['Color'].default_value = (*color, 1)
    bg.inputs['Strength'].default_value = strength
    return w

_M = {}
def M(key):
    if not _M:
        _M.update(
            floor=clay('h_floor', srgb(150, 108, 74), rough=0.55, bump=0.25, prints=0.15, scale=1.2),
            wall=clay('h_wall', srgb(222, 214, 198), rough=0.88, bump=0.25, prints=0.15, scale=0.5),
            kidwall=clay('h_kidwall', srgb(206, 220, 226), rough=0.88, bump=0.25, prints=0.15, scale=0.5),
            ceiling=clay('h_ceiling', srgb(230, 228, 220), rough=0.9, bump=0.15, scale=0.5),
            base=clay('h_baseboard', srgb(180, 160, 136), rough=0.6),
            wood=clay('h_wood', srgb(172, 128, 88), rough=0.5, bump=0.2, scale=1.0),
            dark=clay('h_darkwood', srgb(96, 70, 52), rough=0.5, bump=0.2),
            white=clay('h_white', srgb(232, 230, 222), rough=0.45, bump=0.12),
            sofa=clay('h_sofa', srgb(118, 132, 120), rough=0.9, bump=0.6, prints=0.5, scale=2.0, sheen=0.3),
            cushion=clay('h_cushion', srgb(214, 170, 96), rough=0.9, bump=0.5, prints=0.4, scale=2.0, sheen=0.3),
            rug=clay('h_rug', srgb(196, 182, 160), rough=0.95, bump=0.7, prints=0.3, scale=3.0, sheen=0.4),
            curtain=clay('h_curtain', srgb(150, 170, 186), rough=0.9, bump=0.4, scale=1.5, sheen=0.3),
            kidcurtain=clay('h_kidcurtain', srgb(238, 196, 176), rough=0.9, bump=0.4, scale=1.5, sheen=0.3),
            glass=clay('h_night', srgb(20, 30, 58), rough=0.2, bump=0.0),
            metal=metal('h_metal', srgb(190, 188, 182), rough=0.3),
            black=clay('h_black', srgb(26, 26, 30), rough=0.35, bump=0.05),
            blanket=clay('h_blanket', srgb(250, 214, 120), rough=0.92, bump=0.6, prints=0.4, scale=2.4, sheen=0.35),
            sheet=clay('h_sheet', srgb(240, 236, 228), rough=0.9, bump=0.4, scale=2.0, sheen=0.3),
            rabbit=clay('h_rabbit', srgb(236, 226, 214), rough=0.95, bump=0.6, prints=0.3, scale=3.0, sheen=0.4),
            pink=clay('h_pink', srgb(238, 150, 160), rough=0.7),
            blue=clay('h_blue', srgb(96, 150, 210), rough=0.7),
            green=clay('h_green', srgb(120, 180, 110), rough=0.7),
            yellow=clay('h_yellow', srgb(240, 200, 80), rough=0.7),
            red=clay('h_red', srgb(210, 70, 60), rough=0.7),
            cardboard=clay('h_card', srgb(176, 130, 82), rough=0.8, bump=0.45, prints=0.3, scale=1.5),
            concrete=clay('h_concrete', srgb(150, 150, 146), rough=0.9, bump=0.5, prints=0.2, scale=0.7),
            shelf=clay('h_rack', srgb(60, 96, 150), rough=0.5, bump=0.1),
            orange=clay('h_rackbeam', srgb(226, 130, 50), rough=0.5, bump=0.1),
            led=emissive('h_led', (1.0, 0.08, 0.04), 30.0),
            ledoff=clay('h_ledoff', srgb(90, 30, 30), rough=0.3),
            lens=glossy('h_lens', (0.01, 0.01, 0.012), rough=0.05),
            screen=emissive('h_tvoff', (0.01, 0.01, 0.012), 0.0),
            star=emissive('h_star', srgb(255, 170, 90), 6.0),
            lampshade=emissive('h_lampshade', srgb(255, 200, 140), 3.0),
            vend=emissive('h_vend', srgb(220, 236, 255), 4.0),
            tube=emissive('h_tube', (0.92, 1.0, 0.95), 14.0),
            toast=clay('h_toast', srgb(214, 150, 80), rough=0.8, bump=0.6, prints=0.5, scale=4.0),
            milk=clay('h_milk', srgb(246, 244, 238), rough=0.3),
            sky=emissive('h_morning', srgb(214, 232, 246), 3.0),
        )
    return _M[key]

def room(o, w, d, h, wallmat, door=None, window=None):
    """床・天井・4枚の壁。door=('S'|'N'|'E'|'W', 中心, 幅)・window=(壁, 中心, 幅, 下, 上)"""
    box('floor', (w, d, 0.1), o + Vector((0, 0, -0.05)), M('floor'), bevel=0.01)
    box('ceiling', (w, d, 0.1), o + Vector((0, 0, h + 0.05)), M('ceiling'), bevel=0.0)
    t = 0.1
    def wall(side, holes):
        if side in 'NS':
            y = o.y + (d / 2 + t / 2) * (1 if side == 'N' else -1)
            xs = [-w / 2 - t]
            segs = []
            for (c, hw, z0, z1) in sorted(holes):
                segs.append((xs[-1], c - hw, 0, h))
                segs.append((c - hw, c + hw, 0, z0))
                segs.append((c - hw, c + hw, z1, h))
                xs.append(c + hw)
            segs.append((xs[-1], w / 2 + t, 0, h))
            for a, b, z0, z1 in segs:
                if b - a > 0.001 and z1 - z0 > 0.001:
                    box('wall' + side, (b - a, t, z1 - z0), Vector((o.x + (a + b) / 2, y, o.z + (z0 + z1) / 2)), wallmat, bevel=0.0)
            box('base' + side, (w, 0.02, 0.08), Vector((o.x, y - (t / 2 + 0.01) * (1 if side == 'N' else -1), o.z + 0.04)), M('base'), bevel=0.0)
        else:
            x = o.x + (w / 2 + t / 2) * (1 if side == 'E' else -1)
            ys = [-d / 2]
            segs = []
            for (c, hw, z0, z1) in sorted(holes):
                segs.append((ys[-1], c - hw, 0, h))
                segs.append((c - hw, c + hw, 0, z0))
                segs.append((c - hw, c + hw, z1, h))
                ys.append(c + hw)
            segs.append((ys[-1], d / 2, 0, h))
            for a, b, z0, z1 in segs:
                if b - a > 0.001 and z1 - z0 > 0.001:
                    box('wall' + side, (t, b - a, z1 - z0), Vector((x, o.y + (a + b) / 2, o.z + (z0 + z1) / 2)), wallmat, bevel=0.0)
            box('base' + side, (0.02, d, 0.08), Vector((x - (t / 2 + 0.01) * (1 if side == 'E' else -1), o.y, o.z + 0.04)), M('base'), bevel=0.0)
    holes = {s: [] for s in 'NSEW'}
    if door: holes[door[0]].append((door[1], door[2] / 2, 0, 2.0))
    if window: holes[window[0]].append((window[1], window[2] / 2, window[3], window[4]))
    for s in 'NSEW':
        wall(s, holes[s])

def clock(name, loc, hh, mm, r=0.16):
    """奥の壁（手前向き）にかける時計"""
    loc = Vector(loc)
    cylinder(name + '_face', r, 0.035, loc, M('white'), rot=(math.radians(90), 0, 0), seg=40, bevel=0.008)
    cylinder(name + '_rim', r + 0.012, 0.03, loc + Vector((0, 0.004, 0)), M('dark'), rot=(math.radians(90), 0, 0), seg=40, bevel=0.006)
    c = loc + Vector((0, -0.022, 0))
    for i in range(12):
        a = i / 12 * 2 * math.pi
        sphere(f'{name}_tick{i}', 0.008, c + Vector((math.sin(a), 0, math.cos(a))) * r * 0.82, M('black'), seg=10, rings=6)
    for k, (L, wd, ang) in enumerate(((r * 0.5, 0.014, (hh % 12 + mm / 60) / 12), (r * 0.75, 0.009, mm / 60))):
        a = ang * 2 * math.pi
        h = box(f'{name}_hand{k}', (wd, 0.004, L), c + Vector((math.sin(a), -0.004 * k, math.cos(a))) * 1 + Vector((math.sin(a), 0, math.cos(a))) * (L / 2 - 1), M('black'), bevel=0.0)
        h.location = c + Vector((0, -0.004 * (k + 1), 0)) + Vector((math.sin(a), 0, math.cos(a))) * L / 2
        h.rotation_euler = (0, a, 0)

def mimamori_cam(name, loc, rot_z, tilt=25, leds=True):
    """白い見守りカメラ（丸い頭・黒いレンズ・赤く光る4つの点）"""
    base = cylinder(name + '_base', 0.038, 0.02, loc, M('white'), seg=32, bevel=0.006)
    neck = cylinder(name + '_neck', 0.012, 0.04, Vector(loc) + Vector((0, 0, 0.03)), M('white'), seg=16)
    head = empty_at(name + '_head', Vector(loc) + Vector((0, 0, 0.085)))
    shell = sphere(name + '_shell', 0.048, head.location, M('white'), scale=(1, 0.95, 1), seg=40, rings=20)
    front = Vector((0, -0.044, 0))
    lens = sphere(name + '_lens', 0.02, head.location + front, M('lens'), scale=(1, 0.5, 1), seg=24, rings=12)
    ring = cylinder(name + '_ring', 0.026, 0.006, head.location + front * 0.98, M('black'), rot=(math.radians(90), 0, 0), seg=32)
    dots = []
    for i, (dx, dz) in enumerate(((-0.031, 0.0), (0.031, 0.0), (0.0, 0.031), (0.0, -0.031))):
        dots.append(sphere(f'{name}_led{i}', 0.0045, head.location + Vector((dx, -0.037, dz)), M('led') if leds else M('ledoff'), seg=10, rings=6))
    grill = []
    for i in range(5):
        grill.append(box(f'{name}_grill{i}', (0.003, 0.004, 0.018), head.location + Vector((-0.012 + i * 0.006, -0.03, -0.034)), M('black'), bevel=0.0))
    for o in [shell, lens, ring] + dots + grill:
        o.parent = head; o.matrix_parent_inverse = head.matrix_world.inverted()
    head.rotation_euler = (math.radians(tilt), 0, rot_z)
    for o in (base, neck):
        o.rotation_euler = (0, 0, rot_z)
    return head

def empty_at(name, loc):
    o = link(bpy.data.objects.new(name, None))
    o.location = loc
    bpy.context.view_layer.update()  # 子を付ける前に位置を確定させる（しないと子が2倍ずれる）
    return o

def frame_photo(name, loc, rot_z, w=0.14, h=0.18, color=(200, 180, 150)):
    fr = box(name, (w, 0.02, h), loc, M('dark'), bevel=0.004, rot=(math.radians(-8), 0, rot_z))
    ph = box(name + '_p', (w * 0.78, 0.004, h * 0.8), Vector(loc) + Vector((math.sin(rot_z) * 0.012, -math.cos(rot_z) * 0.012, 0)), clay(name + '_pm', srgb(*color), rough=0.4), bevel=0.0, rot=(math.radians(-8), 0, rot_z))
    return fr

def curtain(name, x0, x1, y, z0, z1, mat, folds=7, axis='x', o=Vector((0, 0, 0))):
    n = folds
    for i in range(n):
        t = (i + 0.5) / n
        c = x0 + (x1 - x0) * t
        r = abs(x1 - x0) / n * 0.62
        if axis == 'x':
            cylinder(f'{name}{i}', r, z1 - z0, o + Vector((c, y, (z0 + z1) / 2)), mat, seg=16)
        else:
            cylinder(f'{name}{i}', r, z1 - z0, o + Vector((y, c, (z0 + z1) / 2)), mat, seg=16)

# ── リビング（夜）：ソファ・ローテーブル・掛け時計・棚のもう1台のカメラ ──────────
def build_living(o):
    W, D, H = 4.4, 3.8, 2.4
    room(o, W, D, H, M('wall'), door=('W', -1.2, 0.85), window=('E', 0.2, 1.4, 0.7, 2.1))
    V = lambda x, y, z: o + Vector((x, y, z))
    box('rug', (2.4, 1.7, 0.02), V(0, 0.35, 0.01), M('rug'), bevel=0.01)
    # ソファ（奥の壁ぎわ、手前向き）
    box('sofa_seat', (1.9, 0.78, 0.22), V(0, 1.38, 0.31), M('sofa'), bevel=0.06)
    box('sofa_base', (1.9, 0.8, 0.2), V(0, 1.4, 0.11), M('sofa'), bevel=0.04)
    box('sofa_back', (1.9, 0.24, 0.5), V(0, 1.72, 0.62), M('sofa'), bevel=0.08)
    for sx in (1, -1):
        box(f'sofa_arm{sx}', (0.2, 0.86, 0.36), V(sx * 1.02, 1.38, 0.46), M('sofa'), bevel=0.07)
    box('cushion1', (0.42, 0.14, 0.38), V(-0.62, 1.56, 0.62), M('cushion'), bevel=0.06, rot=(math.radians(-12), 0, math.radians(8)))
    # ローテーブル
    box('table_top', (1.0, 0.55, 0.04), V(0, 0.48, 0.38), M('wood'), bevel=0.01)
    for sx in (1, -1):
        for sy in (1, -1):
            box('table_leg', (0.04, 0.04, 0.36), V(sx * 0.44, 0.48 + sy * 0.22, 0.18), M('wood'), bevel=0.005)
    cylinder('mug', 0.04, 0.09, V(0.25, 0.42, 0.445), M('white'), seg=24, bevel=0.005)
    box('remote', (0.05, 0.16, 0.02), V(-0.2, 0.5, 0.41), M('black'), bevel=0.006, rot=(0, 0, 0.3))
    # 掛け時計（1時40分）
    clock('clock', V(0.0, D / 2 - 0.03, 1.72), 1, 40)
    # テレビ台とテレビ（左の壁）
    box('tvboard', (0.4, 1.5, 0.4), V(-W / 2 + 0.22, 0.2, 0.2), M('dark'), bevel=0.01)
    box('tv', (0.06, 1.1, 0.64), V(-W / 2 + 0.2, 0.2, 0.78), M('black'), bevel=0.01)
    # 棚（右奥）：写真立てと、もう1台の見守りカメラ（第3話の伏線。絵だけ）
    box('shelf', (0.9, 0.32, 1.1), V(1.62, 1.68, 0.55), M('wood'), bevel=0.01)
    for z in (0.4, 0.8):
        box('shelf_board', (0.86, 0.3, 0.02), V(1.62, 1.66, z), M('dark'), bevel=0.0)
    frame_photo('photo1', V(1.45, 1.62, 1.2), math.pi, color=(210, 190, 160))
    frame_photo('photo2', V(1.68, 1.62, 1.18), math.pi, w=0.12, h=0.15, color=(180, 200, 210))
    mimamori_cam('livcam', V(1.92, 1.66, 1.1), math.radians(-59), tilt=12)
    # フロアランプ（ソファの左）
    cylinder('lamp_pole', 0.015, 1.4, V(-1.4, 1.5, 0.7), M('metal'), seg=12)
    cylinder('lamp_base', 0.14, 0.03, V(-1.4, 1.5, 0.015), M('metal'), seg=24)
    cylinder('lamp_shade', 0.19, 0.28, V(-1.4, 1.5, 1.45), M('lampshade'), seg=32)
    # 窓（右の壁）とカーテン
    box('window_glass', (0.02, 1.4, 1.4), V(W / 2 + 0.06, 0.2, 1.4), M('glass'), bevel=0.0)
    curtain('curtainL', -0.65, -0.35, W / 2 - 0.08, 0.62, 2.25, M('curtain'), folds=4, axis='y', o=o)
    curtain('curtainR', 0.75, 1.05, W / 2 - 0.08, 0.62, 2.25, M('curtain'), folds=4, axis='y', o=o)
    # 植物
    cylinder('pot', 0.12, 0.25, V(1.85, -0.9, 0.125), M('white'), seg=24, bevel=0.01)
    for i in range(6):
        a = i / 6 * 2 * math.pi
        sphere(f'leaf{i}', 0.11, V(1.85 + math.cos(a) * 0.08, -0.9 + math.sin(a) * 0.08, 0.42 + (i % 2) * 0.12), M('green'), scale=(1, 0.6, 1.4), seg=16, rings=8)
    L = {}
    L['lamp'] = point_light('liv_lamp', V(-1.4, 1.5, 1.42), 30, srgb(255, 196, 140), radius=0.18)
    L['moon'] = area_light('liv_moon', V(W / 2 + 0.8, 0.2, 1.5), 1.4, 60, srgb(150, 170, 230), target=V(0, 0.6, 0.6))
    L['fill'] = area_light('liv_fill', V(0, -1.6, 2.2), 1.6, 12, srgb(160, 170, 210), target=V(0, 1, 0.6))
    return dict(lights=L, world=world_color('w_liv', srgb(10, 14, 26), 0.3))

# ── 子ども部屋（夜）：ベッド・うさぎ・星の常夜灯・棚の上のカメラ ──────────
def build_kid(o):
    W, D, H = 3.2, 3.0, 2.4
    room(o, W, D, H, M('kidwall'), door=('S', 0.75, 0.8), window=('E', 0.35, 0.9, 0.85, 1.95))
    V = lambda x, y, z: o + Vector((x, y, z))
    # ベッド（奥の壁ぎわ。頭は左）
    bx, by = -0.35, 0.95
    box('bed_frame', (1.6, 0.9, 0.28), V(bx, by, 0.2), M('white'), bevel=0.03)
    box('bed_head', (0.06, 0.9, 0.75), V(bx - 0.83, by, 0.42), M('white'), bevel=0.03)
    box('bed_foot', (0.06, 0.9, 0.45), V(bx + 0.83, by, 0.3), M('white'), bevel=0.03)
    box('mattress', (1.56, 0.86, 0.14), V(bx, by, 0.4), M('sheet'), bevel=0.05)
    box('pillow', (0.34, 0.56, 0.11), V(bx - 0.6, by, 0.52), M('sheet'), bevel=0.05)
    blank = blob('blanket', [('CUBE', tuple(V(bx + 0.18, by, 0.5)), 0.08, (0.55, 0.42, 0.05), (0, 0, 0)),
                             ('ELLIPSOID', tuple(V(bx + 0.05, by - 0.02, 0.53)), 0.12, (1.6, 1.0, 0.45), (0, 0, 0))], M('blanket'), res=0.02)
    # うさぎのぬいぐるみ（枕の横）
    rb = V(bx - 0.62, by + 0.32, 0.6)
    sphere('rabbit_body', 0.07, rb, M('rabbit'), scale=(1, 0.9, 1.1), seg=24, rings=12)
    sphere('rabbit_head', 0.055, rb + Vector((0, -0.01, 0.1)), M('rabbit'), seg=24, rings=12)
    for sx in (1, -1):
        sphere(f'rabbit_ear{sx}', 0.02, rb + Vector((sx * 0.025, 0, 0.19)), M('rabbit'), scale=(1, 0.6, 3.0), seg=16, rings=8)
        sphere(f'rabbit_eye{sx}', 0.006, rb + Vector((sx * 0.02, -0.05, 0.11)), M('black'), seg=8, rings=4)
    # ベッドの横の小さないす
    cylinder('stool', 0.16, 0.04, V(-0.78, 0.28, 0.42), M('wood'), seg=28, bevel=0.01)
    for i in range(3):
        a = i / 3 * 2 * math.pi
        cylinder(f'stool_leg{i}', 0.018, 0.42, V(-0.78 + math.cos(a) * 0.11, 0.28 + math.sin(a) * 0.11, 0.21), M('wood'), seg=10)
    # サイドテーブルと星の常夜灯
    box('side', (0.36, 0.36, 0.42), V(0.75, 1.15, 0.21), M('wood'), bevel=0.01)
    star = sphere('nightlight', 0.07, V(0.75, 1.15, 0.5), M('star'), scale=(1, 0.5, 1), seg=24, rings=12)
    # 左の壁の高い棚と見守りカメラ（ベッドを見下ろす）
    box('cam_shelf', (0.30, 0.4, 0.03), V(-W / 2 + 0.15, -0.55, 1.75), M('wood'), bevel=0.005)
    cam = mimamori_cam('kidcam', V(-W / 2 + 0.25, -0.55, 1.765), math.radians(144), tilt=28)
    # 本とおもちゃ
    box('toybox', (0.5, 0.35, 0.32), V(1.15, -0.75, 0.16), M('pink'), bevel=0.03, rot=(0, 0, 0.2))
    for i, (c, xy) in enumerate((('blue', (0.1, -0.2)), ('yellow', (0.22, -0.32)), ('red', (0.0, -0.4)), ('green', (0.3, -0.12)))):
        box(f'block{i}', (0.08, 0.08, 0.08), V(xy[0], xy[1], 0.04 + (i == 1) * 0.08), M(c), bevel=0.01, rot=(0, 0, i * 0.5))
    box('kidrug', (1.3, 1.0, 0.02), V(0.15, -0.25, 0.01), M('rug'), bevel=0.01)
    # 窓（右の壁）・カーテン・クレセント錠
    box('kid_glass', (0.02, 0.9, 1.1), V(W / 2 + 0.06, 0.35, 1.4), M('glass'), bevel=0.0)
    box('kid_sash', (0.03, 0.03, 1.1), V(W / 2 + 0.04, 0.35, 1.4), M('white'), bevel=0.0)
    lock = box('kid_lock', (0.03, 0.05, 0.03), V(W / 2 + 0.02, 0.35, 1.25), M('metal'), bevel=0.005)
    curtain('kcurtL', -0.2, 0.0, W / 2 - 0.08, 0.8, 2.1, M('kidcurtain'), folds=3, axis='y', o=o)
    curtain('kcurtR', 0.7, 0.9, W / 2 - 0.08, 0.8, 2.1, M('kidcurtain'), folds=3, axis='y', o=o)
    # 壁の星のシール
    for i in range(7):
        rnd = random.Random(i)
        sphere(f'wallstar{i}', 0.03, V(-0.9 + i * 0.3, D / 2 - 0.045, 1.45 + rnd.random() * 0.5), M('yellow'), scale=(1, 0.2, 1), seg=10, rings=5)
    # ドア（手前の壁。開くと廊下の明かり）
    door = empty_at('kid_door_hinge', V(0.75 - 0.4, -D / 2 - 0.05, 0))
    leaf = box('kid_door', (0.78, 0.04, 1.98), V(0.75, -D / 2 - 0.05, 0.99), M('white'), bevel=0.01)
    knob = sphere('kid_knob', 0.025, V(1.05, -D / 2 - 0.09, 0.95), M('metal'), seg=16, rings=8)
    for x in (leaf, knob):
        x.parent = door; x.matrix_parent_inverse = door.matrix_world.inverted()
    L = {}
    L['star'] = point_light('kid_star', V(0.75, 1.1, 0.55), 6, srgb(255, 160, 80), radius=0.08)
    L['moon'] = area_light('kid_moon', V(W / 2 + 0.7, 0.35, 1.5), 0.9, 25, srgb(140, 160, 230), target=V(-0.3, 0.8, 0.5))
    L['door'] = area_light('kid_doorlight', V(0.75, -D / 2 - 0.5, 1.6), 0.7, 0, srgb(255, 220, 180), target=V(0.2, 0.6, 0.6))
    L['ir'] = point_light('kid_ir', V(-W / 2 + 0.3, -0.62, 1.82), 0, (1, 1, 1), radius=0.03)
    L['fill'] = area_light('kid_fill', V(0, -1.2, 2.3), 1.2, 4, srgb(150, 160, 210), target=V(-0.3, 0.8, 0.4))
    return dict(lights=L, cam=cam, door=door, bed=(bx, by), world=world_color('w_kid', srgb(10, 12, 22), 0.25))

# ── 家の廊下：子ども部屋のドアへ ─────────────────────
def build_hall(o):
    W, D, H = 1.1, 4.6, 2.4
    room(o, W, D, H, M('wall'), door=('N', 0.0, 0.8))
    V = lambda x, y, z: o + Vector((x, y, z))
    for i, y in enumerate((-1.2, 0.4)):
        box(f'hdoor{i}', (0.04, 0.78, 1.98), V(-W / 2 + 0.01, y, 0.99), M('white'), bevel=0.01)
        sphere(f'hknob{i}', 0.025, V(-W / 2 + 0.05, y + 0.3, 0.95), M('metal'), seg=16, rings=8)
    box('kid_door_h', (0.78, 0.04, 1.98), V(0, D / 2 + 0.03, 0.99), M('white'), bevel=0.01)
    sphere('kid_knob_h', 0.025, V(0.3, D / 2 - 0.01, 0.95), M('metal'), seg=16, rings=8)
    box('nameplate', (0.2, 0.01, 0.08), V(0, D / 2 + 0.005, 1.55), M('pink'), bevel=0.004)
    L = {}
    L['liv'] = area_light('hall_liv', V(0, -D / 2 - 0.2, 1.4), 0.9, 140, srgb(255, 200, 150), target=V(0, 1, 1.0))
    L['foot'] = point_light('hall_foot', V(W / 2 - 0.05, 0.8, 0.2), 8, srgb(255, 190, 120), radius=0.05)
    L['top'] = area_light('hall_top', V(0, 1.6, 2.35), 0.5, 15, srgb(200, 210, 240), target=V(0, 1.2, 0))
    return dict(lights=L, world=world_color('w_hall', srgb(8, 10, 18), 0.2))

# ── 朝のダイニング：テーブル・いす3つ・キッチン・朝の窓 ─────────
def build_dining(o):
    W, D, H = 4.0, 3.6, 2.4
    room(o, W, D, H, M('wall'), window=('E', 0.0, 1.6, 0.8, 2.1))
    V = lambda x, y, z: o + Vector((x, y, z))
    box('dtable', (1.3, 0.8, 0.04), V(0, 0.2, 0.72), M('wood'), bevel=0.01)
    for sx in (1, -1):
        for sy in (1, -1):
            box('dleg', (0.05, 0.05, 0.7), V(sx * 0.58, 0.2 + sy * 0.33, 0.35), M('wood'), bevel=0.005)
    def chair(n, x, y, rot, h=0.45):
        g = empty_at(n, V(x, y, 0))
        ps = [box(n + 's', (0.42, 0.42, 0.04), V(x, y, h), M('dark'), bevel=0.01),
              box(n + 'b', (0.42, 0.04, 0.42), V(x, y + 0.2, h + 0.23), M('dark'), bevel=0.01)]
        for sx in (1, -1):
            for sy in (1, -1):
                ps.append(box(n + 'l', (0.035, 0.035, h), V(x + sx * 0.18, y + sy * 0.18, h / 2), M('dark'), bevel=0.004))
        for p in ps:
            p.parent = g; p.matrix_parent_inverse = g.matrix_world.inverted()
        g.rotation_euler = (0, 0, rot)
        return g
    chair('chairA', 0.0, 0.85, 0.0)                  # アカリ（奥）
    chair('chairK', 0.95, 0.2, math.radians(-90), h=0.62)   # ひなた（右・子ども用の高いいす）
    chair('chairT', 0.0, -0.45, math.pi)             # 夫（手前・空いている）
    for x, y in ((0.0, 0.42), (0.45, 0.2)):
        cylinder('plate', 0.11, 0.015, V(x, y, 0.75), M('white'), seg=32, bevel=0.004)
        box('toast', (0.11, 0.1, 0.02), V(x, y, 0.77), M('toast'), bevel=0.012)
    cylinder('cup', 0.035, 0.08, V(0.38, 0.38, 0.78), M('milk'), seg=24, bevel=0.004)
    cylinder('mugA', 0.04, 0.09, V(-0.22, 0.4, 0.785), M('blue'), seg=24, bevel=0.004)
    # キッチン（奥の壁）
    box('counter', (2.6, 0.6, 0.9), V(-0.4, D / 2 - 0.3, 0.45), M('white'), bevel=0.01)
    box('countertop', (2.62, 0.62, 0.04), V(-0.4, D / 2 - 0.3, 0.92), M('dark'), bevel=0.005)
    box('upper', (2.6, 0.35, 0.6), V(-0.4, D / 2 - 0.18, 1.85), M('white'), bevel=0.01)
    cylinder('kettle', 0.09, 0.18, V(-1.2, D / 2 - 0.3, 1.03), M('red'), seg=24, bevel=0.01)
    box('sky', (0.02, 1.6, 1.3), V(W / 2 + 0.08, 0.0, 1.45), M('sky'), bevel=0.0)
    curtain('dcurtL', -1.0, -0.8, W / 2 - 0.08, 0.75, 2.2, M('curtain'), folds=3, axis='y', o=o)
    curtain('dcurtR', 0.8, 1.0, W / 2 - 0.08, 0.75, 2.2, M('curtain'), folds=3, axis='y', o=o)
    L = {}
    L['sun'] = area_light('din_sun', V(W / 2 + 0.6, 0.0, 1.6), 1.6, 380, srgb(255, 240, 220), target=V(0, 0.4, 0.7))
    L['fill'] = area_light('din_fill', V(-1.6, -1.6, 2.2), 2.0, 60, srgb(220, 228, 240), target=V(0, 0.4, 0.8))
    return dict(lights=L, world=world_color('w_din', srgb(200, 210, 220), 0.4))

# ── 夜勤の休憩所（物流センター）：棚・段ボール・自販機・蛍光灯 ─────────
def build_work(o):
    V = lambda x, y, z: o + Vector((x, y, z))
    box('wfloor', (10, 8, 0.1), V(0, 2, -0.05), M('concrete'), bevel=0.0)
    rnd = random.Random(7)
    for row, y in enumerate((2.2, 4.4)):
        for i in range(5):
            x = -3.2 + i * 1.6
            for sx in (-0.72, 0.72):
                box('upright', (0.06, 0.06, 3.2), V(x + sx, y - 0.4, 1.6), M('shelf'), bevel=0.0)
                box('upright', (0.06, 0.06, 3.2), V(x + sx, y + 0.4, 1.6), M('shelf'), bevel=0.0)
            for z in (0.15, 1.15, 2.15):
                box('beam', (1.5, 0.06, 0.08), V(x, y - 0.42, z), M('orange'), bevel=0.0)
                for k in range(3):
                    if rnd.random() < 0.85:
                        s = 0.35 + rnd.random() * 0.2
                        box('carton', (s, 0.6, s * 0.8), V(x - 0.5 + k * 0.5, y, z + 0.06 + s * 0.4), M('cardboard'), bevel=0.01, rot=(0, 0, rnd.uniform(-0.1, 0.1)))
    box('vend', (0.9, 0.7, 1.8), V(-1.6, 0.9, 0.9), M('white'), bevel=0.02)
    box('vend_face', (0.75, 0.02, 1.1), V(-1.6, 0.54, 1.1), M('vend'), bevel=0.0)
    box('bench', (1.4, 0.4, 0.06), V(0.4, 1.0, 0.44), M('dark'), bevel=0.01)
    for sx in (1, -1):
        box('bench_leg', (0.05, 0.36, 0.42), V(0.4 + sx * 0.6, 1.0, 0.21), M('metal'), bevel=0.0)
    box('wall_w', (10, 0.1, 3.4), V(0, 5.2, 1.7), M('concrete'), bevel=0.0)
    for i, x in enumerate((-2.0, 1.0)):
        box(f'tube{i}', (1.2, 0.06, 0.04), V(x, 1.2, 3.0), M('tube'), bevel=0.0)
    L = {}
    L['t1'] = area_light('work_t1', V(-1.0, 1.0, 2.95), 1.3, 120, srgb(225, 245, 235), target=V(-1.0, 1.0, 0), size_y=0.2)
    L['t2'] = area_light('work_t2', V(1.2, 1.4, 2.95), 1.3, 120, srgb(225, 245, 235), target=V(1.2, 1.4, 0), size_y=0.2)
    L['vend'] = area_light('work_vend', V(-1.6, 0.4, 1.1), 0.7, 25, srgb(210, 230, 255), target=V(0, -0.5, 1.2))
    return dict(lights=L, world=world_color('w_work', srgb(6, 8, 12), 0.2))

# ── マンションの外廊下（うちの玄関の前／さくらのアパート）：ドア・植木鉢・手すり・夜の街 ─────────
def build_corridor(o, door_no='305', pot=True, cam=True, wall=(206, 200, 188), door_col=(120, 96, 78), night=True):
    V = lambda x, y, z: o + Vector((x, y, z))
    wm = clay('cw_' + door_no, srgb(*wall), rough=0.9, bump=0.35, prints=0.2, scale=0.6)
    dm = clay('cd_' + door_no, srgb(*door_col), rough=0.55, bump=0.15)
    box('c_floor', (8, 1.6, 0.1), V(0, 0, -0.05), M('concrete'), bevel=0.0)
    box('c_wall', (8, 0.2, 2.6), V(0, 0.9, 1.3), wm, bevel=0.0)
    box('c_ceil', (8, 1.8, 0.1), V(0, 0, 2.55), wm, bevel=0.0)
    box('c_parapet', (8, 0.12, 1.05), V(0, -0.8, 0.52), wm, bevel=0.01)
    cylinder('c_rail', 0.025, 8, V(0, -0.8, 1.1), M('metal'), rot=(0, math.radians(90), 0), seg=12)
    for i, x in enumerate((-2.6, 0.0, 2.6)):
        box(f'c_door{i}', (0.9, 0.06, 2.0), V(x, 0.79, 1.0), dm, bevel=0.01)
        cylinder(f'c_lever{i}', 0.012, 0.13, V(x + 0.32, 0.74, 1.0), M('metal'), rot=(0, math.radians(90), 0), seg=10)
        box(f'c_plate{i}', (0.16, 0.01, 0.07), V(x - 0.62, 0.79, 1.5), M('white'), bevel=0.003)
        box(f'c_bell{i}', (0.07, 0.03, 0.11), V(x - 0.62, 0.79, 1.3), M('white'), bevel=0.01)
        box(f'c_meter{i}', (0.5, 0.06, 0.7), V(x + 0.95, 0.79, 1.2), M('white'), bevel=0.01)
        box(f'c_lamp{i}', (0.32, 0.12, 0.06), V(x, 0.3, 2.47), M('tube'), bevel=0.01)
    door = empty_at('c_hinge', V(0.45, 0.76, 0))
    leaf = box('c_mydoor', (0.9, 0.05, 2.0), V(0.0, 0.76, 1.0), dm, bevel=0.01)
    lev = cylinder('c_mylever', 0.012, 0.13, V(-0.32, 0.71, 1.0), M('metal'), rot=(0, math.radians(90), 0), seg=10)
    for x in (leaf, lev):
        x.parent = door; x.matrix_parent_inverse = door.matrix_world.inverted()
    box('c_dark', (0.9, 0.05, 2.0), V(0.0, 0.84, 1.0), M('black'), bevel=0.0)
    if pot:
        cylinder('c_pot', 0.15, 0.26, V(-0.75, 0.6, 0.13), clay('h_terracotta', srgb(180, 96, 60), rough=0.7), seg=24, bevel=0.01)
        for i in range(5):
            a = i / 5 * 2 * math.pi
            sphere(f'c_leaf{i}', 0.09, V(-0.75 + math.cos(a) * 0.06, 0.6 + math.sin(a) * 0.06, 0.38 + (i % 2) * 0.08), M('green'), scale=(1, 0.6, 1.5), seg=14, rings=7)
    camh = None
    if cam:
        camh = mimamori_cam('c_cam', V(0.75, 0.74, 2.1), math.radians(200), tilt=30)
    rnd = random.Random(3)
    win = emissive('c_win', srgb(255, 214, 150), 3.0)
    for k in range(14):
        x = -7 + k * 1.1
        h = 3 + rnd.random() * 6
        box(f'c_bld{k}', (0.9, 0.9, h), V(x, -8 - rnd.random() * 4, h / 2 - 6), M('concrete'), bevel=0.0)
        for j in range(int(h / 0.8)):
            if rnd.random() < 0.45:
                box(f'c_w{k}_{j}', (0.25, 0.02, 0.18), V(x + rnd.uniform(-0.25, 0.25), -7.5, -6 + 0.5 + j * 0.8), win, bevel=0.0)
    L = {}
    L['lamp'] = area_light('c_lamp', V(0, 0.3, 2.42), 0.4, 60, srgb(230, 240, 235), target=V(0, 0.3, 0))
    L['lamp2'] = area_light('c_lamp2', V(-2.6, 0.3, 2.42), 0.4, 40, srgb(230, 240, 235), target=V(-2.6, 0.3, 0))
    L['sky'] = area_light('c_sky', V(0, -4, 3), 4, 30 if night else 400, srgb(120, 140, 200) if night else srgb(255, 200, 150), target=V(0, 0.5, 1))
    return dict(lights=L, door=door, cam=camh, world=world_color('w_c' + door_no, srgb(12, 16, 30) if night else srgb(240, 170, 120), 0.5 if night else 1.0))

def build_genkan(o):
    return build_corridor(o, '305')

def build_apart(o):
    info = build_corridor(o, '102', pot=False, cam=False, wall=(176, 166, 150), door_col=(96, 110, 120), night=False)
    info['lights']['sky'].data.energy = 120
    info['world'].node_tree.nodes['Background'].inputs['Strength'].default_value = 0.45
    return info

# ── 寝室（3人で寝る）：大きなベッドと布団 ─────────
def build_bedroom(o):
    W, D, H = 3.4, 3.2, 2.4
    room(o, W, D, H, M('wall'), door=('S', 1.0, 0.8))
    V = lambda x, y, z: o + Vector((x, y, z))
    box('bbed', (1.9, 2.1, 0.32), V(-0.3, 0.45, 0.16), M('wood'), bevel=0.02)
    box('bmat', (1.86, 2.04, 0.18), V(-0.3, 0.45, 0.41), M('sheet'), bevel=0.06)
    box('bhead', (1.9, 0.08, 0.9), V(-0.3, 1.52, 0.45), M('wood'), bevel=0.02)
    for x in (-0.9, -0.3, 0.3):
        box('bpillow', (0.5, 0.3, 0.1), V(x, 1.3, 0.55), M('sheet'), bevel=0.04)
    blob('bblanket', [('CUBE', tuple(V(-0.3, 0.25, 0.53)), 0.08, (1.15, 0.85, 0.05), (0, 0, 0)),
                      ('ELLIPSOID', tuple(V(-0.6, 0.35, 0.56)), 0.12, (1.6, 2.6, 0.5), (0, 0, 0)),
                      ('ELLIPSOID', tuple(V(0.1, 0.35, 0.56)), 0.12, (1.6, 2.6, 0.5), (0, 0, 0))], M('blanket'), res=0.02)
    box('bside', (0.4, 0.4, 0.5), V(1.0, 1.25, 0.25), M('wood'), bevel=0.01)
    lamp = sphere('blamp', 0.08, V(1.0, 1.25, 0.6), M('star'), seg=20, rings=10)
    L = {}
    L['lamp'] = point_light('b_lamp', V(1.0, 1.2, 0.65), 5, srgb(255, 170, 100), radius=0.08)
    L['moon'] = area_light('b_moon', V(1.8, 0.0, 1.8), 1.0, 45, srgb(140, 160, 230), target=V(-0.3, 0.6, 0.5))
    L['fill'] = area_light('b_fill', V(0, -1.3, 2.3), 1.2, 10, srgb(150, 160, 210), target=V(-0.3, 0.6, 0.4))
    return dict(lights=L, world=world_color('w_bed', srgb(10, 12, 22), 0.25))

# ── 家の玄関（内側）：少しだけ開いたドア・靴・上がりかまち ─────────
def build_entry(o):
    W, D, H = 1.4, 2.4, 2.4
    room(o, W, D, H, M('wall'), door=('S', 0.0, 0.9))
    V = lambda x, y, z: o + Vector((x, y, z))
    box('e_tile', (W, 0.9, 0.02), V(0, -D / 2 + 0.45, 0.01), M('concrete'), bevel=0.0)
    box('e_step', (W, 0.12, 0.15), V(0, -D / 2 + 0.96, 0.075), M('wood'), bevel=0.01)
    hinge = empty_at('e_hinge', V(-0.45, -D / 2 - 0.05, 0))
    leaf = box('e_door', (0.9, 0.06, 2.0), V(0, -D / 2 - 0.05, 1.0), clay('e_doorm', srgb(120, 96, 78), rough=0.55), bevel=0.01)
    box('e_chain', (0.02, 0.1, 0.02), V(0.38, -D / 2 - 0.01, 1.4), M('metal'), bevel=0.0)
    leaf.parent = hinge; leaf.matrix_parent_inverse = hinge.matrix_world.inverted()
    hinge.rotation_euler = (0, 0, math.radians(-14))
    for i, (x, c) in enumerate(((-0.35, 'pink'), (-0.2, 'pink'), (0.15, 'black'), (0.32, 'black'))):
        box(f'e_shoe{i}', (0.09, 0.22 if c == 'black' else 0.14, 0.07), V(x, -D / 2 + 0.4, 0.05), M(c), bevel=0.02)
    box('e_cab', (0.35, 0.9, 1.0), V(W / 2 - 0.18, -0.2, 0.5), M('white'), bevel=0.01)
    L = {}
    L['out'] = area_light('e_out', V(0.3, -D / 2 - 0.7, 1.4), 0.4, 60, srgb(160, 190, 255), target=V(0, 0, 0.5))
    L['in'] = point_light('e_in', V(0, 0.8, 2.2), 6, srgb(255, 200, 150), radius=0.1)
    return dict(lights=L, door=hinge, world=world_color('w_entry', srgb(8, 10, 18), 0.2))

# ── 団地の公園（夜）：街灯・ベンチ・すべり台・木 ─────────
def build_park(o):
    V = lambda x, y, z: o + Vector((x, y, z))
    ground = clay('p_ground', srgb(120, 104, 84), rough=0.95, bump=0.6, prints=0.2, scale=1.5)
    box('p_ground', (20, 20, 0.1), V(0, 3, -0.05), ground, bevel=0.0)
    cylinder('p_pole', 0.05, 3.4, V(0.9, 0.6, 1.7), M('metal'), seg=12)
    box('p_head', (0.4, 0.2, 0.08), V(0.75, 0.6, 3.4), M('metal'), bevel=0.01)
    box('p_bulb', (0.3, 0.14, 0.02), V(0.75, 0.6, 3.355), M('tube'), bevel=0.0)
    box('p_bench', (1.5, 0.45, 0.06), V(-0.6, 1.3, 0.44), M('wood'), bevel=0.01)
    box('p_bback', (1.5, 0.05, 0.35), V(-0.6, 1.52, 0.68), M('wood'), bevel=0.01)
    for sx in (1, -1):
        box('p_bleg', (0.06, 0.4, 0.42), V(-0.6 + sx * 0.65, 1.3, 0.21), M('metal'), bevel=0.0)
    box('p_slide', (0.5, 2.2, 0.06), V(2.6, 3.2, 0.7), M('yellow'), bevel=0.02, rot=(math.radians(-22), 0, 0))
    box('p_tower', (0.9, 0.9, 1.4), V(2.6, 4.6, 0.7), M('red'), bevel=0.03)
    rnd = random.Random(5)
    for i in range(9):
        x, y = rnd.uniform(-5, 5), rnd.uniform(3.5, 9)
        cylinder(f'p_trunk{i}', 0.1, 1.6, V(x, y, 0.8), M('dark'), seg=10)
        sphere(f'p_crown{i}', 0.9 + rnd.random() * 0.4, V(x, y, 2.2), clay(f'p_leafm{i % 3}', srgb(40 + i % 3 * 10, 70, 50), rough=0.9, bump=0.7, scale=3), scale=(1, 1, 0.85), seg=16, rings=10)
    for k in range(10):
        h = 6 + rnd.random() * 8
        box(f'p_dan{k}', (3, 1.5, h), V(-12 + k * 2.8, 14, h / 2), M('concrete'), bevel=0.0)
    L = {}
    L['street'] = area_light('p_street', V(0.75, 0.6, 3.3), 0.4, 600, srgb(230, 236, 220), target=V(0.75, 0.6, 0))
    L['sky'] = area_light('p_sky', V(0, -5, 6), 6, 40, srgb(110, 130, 200), target=V(0, 2, 0))
    L['police'] = point_light('p_police', V(-3.0, -4.0, 1.4), 0, srgb(255, 40, 40), radius=0.2)
    L['police2'] = point_light('p_police2', V(-2.6, -4.0, 1.4), 0, srgb(60, 90, 255), radius=0.2)
    return dict(lights=L, world=world_color('w_park', srgb(8, 12, 26), 0.35))

def build_all(which=('living', 'dining', 'kid', 'hall', 'work')):
    fns = dict(living=build_living, dining=build_dining, kid=build_kid, hall=build_hall, work=build_work,
               genkan=build_genkan, apart=build_apart, bedroom=build_bedroom, park=build_park, entry=build_entry)
    for n in which:
        _collect(n, fns[n])
    return SETS

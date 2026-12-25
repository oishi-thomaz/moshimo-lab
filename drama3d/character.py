# 人形劇・クレイ風の人物（ミオ）
import bpy, bmesh, math
from mathutils import Vector, Euler, Matrix
from lib import *

K = 0.574  # メタボール：半径 r の球の表面は 0.574r

def srgb(r, g, b):
    f = lambda c: (c / 255) / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b))

def ell(c, R, rot=(0, 0, 0)):
    r = 0.3
    return ('ELLIPSOID', c, r, tuple(2 * x / (1.128 * r) for x in R), rot)

def cap(a, b, R):
    return capsule_between(a, b, R / K)

def ball(c, R):
    return ('BALL', c, R / K, (1, 1, 1), (0, 0, 0))

def parent(child, par):
    child.parent = par
    child.matrix_parent_inverse = par.matrix_world.inverted()

def empty(name, loc):
    o = link(bpy.data.objects.new(name, None))
    o.location = loc
    return o

def half_dome(name, r, mat, scale):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=r)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-6], context='VERTS')
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.scale = scale
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.003
    smooth(o); setmat(o, mat)
    return o

def hair_shell(name, center, radii, mat, bangs_z, side_x, cut_z):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1.0)
    kill = []
    for v in bm.verts:
        x, y, z = v.co.x * radii[0], v.co.y * radii[1], v.co.z * radii[2]
        if z < 0:  # 赤道より下は横に広げてまっすぐ下ろす
            k = 1.0 / max(0.35, math.sqrt(max(0.0, 1 - (z / radii[2]) ** 2)))
            k = min(k, 1.0 + (-z / radii[2]) * 0.5)
            x *= k; y *= k
        face = (y < -0.04 and z < bangs_z and abs(x) < side_x)
        if z < cut_z or face:
            kill.append(v)
        v.co = Vector((x, y, z))
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    # 毛先を少し内に巻く
    for v in bm.verts:
        if v.co.z < cut_z + 0.03:
            v.co.x *= 0.96; v.co.y *= 0.96
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = center
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.016; md.offset = -1
    md.solidify_mode = 'NON_MANIFOLD'; md.nonmanifold_boundary_mode = 'ROUND'
    md.use_even_offset = True; md.use_quality_normals = True
    md2 = o.modifiers.new('sub', 'SUBSURF'); md2.levels = 2; md2.render_levels = 2
    smooth(o); setmat(o, mat)
    return o

def hair_mat(name, color):
    """髪：粘土を縦に筋彫りした質感"""
    m = clay(name, color, rough=0.5, bump=0.0)
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave')
    w.wave_type = 'BANDS'; w.bands_direction = 'X'
    w.inputs['Scale'].default_value = 22.0
    w.inputs['Distortion'].default_value = 2.5
    w.inputs['Detail'].default_value = 3.0
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    b = nt.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = 0.25
    b.inputs['Distance'].default_value = 0.006
    nt.links.new(w.outputs['Fac'], b.inputs['Height'])
    nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    return m

def head_mesh(name, center, radii, mat):
    """たまご形の頭：下半分をすぼめてあごを作る（継ぎ目なし）"""
    a, b, c = radii
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=72, v_segments=48, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        if z < 0:
            t = -z
            k = 1 - 0.30 * t ** 1.6
            x *= k
            y = y * (1 - 0.18 * t ** 1.6) - 0.10 * t ** 2 * (1 if y < 0 else 0.3)
            z = z * (1 + 0.06 * t)
        v.co = Vector((x * a, y * b, z * c))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = center
    smooth(o); setmat(o, mat)
    return o

class Mio:
    """相沢ミオ（27）。几帳面な在宅デザイナー。ボブの黒髪、ベージュのカーディガン、紺のパンツ。"""
    def __init__(self, loc=(0, 0, 0), rot_z=0.0):
        skin = clay('mio_skin', srgb(226, 172, 140), rough=0.55, sss=0.15, bump=0.25)
        cheek = clay('mio_cheek', srgb(228, 150, 135), rough=0.55, sss=0.15, bump=0.2)
        knit = clay('mio_knit', srgb(176, 156, 130), rough=0.85, bump=0.6, prints=0.6, scale=2.2, sheen=0.25)
        pants = clay('mio_pants', srgb(38, 42, 60), rough=0.7, bump=0.3)
        shoe = clay('mio_shoe', srgb(205, 192, 172), rough=0.65)
        hair = hair_mat('mio_hair', srgb(40, 27, 22))
        brow = clay('mio_brow', srgb(45, 30, 24), rough=0.6)
        white = clay('mio_eyewhite', srgb(236, 232, 224), rough=0.25, bump=0.05)
        iris = glossy('mio_iris', srgb(70, 40, 26), rough=0.08)
        pupil = glossy('mio_pupil', (0.005, 0.005, 0.005), rough=0.05)
        lip = clay('mio_mouth', srgb(150, 62, 58), rough=0.45)
        self.mats = dict(skin=skin)

        self.root = empty('mio_root', (0, 0, 0))
        parts = []
        # 体（カーディガン）
        parts.append(blob('mio_body', [
            ell((0, 0, 0.93), (0.145, 0.095, 0.17)),
            ell((0, 0.005, 0.76), (0.15, 0.105, 0.09)),
            cap((-0.13, 0, 1.055), (0.13, 0, 1.055), 0.065),
            cap((0.165, 0, 1.04), (0.205, -0.02, 0.80), 0.047),
            cap((0.205, -0.02, 0.80), (0.20, -0.075, 0.62), 0.042),
            cap((-0.165, 0, 1.04), (-0.205, -0.02, 0.80), 0.047),
            cap((-0.205, -0.02, 0.80), (-0.20, -0.075, 0.62), 0.042),
        ], knit, res=0.008))
        # 首と手（肌）
        parts.append(blob('mio_skinparts', [
            cap((0, 0.005, 1.06), (0, 0.0, 1.16), 0.047),
            ball((0.198, -0.085, 0.575), 0.036),
            ell((0.196, -0.095, 0.535), (0.03, 0.022, 0.045)),
            ball((-0.198, -0.085, 0.575), 0.036),
            ell((-0.196, -0.095, 0.535), (0.03, 0.022, 0.045)),
        ], skin, res=0.006))
        # 脚
        parts.append(blob('mio_legs', [
            ell((0, 0.01, 0.70), (0.135, 0.095, 0.07)),
            cap((0.07, 0, 0.70), (0.075, -0.01, 0.42), 0.064),
            cap((0.075, -0.01, 0.42), (0.075, 0.0, 0.10), 0.05),
            cap((-0.07, 0, 0.70), (-0.075, -0.01, 0.42), 0.064),
            cap((-0.075, -0.01, 0.42), (-0.075, 0.0, 0.10), 0.05),
        ], pants, res=0.008))
        parts.append(blob('mio_shoes', [
            ell((0.078, -0.04, 0.042), (0.052, 0.105, 0.042)),
            ell((-0.078, -0.04, 0.042), (0.052, 0.105, 0.042)),
        ], shoe, res=0.006))
        for p in parts:
            parent(p, self.root)

        # 頭（首の付け根を中心に回す）。人形らしく大きめ（F倍）
        F = 1.2
        self.head = empty('mio_head', (0, 0, 1.15))
        parent(self.head, self.root)
        HC = Vector((0, 0, 1.15 + 0.17 * F))
        V = lambda x, y, z: HC + Vector((x, y, z)) * F
        S = lambda x, y, z: (x * F, y * F, z * F)
        hp = []
        hp.append(head_mesh('mio_headball', HC, S(0.15, 0.14, 0.165), skin))
        hp.append(sphere('mio_nose', 1.0, V(0, -0.137, -0.028), skin, scale=S(0.015, 0.014, 0.018)))
        for sx in (1, -1):
            hp.append(sphere(f'mio_cheek{sx}', 1.0, V(0.083 * sx, -0.113, -0.052), cheek, scale=S(0.021, 0.006, 0.013)))
        hp.append(hair_shell('mio_hair', V(0, 0.008, 0.012), S(0.165, 0.158, 0.18), hair,
                             bangs_z=0.068 * F, side_x=0.108 * F, cut_z=-0.13 * F))
        # 目（人形の目：白目＋黒目、まぶたで瞬き）
        self.irises, self.lids = [], []
        for sx in (1, -1):
            ec = V(0.052 * sx, -0.117, -0.002)
            hp.append(sphere(f'mio_eye{sx}', 0.024 * F, ec, white, scale=(1, 0.72, 1.15)))
            ir = sphere(f'mio_iris{sx}', 0.0128 * F, ec + Vector((0, -0.0135, -0.002)) * F, iris, scale=(1, 0.42, 1.1))
            pu = sphere(f'mio_pupil{sx}', 0.0062 * F, ec + Vector((0, -0.0185, -0.002)) * F, pupil, scale=(1, 0.42, 1.1))
            parent(pu, ir)
            hp.append(ir); self.irises.append(ir)
            lid = half_dome(f'mio_lid{sx}', 0.0262 * F, skin, (1, 0.76, 1.17))
            lid.location = ec
            hp.append(lid); self.lids.append(lid)
            # 眉（困り眉：内側が上がる）
            hp.append(blob(f'mio_brow{sx}', [cap((0.03 * sx * F, -0.124 * F, 0.058 * F), (0.077 * sx * F, -0.113 * F, 0.047 * F), 0.0075 * F)],
                           brow, res=0.002, subsurf=1))
            hp[-1].location = HC
        # 口
        self.mouth = sphere('mio_mouth', 1.0, V(0, -0.129, -0.088), lip, scale=(1, 1, 1))
        self.mouth_base = (0.02 * F, 0.008 * F, 0.0045 * F)
        hp.append(self.mouth)
        for p in hp:
            parent(p, self.head)

        self.set_eyes(open_=0.85)
        self.set_mouth(0.0)
        self.root.location = loc
        self.root.rotation_euler = (0, 0, rot_z)

    def set_eyes(self, open_=1.0, look=(0.0, 0.0)):
        """open_: 1=ぱっちり 0=閉じる。look: (左右, 上下) -1〜1"""
        a = math.radians(-42 + (1 - open_) * 132)
        for lid in self.lids:
            lid.rotation_euler = (a, 0, 0)
        for i, ir in enumerate(self.irises):
            base = ir.get('base')
            if base is None:
                ir['base'] = tuple(ir.location)
                base = ir['base']
            ir.location = Vector(base) + Vector((look[0] * 0.008, 0, look[1] * 0.007))

    def set_mouth(self, open_=0.0):
        x, y, z = self.mouth_base
        self.mouth.scale = (x * (1 - 0.25 * open_), y, z * (1 + 3.5 * open_))

    def look(self, pitch_deg=0, yaw_deg=0, roll_deg=0):
        self.head.rotation_euler = (math.radians(pitch_deg), math.radians(roll_deg), math.radians(yaw_deg))

    def key(self, frame):
        for o in [self.head, self.mouth, *self.lids, *self.irises]:
            o.keyframe_insert('rotation_euler', frame=frame)
            o.keyframe_insert('location', frame=frame)
            o.keyframe_insert('scale', frame=frame)

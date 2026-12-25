# 人形劇・クレイ風の人物（どの作品でも使う）。character.py のミオを元に、体つき・髪型・服・ポーズを選べるようにしたもの
#   p = Person('akari', kind='woman', hair='pony', colors=dict(top=..., bottom=...), pose='sit_phone')
#   p.place((x, y, z), rot_deg) / p.look(pitch, yaw, roll) / p.set_eyes(open, look) / p.set_mouth(open)
# ポーズ：stand・phone（両手でスマホ）・ear（右手でスマホを耳に）・sit（いすやソファ）・sit_phone・sit_ear・sit_hand（座って右手を口元）
#   sit_floor（床に座る）・sit_floor_phone・bed_sit（ベッドで上半身を起こす。脚は布団の中なので作らない）・bed_lie（寝ている。頭と肩だけ）
#   reach（右手を前にのばす）・sit_stroke（ベッドの横に座って右手を前にのばす）
import bpy, bmesh, math
from mathutils import Vector
from lib import *

K = 0.574  # メタボール：半径 r の球の表面は 0.574r

def srgb(r, g, b):
    f = lambda c: (c / 255) / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b))

def ell(c, R, rot=(0, 0, 0)):
    r = 0.3
    return ('ELLIPSOID', tuple(c), r, tuple(2 * x / (1.128 * r) for x in R), rot)

def cap(a, b, R):
    return capsule_between(tuple(a), tuple(b), R / K)

def ball(c, R):
    return ('BALL', tuple(c), R / K, (1, 1, 1), (0, 0, 0))

def parent(child, par):
    child.parent = par
    child.matrix_parent_inverse = par.matrix_world.inverted()

def empty(name, loc=(0, 0, 0)):
    o = link(bpy.data.objects.new(name, None))
    o.location = loc
    return o

def half_dome(name, r, mat, scale):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-6], context='VERTS')
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.scale = scale
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.003
    smooth(o); setmat(o, mat)
    return o

def hair_shell(name, center, radii, mat, bangs_z, side_x, cut_front, cut_back, straight=True, part=0.0):
    """髪の殻。straight=True は赤道より下をまっすぐ下ろす（ボブ・ロング）。cut_front／cut_back は顔側／後ろ側の毛先の高さ"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=56, v_segments=36, radius=1.0)
    kill = []
    for v in bm.verts:
        nx, ny, nz = v.co
        x, y, z = nx * radii[0], ny * radii[1], nz * radii[2]
        if z < 0 and straight:
            k = 1.0 / max(0.35, math.sqrt(max(0.0, 1 - (z / radii[2]) ** 2)))
            k = min(k, 1.0 + (-z / radii[2]) * 0.5)
            x *= k; y *= k
        t = max(0.0, min(1.0, (ny + 0.2) / 1.2))  # 0=顔側 1=後ろ
        cut = cut_front + (cut_back - cut_front) * t
        bz = bangs_z + part * nx  # 前髪の分け目（左右で前髪の高さを変える）
        face = (y < -0.04 and z < bz and abs(x) < side_x)
        if z < cut or face:
            kill.append(v)
        v.co = Vector((x, y, z))
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    for v in bm.verts:
        if v.co.z < min(cut_front, cut_back) + 0.03:
            v.co.x *= 0.96; v.co.y *= 0.96
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = center
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.016; md.offset = -1
    md.solidify_mode = 'NON_MANIFOLD'; md.nonmanifold_boundary_mode = 'ROUND'
    md.use_even_offset = True; md.use_quality_normals = True
    md2 = o.modifiers.new('sub', 'SUBSURF'); md2.levels = 1; md2.render_levels = 2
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

def head_mesh(name, center, radii, mat, jaw=0.30):
    """たまご形の頭：下半分をすぼめてあごを作る（継ぎ目なし）。jaw を小さくすると四角い顔"""
    a, b, c = radii
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=56, v_segments=36, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        if z < 0:
            t = -z
            k = 1 - jaw * t ** 1.6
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

# 体つき（大人の女性を1とした寸法）
KINDS = {
    'woman': dict(scale=1.0, F=1.2, sh=1.0, torso=1.0, head=(0.15, 0.14, 0.165), jaw=0.30, cheek=True, brow_w=0.0075),
    'man': dict(scale=1.07, F=1.15, sh=1.16, torso=1.12, head=(0.155, 0.145, 0.168), jaw=0.18, cheek=False, brow_w=0.0105),
    'child': dict(scale=0.62, F=1.75, sh=0.95, torso=1.05, head=(0.155, 0.145, 0.158), jaw=0.36, cheek=True, brow_w=0.007),
}

PHONE_POSES = {'phone', 'sit_phone', 'sit_floor_phone'}
EAR_POSES = {'ear', 'sit_ear'}

class Person:
    def __init__(self, name, kind='woman', hair='bob', colors=None, pose='stand', face=None):
        self.name, self.kind, self.pose = name, kind, pose
        P = KINDS[kind]
        self.P = P
        c = dict(skin=(226, 172, 140), top=(176, 156, 130), bottom=(38, 42, 60), shoe=(205, 192, 172),
                 hair=(40, 27, 22), cheek=(228, 150, 135), lip=(150, 62, 58), iris=(70, 40, 26), tie=(200, 60, 60))
        c.update(colors or {})
        n = name
        skin = clay(f'{n}_skin', srgb(*c['skin']), rough=0.55, sss=0.0, bump=0.25)
        cheek = clay(f'{n}_cheek', srgb(*c['cheek']), rough=0.55, bump=0.2)
        top = clay(f'{n}_top', srgb(*c['top']), rough=0.85, bump=0.6, prints=0.6, scale=2.2, sheen=0.25)
        bottom = clay(f'{n}_bottom', srgb(*c['bottom']), rough=0.7, bump=0.3)
        shoe = clay(f'{n}_shoe', srgb(*c['shoe']), rough=0.65)
        hairm = hair_mat(f'{n}_hair', srgb(*c['hair']))
        brow = clay(f'{n}_brow', tuple(x * 1.1 for x in srgb(*c['hair'])), rough=0.6)
        white = clay(f'{n}_eyewhite', srgb(236, 232, 224), rough=0.25, bump=0.05)
        iris = glossy(f'{n}_iris', srgb(*c['iris']), rough=0.08)
        pupil = glossy(f'{n}_pupil', (0.005, 0.005, 0.005), rough=0.05)
        lip = clay(f'{n}_mouth', srgb(*c['lip']), rough=0.45)
        tie = clay(f'{n}_tie', srgb(*c['tie']), rough=0.5)
        self.mats = dict(skin=skin, top=top)

        self.root = empty(f'{n}_root')
        sh, tw = P['sh'], P['torso']
        sit = pose.startswith('sit')
        floor = pose.startswith('sit_floor')
        bed = pose.startswith('bed')
        hip = 0.72
        dz = 0.0
        if sit and not floor: dz = 0.48 - hip
        if floor: dz = 0.14 - hip
        self.body = empty(f'{n}_body', (0, 0, hip + dz))   # 上半身（呼吸・前かがみ）。腰を中心に回す
        parent(self.body, self.root)
        D = lambda x, y, z: (x, y, z + dz)
        parts = []
        # 肩と腕（ポーズで変わる）
        SH = 0.165 * sh
        arms = {}
        down = lambda s: ((s * (SH + 0.04), -0.02, 0.80), (s * (SH + 0.035), -0.075, 0.62))
        arms[1] = down(1); arms[-1] = down(-1)
        hold = None
        if pose in PHONE_POSES:
            for s in (1, -1):
                arms[s] = ((s * (SH + 0.025), -0.07, 0.83), (s * 0.055, -0.21, 0.93))
            hold = 'phone'
        if pose in EAR_POSES:
            arms[1] = ((SH + 0.075, -0.09, 0.95), (0.135 * P['F'] / 1.2 + 0.03, -0.035, 1.27))
            hold = 'ear'
        if pose == 'reach':
            arms[1] = ((SH + 0.03, -0.14, 0.92), (SH - 0.02, -0.40, 0.98))
        if pose == 'sit_hand':
            arms[1] = ((SH + 0.03, -0.10, 0.84), (0.035, -0.17, 1.17))
        if pose == 'sit_stroke':
            arms[1] = ((SH + 0.02, -0.20, 0.90), (0.04, -0.50, 0.86))
        if bed:
            for s in (1, -1):
                arms[s] = ((s * (SH + 0.03), -0.10, 0.86), (s * (SH - 0.01), -0.24, 0.78))
        self.hand_r = Vector(D(*arms[1][1]))
        if pose != 'bed_lie':
            body = [
                ell(D(0, 0, 0.93), (0.145 * tw, 0.095 * tw, 0.17)),
                ell(D(0, 0.005, 0.76), (0.15 * tw, 0.105 * tw, 0.09)),
                cap(D(-0.13 * sh, 0, 1.055), D(0.13 * sh, 0, 1.055), 0.065 * tw),
            ]
            for s in (1, -1):
                e, h = arms[s]
                body.append(cap(D(s * SH, 0, 1.04), D(*e), 0.047 * tw))
                body.append(cap(D(*e), D(*h), 0.042 * tw))
            parts.append(blob(f'{n}_top', body, top, res=0.009))
            sk = [cap(D(0, 0.005, 1.06), D(0, 0.0, 1.16), 0.047 * tw)]
            for s in (1, -1):
                h = Vector(D(*arms[s][1])); e = Vector(D(*arms[s][0]))
                d = (h - e).normalized()
                sk.append(ball(h + d * 0.015, 0.036 * tw))
                sk.append(ball(h + d * 0.05, 0.03 * tw))
            parts.append(blob(f'{n}_skinparts', sk, skin, res=0.007))
        # 脚
        if not bed:
            if sit or floor:
                hz = 0.48 if not floor else 0.12
                legs = [ell((0, 0.01, hz + 0.02), (0.135 * tw, 0.095 * tw, 0.07))]
                for s in (1, -1):
                    kx = 0.075 * s
                    if floor:  # 床に座る：ひざを曲げて横に倒す（あぐら風）
                        legs += [cap((0.07 * s, 0, hz), (0.20 * s, -0.24, 0.07), 0.062),
                                 cap((0.20 * s, -0.24, 0.07), (-0.02 * s, -0.33, 0.06), 0.05)]
                    else:
                        legs += [cap((0.07 * s, 0, hz), (kx, -0.40, hz + 0.01), 0.064),
                                 cap((kx, -0.40, hz + 0.01), (kx, -0.43, 0.10), 0.05)]
                parts.append(blob(f'{n}_legs', legs, bottom, res=0.009))
                if floor:
                    parts.append(blob(f'{n}_shoes', [ell((-0.02 * s, -0.36, 0.05), (0.045, 0.08, 0.04)) for s in (1, -1)], shoe, res=0.007))
                else:
                    parts.append(blob(f'{n}_shoes', [ell((0.078 * s, -0.48, 0.042), (0.052, 0.105, 0.042)) for s in (1, -1)], shoe, res=0.007))
            else:
                legs = [ell((0, 0.01, 0.70), (0.135 * tw, 0.095 * tw, 0.07))]
                for s in (1, -1):
                    legs += [cap((0.07 * s, 0, 0.70), (0.075 * s, -0.01, 0.42), 0.064),
                             cap((0.075 * s, -0.01, 0.42), (0.075 * s, 0.0, 0.10), 0.05)]
                parts.append(blob(f'{n}_legs', legs, bottom, res=0.009))
                parts.append(blob(f'{n}_shoes', [ell((0.078 * s, -0.04, 0.042), (0.052, 0.105, 0.042)) for s in (1, -1)], shoe, res=0.007))
        for p in parts:
            parent(p, self.body if p.name.endswith(('_top', '_skinparts')) else self.root)

        # スマホ
        self.phone = None; self.glow = None
        if hold == 'phone':
            pc = Vector((0, -0.225, 0.965 + dz))
            nrm = Vector((0, math.sin(math.radians(35)), math.cos(math.radians(35))))
            ph = box(f'{n}_phone', (0.075, 0.010, 0.15), pc, clay(f'{n}_phonecase', srgb(30, 32, 38), rough=0.4, bump=0.05), bevel=0.004)
            ph.rotation_euler = (math.radians(55), 0, 0)
            scr = plane(f'{n}_screen', 0.066, 0.135, pc + nrm * 0.0056, emissive(f'{n}_scr', (0.75, 0.85, 1.0), 2.2), rot=(math.radians(-35), 0, 0))
            lt = point_light(f'{n}_phoneglow', pc + nrm * 0.12, 0.0, (0.75, 0.85, 1.0), radius=0.06)
            parent(ph, self.body); parent(scr, self.body); parent(lt, self.body)
            self.phone = ph; self.screen = scr; self.glow = lt
        if hold == 'ear':
            hx, hy, hz = self.hand_r
            ph = box(f'{n}_phone', (0.010, 0.075, 0.15), (hx + 0.012, hy - 0.03, hz + 0.05 + dz * 0), clay(f'{n}_phonecase', srgb(30, 32, 38), rough=0.4, bump=0.05), bevel=0.006)
            ph.rotation_euler = (math.radians(-20), 0, 0)
            parent(ph, self.body)
            self.phone = ph

        # 頭
        F = P['F']
        neck = 1.15 + dz
        self.head = empty(f'{n}_head', (0, 0, neck))
        parent(self.head, self.body)
        HC = Vector((0, 0, neck + 0.17 * F))
        self.HC = HC
        V = lambda x, y, z: HC + Vector((x, y, z)) * F
        S = lambda x, y, z: (x * F, y * F, z * F)
        hx, hy, hz = P['head']
        hp = []
        hp.append(head_mesh(f'{n}_headball', HC, S(hx, hy, hz), skin, jaw=P['jaw']))
        hp.append(sphere(f'{n}_nose', 1.0, V(0, -0.137, -0.028), skin, scale=S(0.015, 0.014, 0.018), seg=24, rings=12))
        for sx in (1, -1):  # 耳
            hp.append(sphere(f'{n}_ear{sx}', 1.0, V(0.148 * sx, 0.0, -0.02), skin, scale=S(0.018, 0.03, 0.04), seg=20, rings=10))
        if P['cheek']:
            for sx in (1, -1):
                hp.append(sphere(f'{n}_cheek{sx}', 1.0, V(0.083 * sx, -0.113, -0.052), cheek, scale=S(0.021, 0.006, 0.013), seg=24, rings=12))
        R = S(hx + 0.015, hy + 0.018, hz + 0.015)
        self._hair(n, hair, V, S, F, R, hairm, tie, hp)
        # 目
        self.irises, self.lids = [], []
        for sx in (1, -1):
            ec = V(0.052 * sx, -0.117, -0.002)
            hp.append(sphere(f'{n}_eye{sx}', 0.024 * F, ec, white, scale=(1, 0.72, 1.15), seg=32, rings=16))
            ir = sphere(f'{n}_iris{sx}', 0.0128 * F, ec + Vector((0, -0.0135, -0.002)) * F, iris, scale=(1, 0.42, 1.1), seg=24, rings=12)
            pu = sphere(f'{n}_pupil{sx}', 0.0062 * F, ec + Vector((0, -0.0185, -0.002)) * F, pupil, scale=(1, 0.42, 1.1), seg=16, rings=8)
            parent(pu, ir)
            hp.append(ir); self.irises.append(ir)
            lid = half_dome(f'{n}_lid{sx}', 0.0262 * F, skin, (1, 0.76, 1.17))
            lid.location = ec
            hp.append(lid); self.lids.append(lid)
            bw = P['brow_w']
            b = blob(f'{n}_brow{sx}', [cap((0.03 * sx * F, -0.124 * F, 0.058 * F), (0.077 * sx * F, -0.113 * F, 0.047 * F), bw * F)], brow, res=0.002, subsurf=1)
            b.location = HC
            hp.append(b)
        self.mouth = sphere(f'{n}_mouth', 1.0, V(0, -0.129, -0.088), lip, seg=24, rings=12)
        self.mouth_base = (0.02 * F, 0.008 * F, 0.0045 * F)
        hp.append(self.mouth)
        for p in hp:
            parent(p, self.head)
        self.objects = [o for o in bpy.data.objects if o.name.startswith(n + '_')]
        self.set_eyes(0.85)
        self.set_mouth(0.0)
        if bed:  # 寝ている／ベッドで起きている：腰から下は布団の中
            pass
        if pose == 'bed_lie':
            self.body.rotation_euler = (math.radians(-90), 0, 0)
        self.root.scale = (P['scale'],) * 3

    def _hair(self, n, style, V, S, F, R, m, tie, hp):
        if style == 'bob':
            hp.append(hair_shell(f'{n}_hair', V(0, 0.008, 0.012), R, m, 0.068 * F, 0.108 * F, -0.13 * F, -0.13 * F))
        elif style == 'short':  # 男性の短髪：額を出して、耳の上で切る
            hp.append(hair_shell(f'{n}_hair', V(0, 0.01, 0.022), (R[0] * 0.98, R[1] * 0.98, R[2] * 0.95), m, 0.10 * F, 0.13 * F, 0.02 * F, -0.08 * F, straight=False, part=0.012))
        elif style == 'pony':  # 低い位置の1つ結び：横流しの前髪、うなじで結ぶ
            hp.append(hair_shell(f'{n}_hair', V(0, 0.008, 0.012), R, m, 0.075 * F, 0.112 * F, -0.06 * F, -0.12 * F, straight=False, part=0.03))
            tail = blob(f'{n}_tail', [cap(V(0, 0.15, -0.10), V(0, 0.17, -0.20), 0.034 * F), cap(V(0, 0.17, -0.20), V(0.005, 0.16, -0.33), 0.03 * F)], m, res=0.004)
            hp.append(tail)
            hp.append(sphere(f'{n}_tie', 1.0, V(0, 0.152, -0.105), tie, scale=S(0.022, 0.018, 0.012), seg=20, rings=10))
        elif style == 'pigtails':  # 2つ結び：まっすぐな前髪、耳の上で結ぶ
            hp.append(hair_shell(f'{n}_hair', V(0, 0.008, 0.012), R, m, 0.062 * F, 0.12 * F, -0.07 * F, -0.10 * F, straight=False))
            for sx in (1, -1):
                hp.append(blob(f'{n}_tail{sx}', [cap(V(0.15 * sx, 0.03, 0.02), V(0.20 * sx, 0.05, -0.06), 0.034 * F), cap(V(0.20 * sx, 0.05, -0.06), V(0.205 * sx, 0.06, -0.14), 0.026 * F)], m, res=0.004))
                hp.append(sphere(f'{n}_tie{sx}', 1.0, V(0.152 * sx, 0.03, 0.02), tie, scale=S(0.016, 0.02, 0.02), seg=20, rings=10))
        elif style == 'long':  # 長い髪：背中まで下ろす
            hp.append(hair_shell(f'{n}_hair', V(0, 0.008, 0.012), R, m, 0.07 * F, 0.108 * F, -0.20 * F, -0.34 * F))

    def head_world(self):
        bpy.context.view_layer.update()
        hb = bpy.data.objects[self.name + '_headball']
        return hb.matrix_world @ (sum((Vector(c) for c in hb.bound_box), Vector()) / 8)

    def place(self, loc, rot_deg=0.0):
        self.root.location = loc
        self.root.rotation_euler = (0, 0, math.radians(rot_deg))
        return self

    def show(self, on=True):
        for o in self.objects + [self.root]:
            o.hide_render = not on
            o.hide_viewport = not on

    def set_eyes(self, open_=1.0, look=(0.0, 0.0)):
        """open_: 1=ぱっちり 0=閉じる。look: (左右, 上下) -1〜1"""
        a = math.radians(-42 + (1 - open_) * 132)
        for lid in self.lids:
            lid.rotation_euler = (a, 0, 0)
        for ir in self.irises:
            base = ir.get('base')
            if base is None:
                ir['base'] = tuple(ir.location)
                base = ir['base']
            ir.location = Vector(base) + Vector((look[0] * 0.008, 0, look[1] * 0.007))

    def set_mouth(self, open_=0.0):
        x, y, z = self.mouth_base
        o = max(0.0, min(1.0, open_))
        self.mouth.scale = (x * (1 - 0.25 * o), y, z * (1 + 3.5 * o))

    def look(self, pitch_deg=0, yaw_deg=0, roll_deg=0):
        self.head.rotation_euler = (math.radians(pitch_deg), math.radians(roll_deg), math.radians(yaw_deg))

    def lean(self, pitch_deg=0, yaw_deg=0):
        if self.pose == 'bed_lie':
            self.body.rotation_euler = (math.radians(-90 + pitch_deg), 0, math.radians(yaw_deg))
        else:
            self.body.rotation_euler = (math.radians(pitch_deg), 0, math.radians(yaw_deg))

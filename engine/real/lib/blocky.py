"""もしもラボの今の人物（three.js の makePerson）を、形はそのままブレンダーで作り直す。
角を少し丸めた箱、布・肌・髪の質感、影。座標は three.js と同じ（Y が上、Z が前）で組んで、root を X に 90° 回してブレンダーに合わせる（前が -Y）。"""
import bpy, math
from mathutils import Vector

R = math.radians


def hexcol(h):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((c / 12.92) if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb)


_M = {}


def M(kind, col):
    key = (kind, col)
    if key in _M:
        return _M[key]
    m = bpy.data.materials.new(kind + col); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexcol(col) + (1,)
    if kind == 'skin':
        b.inputs['Roughness'].default_value = 0.5
        b.inputs['Subsurface Weight'].default_value = 0.25; b.inputs['Subsurface Scale'].default_value = 0.01
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.4, 0.25)
    elif kind == 'cloth':
        b.inputs['Roughness'].default_value = 0.85
        b.inputs['Sheen Weight'].default_value = 0.3
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 260; n.inputs['Detail'].default_value = 6
        bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.15; bm.inputs['Distance'].default_value = 0.002
        nt.links.new(n.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    elif kind == 'hair':
        b.inputs['Roughness'].default_value = 0.45
        b.inputs['Coat Weight'].default_value = 0.2
        w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 40; w.wave_type = 'BANDS'; w.bands_direction = 'Y'
        w.inputs['Distortion'].default_value = 4
        bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.12; bm.inputs['Distance'].default_value = 0.002
        nt.links.new(w.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    elif kind == 'shoe':
        b.inputs['Roughness'].default_value = 0.3; b.inputs['Coat Weight'].default_value = 0.6
    elif kind == 'eye':
        b.inputs['Roughness'].default_value = 0.15; b.inputs['Coat Weight'].default_value = 1.0
    elif kind == 'gold':
        b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.25
    else:
        b.inputs['Roughness'].default_value = 0.5
    _M[key] = m
    return m


def clear_cache():
    _M.clear()


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def empty(name, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); link(e)
    e.parent = parent; e.location = loc
    return e


def box(w, h, d, m, parent, loc, bev=0.018):
    me = bpy.data.meshes.new('b')
    x, y, z = w / 2, h / 2, d / 2
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new('b', me); link(o)
    o.data.materials.append(m)
    if bev:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = min(bev, w / 3, h / 3, d / 3); b.segments = 3; b.limit_method = 'NONE'
    for p in me.polygons:
        p.use_smooth = True
    try:
        o.data.shade_smooth()
    except Exception:
        pass
    o.parent = parent; o.location = loc
    return o


class Person:
    """opt: skin, shirt, pants, hair, long, skirt, bald, tie, scale, belly, mustache, sidehair(grey)"""
    def __init__(self, name, **opt):
        self.root = empty(name)
        self.root.rotation_euler = (R(90), 0, 0)
        g = empty(name + '_g', self.root)
        self.g = g
        skin = M('skin', opt.get('skin', '#f1c9a5')); shirt = M('cloth', opt.get('shirt', '#4f6a8f'))
        pants = M('cloth', opt.get('pants', '#2b3346')); hair = M('hair', opt.get('hair', '#1d1a19'))
        shoe = M('shoe', '#24262b'); black = M('eye', '#121212'); white = M('eye', '#ffffff')
        self.legs = []
        for s in (-1, 1):
            p = empty('leg', g, (s * 0.12, 0.86, 0))
            box(0.17, 0.78, 0.2, skin if opt.get('skirt') else pants, p, (0, -0.39, 0))
            box(0.19, 0.1, 0.3, shoe, p, (0, -0.81, 0.04), 0.025)
            self.legs.append(p)
        if opt.get('skirt'):
            box(0.52, 0.38, 0.34, pants, g, (0, 0.78, 0))
        box(0.5, 0.62, 0.28, shirt, g, (0, 1.17, 0), 0.03)
        if opt.get('belly'):
            box(0.48, 0.36, 0.18, shirt, g, (0, 1.02, 0.18), 0.05)
        if opt.get('apron'):
            box(0.52, 0.66, 0.05, M('cloth', opt['apron']), g, (0, 1.05, 0.16), 0.012)
        if opt.get('tie'):
            box(0.07, 0.4, 0.02, M('cloth', '#b23a3a'), g, (0, 1.24, 0.15), 0.006)
            box(0.2, 0.08, 0.02, white, g, (0, 1.45, 0.145), 0.006)
        self.arms = []
        for s in (-1, 1):
            p = empty('arm', g, (s * 0.32, 1.44, 0))
            box(0.14, 0.56, 0.17, shirt, p, (0, -0.28, 0))
            box(0.12, 0.12, 0.14, skin, p, (0, -0.62, 0), 0.03)
            self.arms.append(p)
        head = empty('head', g, (0, 1.5, 0)); self.head = head
        box(0.4, 0.42, 0.38, skin, head, (0, 0.24, 0), 0.035)
        self.eyes = []
        for s in (-1, 1):
            self.eyes.append(box(0.055, 0.08, 0.02, black, head, (s * 0.085, 0.27, 0.195), 0.008))
            self.eyes.append(box(0.022, 0.026, 0.01, white, head, (s * 0.085 + 0.012, 0.295, 0.206), 0.004))
        if opt.get('mustache'):
            box(0.17, 0.045, 0.02, M('hair', '#2a2220'), head, (0, 0.14, 0.196), 0.008)
        self.mouth = box(0.09, 0.02, 0.012, M('eye', '#5a2a2a'), head, (0, 0.12, 0.196), 0.005)
        self.mouth.hide_render = not opt.get('mouth', False)
        bald = opt.get('bald')
        top = box(0.43, 0.13, 0.41, hair, head, (0, 0.48, 0), 0.03)
        lng = opt.get('long')
        back = box(0.43, 0.62 if lng else 0.3, 0.1, hair, head, (0, 0.2 if lng else 0.33, -0.17), 0.025)
        if lng:
            for s in (-1, 1):
                box(0.06, 0.5, 0.34, hair, head, (s * 0.215, 0.22, -0.02), 0.02)
        else:
            for s in (-1, 1):
                box(0.04, 0.18, 0.3, hair, head, (s * 0.21, 0.38, -0.03), 0.015)
        fringe = box(0.43, 0.08, 0.06, hair, head, (0, 0.41, 0.18), 0.02)
        if bald:
            top.hide_render = True; fringe.hide_render = True
        self.root.scale = (opt.get('scale', 1),) * 3
        self.extra = {}

    # ---- 小物 ----
    def add_crown(self):
        g = empty('crown', self.head, (0, 0.58, 0))
        gm = M('gold', '#f2c230')
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.24, depth=0.14, end_fill_type='NOTHING')
        b = bpy.context.object; b.data.materials.append(gm); b.parent = g; b.location = (0, 0, 0); b.rotation_euler = (R(90), 0, 0)
        so = b.modifiers.new('s', 'SOLIDIFY'); so.thickness = 0.012
        b.rotation_euler = (0, 0, 0)
        # three.js の円柱は Y 軸。ブレンダーの円柱は Z 軸なので、ローカルで X に -90° 回す
        b.rotation_euler = (R(-90), 0, 0)
        for i in range(6):
            a = i / 6 * math.pi * 2
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.06, depth=0.14)
            c = bpy.context.object; c.data.materials.append(gm); c.parent = g
            c.location = (math.cos(a) * 0.22, 0.13, math.sin(a) * 0.22); c.rotation_euler = (R(-90), 0, 0)
        self.extra['crown'] = g
        return g

    def add_mark(self, path):
        me = bpy.data.meshes.new('mark'); s = 0.36
        me.from_pydata([(-s / 2, -s / 2, 0), (s / 2, -s / 2, 0), (s / 2, s / 2, 0), (-s / 2, s / 2, 0)], [], [(0, 1, 2, 3)])
        me.uv_layers.new()
        for i, uv in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            me.uv_layers[0].data[i].uv = uv
        o = bpy.data.objects.new('mark', me); link(o)
        m = bpy.data.materials.new('markm'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
        nt.links.new(t.outputs['Color'], b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        b.inputs['Roughness'].default_value = 0.6
        o.data.materials.append(m)
        o.parent = self.head; o.location = (0, 0.3, 0.198)
        self.extra['mark'] = o
        return o

    def add_sweat(self):
        g = empty('sweat', self.head)
        m = M('eye', '#7fd0ff')
        for x, y, z in [(0.24, 0.32, 0.12), (-0.24, 0.26, 0.1), (0.27, 0.12, 0.05)]:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=0.045)
            d = bpy.context.object; d.data.materials.append(m); d.parent = g; d.location = (x, y, z); d.scale = (1, 1.5, 1)
            for p in d.data.polygons:
                p.use_smooth = True
        self.extra['sweat'] = g
        return g

    def show(self, k, on):
        if k in self.extra:
            for o in [self.extra[k]] + list(self.extra[k].children_recursive):
                o.hide_render = not on

    def pose(self, arms=((0, 0, 0), (0, 0, 0)), legs=((0, 0, 0), (0, 0, 0)), head=(0, 0, 0), yaw=0, mouth=None):
        """three.js の回転（ラジアン）のまま渡す。arms[0] が画面の左側（キャラの右手）"""
        for p, r in zip(self.arms, arms):
            p.rotation_euler = r
        for p, r in zip(self.legs, legs):
            p.rotation_euler = r
        self.head.rotation_euler = head
        self.g.rotation_euler = (0, yaw, 0)
        if mouth is not None:
            self.mouth.hide_render = not mouth
        bpy.context.view_layer.update()

    # ---- 2026/12/14 に足した小物（0821〜）。今までの形は変えていない ----
    def eyes_closed(self, on):
        """目をつぶる（黒目を細い線に、白い点を消す）"""
        for i, o in enumerate(self.eyes):
            if i % 2 == 0:
                o.scale = (1.15, 0.25 if on else 1, 1)
            else:
                o.hide_render = bool(on)

    def add_item(self, key, parts, arm=None, head=False, body=False):
        """手に持つ物・頭にかぶる物。parts＝[(w, h, d, '#色', (x, y, z)), ...]（three.js の向き：Y が上・Z が前）。
        arm＝0（画面の左側の手）/ 1 のとき手先が原点、head のとき頭の付け根、body のとき体の原点"""
        par = self.arms[arm] if arm is not None else (self.head if head else self.g)
        g = empty(key, par, (0, -0.66, 0.0) if arm is not None else (0, 0, 0))
        for w, h, d, col, loc in parts:
            kind = col.split(':')[0] if ':' in col else 'plain'
            c = col.split(':')[-1]
            box(w, h, d, M(kind, c), g, loc, min(0.012, w / 4, h / 4, d / 4))
        self.extra[key] = g
        return g

    def add_helmet(self, col='#f2f2f0'):
        """工事のヘルメット（つば付き）"""
        g = empty('helmet', self.head, (0, 0.47, 0))
        m = M('shoe', col)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.25)
        b = bpy.context.object; b.data.materials.append(m); b.parent = g; b.location = (0, 0, 0); b.scale = (1.0, 0.75, 1.0)
        for p in b.data.polygons:
            p.use_smooth = True
        box(0.5, 0.025, 0.52, m, g, (0, -0.04, 0.03), 0.01)
        box(0.36, 0.02, 0.14, m, g, (0, -0.045, 0.3), 0.008)
        self.extra['helmet'] = g
        return g

    def add_tattoo(self, path, arm=0, size=0.12):
        """腕の外側にタトゥー（透過PNG を貼る）"""
        me = bpy.data.meshes.new('tat'); s = size
        me.from_pydata([(-s / 2, -s / 2, 0), (s / 2, -s / 2, 0), (s / 2, s / 2, 0), (-s / 2, s / 2, 0)], [], [(0, 1, 2, 3)])
        me.uv_layers.new()
        for i, uv in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            me.uv_layers[0].data[i].uv = uv
        o = bpy.data.objects.new('tattoo', me); link(o)
        m = bpy.data.materials.new('tatm'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
        nt.links.new(t.outputs['Color'], b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        b.inputs['Roughness'].default_value = 0.5
        o.data.materials.append(m)
        o.parent = self.arms[arm]; o.location = (0, -0.3, 0.088)
        self.extra['tattoo'] = o
        return o

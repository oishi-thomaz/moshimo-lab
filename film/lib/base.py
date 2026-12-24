"""実写寄りの作りの土台（Blender Cycles）。単位は m・Z が上"""
import bpy, math, os, random
from mathutils import Vector, Matrix, Euler
A = os.environ.get('FILM_ASSETS', '/home/claude/work/assets') + '/'
R = math.radians
_m = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()


def link(o, col=None):
    (col or bpy.context.scene.collection).objects.link(o); return o


def img(path, data=False):
    i = bpy.data.images.load(path, check_existing=True)
    if data: i.colorspace_settings.name = 'Non-Color'
    return i


def pbr(name, tex, size=(1, 1), tint=None, rough=1.0, nor=1.0, rot=0, coat=0, sheen=0, sat=1.0, val=1.0, coords='UV', disp=0, sub=0):
    """Poly Haven の写真素材から作る材質。size＝1枚の大きさ(m)。coords='box' なら UV なしで3方向から貼る"""
    if name in _m: return _m[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size[0], 1 / size[1], 1 / size[0]); mp.inputs['Rotation'].default_value = (0, 0, rot)
    L.new(tc.outputs['UV' if coords == 'UV' else 'Object'], mp.inputs[0])

    def t(suf, data):
        p = f'{A}tex/{tex}_{suf}.jpg'
        if not os.path.exists(p): return None
        x = n.new('ShaderNodeTexImage'); x.image = img(p, data); L.new(mp.outputs[0], x.inputs[0])
        if coords == 'box': x.projection = 'BOX'; x.projection_blend = .2
        return x
    d = t('diff', False); col = d.outputs[0]
    if sat != 1 or val != 1:
        h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val; L.new(col, h.inputs['Color']); col = h.outputs[0]
    if tint:
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L.new(col, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); col = x.outputs[2]
    L.new(col, b.inputs['Base Color'])
    r = t('rough', True)
    if r:
        q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = rough; q.use_clamp = True; L.new(r.outputs[0], q.inputs[0]); L.new(q.outputs[0], b.inputs['Roughness'])
    k = t('nor', True)
    if k:
        q = n.new('ShaderNodeNormalMap'); q.inputs[0].default_value = nor; L.new(k.outputs[0], q.inputs[1]); L.new(q.outputs[0], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .25
    b.inputs['Sheen Weight'].default_value = sheen
    _m[name] = m; return m


def mat(name, col, rough=.5, metal=0, coat=0, sss=0, sssr=(1, .3, .1), trans=0, noise=0, nscale=40, bump=0, sheen=0, emit=0, alpha=1):
    if name in _m: return _m[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Alpha'].default_value = alpha
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = sssr; b.inputs['Subsurface Scale'].default_value = .01
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if noise or bump:
        tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = nscale; t.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], t.inputs['Vector'])
        if noise:
            r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - noise; r.inputs[4].default_value = 1 + noise * .5; L.new(t.outputs[0], r.inputs[0])
            x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[6].default_value = (*col, 1); L.new(r.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
        if bump:
            q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .001; L.new(t.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Normal'])
    _m[name] = m; return m


def imat(name, path, rough=.6, bump=0, emit=0, coat=0, trans=0):
    """画像を UV でそのまま貼る材質（お札・紙・カレンダー）"""
    if name in _m: return _m[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    x = n.new('ShaderNodeTexImage'); x.image = img(path); L.new(x.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit: L.new(x.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    if bump:
        tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 220; t.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], t.inputs[0])
        q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .0006; L.new(t.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Normal'])
    _m[name] = m; return m


def mesh(name, v, f, mt=None, uv=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    if uv:
        l = me.uv_layers.new()
        for i, p in enumerate(uv): l.data[i].uv = p
    o = bpy.data.objects.new(name, me); link(o)
    for q in (mt if isinstance(mt, (list, tuple)) else [mt] if mt else []): me.materials.append(q)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o


def box(name, c, s, mt, bev=.002, seg=2, rot=(0, 0, 0)):
    """箱。UV はメートル単位（写真素材の大きさがそのまま合う）。木目は長い辺の向きに流す"""
    x, y, z = [q / 2 for q in s]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(4, 5, 6, 7), (3, 2, 1, 0), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)]
    ax = [(0, 1), (0, 1), (0, 2), (0, 2), (1, 2), (1, 2)]; uv = []; off = random.random() * 3
    for q, (a, b) in zip(f, ax):
        for i in q:
            p, r = v[i][a], v[i][b]
            if s[a] < s[b]: p, r = r, p
            uv.append((r + off * .37, p + off))      # v 方向＝長い辺
    o = mesh(name, v, f, mt, uv); o.location = c; o.rotation_euler = rot
    if bev:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = seg; m.limit_method = 'ANGLE'
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    return o


def quad(name, c, w, h, mt, rot=(0, 0, 0), uvm=False):
    x, y = w / 2, h / 2
    o = mesh(name, [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)], [(0, 1, 2, 3)], mt, [(0, 0), (w, 0), (w, h), (0, h)] if uvm else [(0, 0), (1, 0), (1, 1), (0, 1)])
    o.location = c; o.rotation_euler = rot; return o


def lathe(name, prof, mt, c=(0, 0, 0), seg=64):
    v, f = [], []; n = len(prof)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in prof: v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(seg):
        for j in range(n - 1): f.append((i * n + j, ((i + 1) % seg) * n + j, ((i + 1) % seg) * n + j + 1, i * n + j + 1))
    o = mesh(name, v, f, mt, smooth=True); o.location = c
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return o


def model(k, c=(0, 0, 0), rot=0, scale=1, only=None):
    """Poly Haven の実物スキャン・模型を置く。親の空オブジェクトを返す"""
    f = f'{A}mod/{k}/{k}.blend'
    with bpy.data.libraries.load(f) as (a, b): b.objects = [o for o in a.objects if only is None or o in only]
    e = link(bpy.data.objects.new(k, None)); obs = []
    for o in b.objects:
        if o is None or o.type not in ('MESH', 'CURVE'): continue
        link(o); obs.append(o); o.animation_data_clear()
        if o.parent is None: o.parent = e
    e.location = c; e.rotation_euler = (0, 0, rot); e.scale = (scale,) * 3; e['obs'] = [o.name for o in obs]
    return e


def area(name, c, to, size, power, col=(1, 1, 1), sy=None, spread=180, vis=False):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = col; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    l.spread = R(spread); o = link(bpy.data.objects.new(name, l)); o.location = c
    o.rotation_euler = (Vector(to) - Vector(c)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = vis; return o


def camera(loc, to, lens=35, f=2.8, focus=None):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_start = .005
    o = link(bpy.data.objects.new('cam', c)); bpy.context.scene.camera = o
    aim(o, loc, to); c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = focus or (Vector(to) - Vector(loc)).length; return o


def aim(o, loc, to, roll=0):
    o.location = loc; q = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q @ Euler((0, 0, roll)).to_quaternion()).to_euler('XYZ')


def hdri(k, strength=1, rot=0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; n = w.node_tree.nodes; L = w.node_tree.links
    e = n.new('ShaderNodeTexEnvironment'); e.image = img(f'{A}hdr/{k}.hdr'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, rot); tc = n.new('ShaderNodeTexCoord')
    L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = strength; return w


def setup(samples=64, scale=1.0, exposure=0, fps=24, look='AgX - Medium High Contrast', noise=.02):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = noise; s.cycles.adaptive_min_samples = 16
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; s.cycles.denoising_prefilter = 'FAST'
    s.cycles.max_bounces = 7; s.cycles.diffuse_bounces = 4; s.cycles.glossy_bounces = 3; s.cycles.transmission_bounces = 6; s.cycles.transparent_max_bounces = 8
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4; s.cycles.blur_glossy = 1; s.cycles.use_light_tree = True
    s.render.resolution_x = 1080; s.render.resolution_y = 1920; s.render.resolution_percentage = round(100 * scale); s.render.fps = fps
    s.render.use_persistent_data = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = look; s.view_settings.exposure = exposure
    s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 96

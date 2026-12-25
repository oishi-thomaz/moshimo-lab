# いつわ劇場 3D（人形劇・クレイ風）の共通部品
import bpy, bmesh, math, random
from mathutils import Vector, Euler

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def link(obj, coll=None):
    (coll or bpy.context.scene.collection).objects.link(obj)
    return obj

def smooth(obj):
    me = obj.data
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return obj

def node(nt, kind, loc=(0, 0), **inputs):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in inputs.items():
        n.inputs[k].default_value = v
    return n

# ── 材質 ─────────────────────────────────────────────
def clay(name, color, rough=0.62, sss=0.0, bump=0.35, prints=0.25, scale=1.0, sheen=0.0):
    """粘土の質感：指でならした細かいムラ（noise）と指紋っぽい凹凸（voronoi）"""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputMaterial', (600, 0))
    p = node(nt, 'ShaderNodeBsdfPrincipled', (300, 0))
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (0.9, 0.45, 0.3)
        p.inputs['Subsurface Scale'].default_value = 0.01
    if sheen:
        p.inputs['Sheen Weight'].default_value = sheen
    nt.links.new(p.outputs[0], out.inputs[0])
    tc = node(nt, 'ShaderNodeTexCoord', (-900, 0))
    nz = node(nt, 'ShaderNodeTexNoise', (-650, 120))
    nz.inputs['Scale'].default_value = 9.0 * scale
    nz.inputs['Detail'].default_value = 6.0
    nz.inputs['Roughness'].default_value = 0.55
    vo = node(nt, 'ShaderNodeTexVoronoi', (-650, -160))
    vo.feature = 'DISTANCE_TO_EDGE'
    vo.inputs['Scale'].default_value = 140.0 * scale
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    mix = node(nt, 'ShaderNodeMath', (-400, 0))
    mix.operation = 'MULTIPLY_ADD'
    mix.inputs[1].default_value = prints * 0.15
    nt.links.new(vo.outputs['Distance'], mix.inputs[0])
    nt.links.new(nz.outputs['Fac'], mix.inputs[2])
    b = node(nt, 'ShaderNodeBump', (50, -200))
    b.inputs['Strength'].default_value = bump
    b.inputs['Distance'].default_value = 0.004
    nt.links.new(mix.outputs[0], b.inputs['Height'])
    nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    # 色にもごく薄いムラ
    hsv = node(nt, 'ShaderNodeHueSaturation', (50, 150))
    hsv.inputs['Color'].default_value = (*color, 1)
    mr = node(nt, 'ShaderNodeMapRange', (-200, 220))
    mr.inputs['To Min'].default_value = 0.94
    mr.inputs['To Max'].default_value = 1.06
    nt.links.new(nz.outputs['Fac'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], hsv.inputs['Value'])
    nt.links.new(hsv.outputs['Color'], p.inputs['Base Color'])
    return m

def glossy(name, color, rough=0.12):
    m = bpy.data.materials.new(name)
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = 0.6
    return m

def metal(name, color, rough=0.35):
    m = bpy.data.materials.new(name)
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = 1.0
    p.inputs['Roughness'].default_value = rough
    return m

def emissive(name, color, strength):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputMaterial', (300, 0))
    e = node(nt, 'ShaderNodeEmission', (0, 0))
    e.inputs['Color'].default_value = (*color, 1)
    e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], out.inputs[0])
    return m

def image_mat(name, path, rough=0.7, alpha=False):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = rough
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
    if alpha:
        nt.links.new(t.outputs['Alpha'], p.inputs['Alpha'])
    return m

def setmat(obj, m):
    obj.data.materials.clear()
    obj.data.materials.append(m)
    return obj

# ── 形 ───────────────────────────────────────────────
def box(name, size, loc, mat=None, bevel=0.01, seg=3, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]; v.co.y *= size[1]; v.co.z *= size[2]
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL')
        md.width = bevel; md.segments = seg
        md.limit_method = 'ANGLE'
    smooth(o)
    if mat: setmat(o, mat)
    return o

def sphere(name, r, loc, mat=None, scale=(1, 1, 1), seg=48, rings=24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.scale = scale
    smooth(o)
    if mat: setmat(o, mat)
    return o

def cylinder(name, r, depth, loc, mat=None, rot=(0, 0, 0), seg=32, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=depth)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.rotation_euler = rot
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    smooth(o)
    if mat: setmat(o, mat)
    return o

def plane(name, w, h, loc, mat=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts:
        v.co.x *= w; v.co.y *= h
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    # UV
    me.uv_layers.new(name='UV')
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            co = me.vertices[vi].co
            me.uv_layers[0].data[li].uv = (co.x / w + 0.5, co.y / h + 0.5)
    o = link(bpy.data.objects.new(name, me))
    o.location = loc; o.rotation_euler = rot
    if mat: setmat(o, mat)
    return o

def blob(name, elems, mat, res=0.012, thresh=0.6, subsurf=1):
    """メタボールで粘土の塊を作ってメッシュにする。elems: [(type, co, radius, size_xyz, rot_euler)]"""
    mb = bpy.data.metaballs.new(name + '_mb')
    mb.resolution = res
    mb.render_resolution = res
    mb.threshold = thresh
    for t, co, r, sz, rot in elems:
        e = mb.elements.new()
        e.type = t
        e.co = co
        e.radius = r
        if t in ('ELLIPSOID', 'CAPSULE', 'CUBE'):
            e.size_x, e.size_y, e.size_z = sz
        e.rotation = Euler(rot).to_quaternion()
    mo = link(bpy.data.objects.new(name + '_mbobj', mb))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(mo.evaluated_get(dg))
    bpy.data.objects.remove(mo)
    o = link(bpy.data.objects.new(name, me))
    smooth(o)
    if subsurf:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    setmat(o, mat)
    return o

def capsule_between(a, b, r):
    """2点を結ぶカプセル要素（メタボール）"""
    a, b = Vector(a), Vector(b)
    mid = (a + b) / 2
    d = b - a
    q = Vector((1, 0, 0)).rotation_difference(d.normalized())
    return ('CAPSULE', mid, r, (d.length / 2, 0, 0), q.to_euler())

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def area_light(name, loc, size, energy, color, target=None, shape='RECTANGLE', size_y=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = energy; ld.color = color; ld.shape = shape
    ld.size = size
    if size_y: ld.size_y = size_y
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    if target: look_at(o, target)
    return o

def point_light(name, loc, energy, color, radius=0.05):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.energy = energy; ld.color = color; ld.shadow_soft_size = radius
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    return o

def camera(name, loc, target, lens=35, fstop=2.8, focus=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36
    cd.sensor_fit = 'HORIZONTAL'
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop
    o = link(bpy.data.objects.new(name, cd))
    o.location = loc
    look_at(o, target)
    cd.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    return o

def render_setup(w=1080, h=1920, samples=64, pct=100):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.cycles.diffuse_bounces = 3
    s.cycles.glossy_bounces = 3
    s.cycles.transmission_bounces = 4
    s.cycles.sample_clamp_indirect = 4.0
    s.cycles.blur_glossy = 1.0
    s.render.use_persistent_data = True
    s.render.resolution_x = w; s.render.resolution_y = h
    s.render.resolution_percentage = pct
    s.render.image_settings.file_format = 'PNG'
    s.render.film_transparent = False
    try:
        s.view_settings.view_transform = 'AgX'
        s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    s.view_settings.exposure = 0.0

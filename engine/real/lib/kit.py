import bpy, bmesh, math, random, os, sys, time
from mathutils import Vector

TEX = os.environ.get('REAL_TEX', os.getcwd()) + '/'


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 10
    sc.view_settings.exposure = -0.7
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    return sc


# ---------- materials ----------
def P(m):
    return m.node_tree.nodes['Principled BSDF']


def mat(name, col, rough=0.5, metal=0.0, spec=0.5, coat=0.0, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = P(m)
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    try:
        b.inputs['Coat Weight'].default_value = coat
        b.inputs['Sheen Weight'].default_value = sheen
    except Exception:
        pass
    return m


def noisy(m, scale=60, amount=0.15, bump=0.15, detail=8):
    nt = m.node_tree
    b = P(m)
    col = b.inputs['Base Color'].default_value[:]
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = col
    mix.inputs['B'].default_value = (col[0] * (1 - amount), col[1] * (1 - amount), col[2] * (1 - amount), 1)
    nt.links.new(n.outputs['Fac'], mix.inputs['Factor'])
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    if bump:
        bm = nt.nodes.new('ShaderNodeBump')
        bm.inputs['Strength'].default_value = bump
        bm.inputs['Distance'].default_value = 0.002
        nt.links.new(n.outputs['Fac'], bm.inputs['Height'])
        nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m


def fabric(name, col, rough=0.75, scale=900):
    m = mat(name, col, rough, sheen=0.6)
    nt = m.node_tree
    b = P(m)
    w = nt.nodes.new('ShaderNodeTexWave')
    w.inputs['Scale'].default_value = scale
    w.inputs['Distortion'].default_value = 1.5
    w2 = nt.nodes.new('ShaderNodeTexWave')
    w2.inputs['Scale'].default_value = scale
    w2.bands_direction = 'Y'
    add = nt.nodes.new('ShaderNodeMath')
    add.operation = 'ADD'
    nt.links.new(w.outputs['Fac'], add.inputs[0])
    nt.links.new(w2.outputs['Fac'], add.inputs[1])
    bm = nt.nodes.new('ShaderNodeBump')
    bm.inputs['Strength'].default_value = 0.08
    bm.inputs['Distance'].default_value = 0.001
    nt.links.new(add.outputs[0], bm.inputs['Height'])
    nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m


def wood(name, col=(0.32, 0.18, 0.09), rough=0.35, scale=3.0):
    m = mat(name, col, rough, coat=0.25)
    nt = m.node_tree
    b = P(m)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.5, 60, 4)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 2.0
    n.inputs['Detail'].default_value = 10
    n.inputs['Distortion'].default_value = 0.6
    nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (col[0] * 0.62, col[1] * 0.6, col[2] * 0.58, 1)
    ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[1].color = (*col, 1)
    nt.links.new(n.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    bm = nt.nodes.new('ShaderNodeBump')
    bm.inputs['Strength'].default_value = 0.05
    bm.inputs['Distance'].default_value = 0.001
    nt.links.new(n.outputs['Fac'], bm.inputs['Height'])
    nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m


def glass(name='glass', col=(1, 1, 1), rough=0.02):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = P(m)
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = 1.0
    b.inputs['IOR'].default_value = 1.45
    return m


def emit(name, col, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*col, 1)
    e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def imgmat(name, path, rough=0.6, sheen=0.0):
    m = mat(name, (1, 1, 1), rough, sheen=sheen)
    nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs['Color'], P(m).inputs['Base Color'])
    return m


# ---------- geometry ----------
def link(o):
    if o.name not in bpy.context.scene.collection.objects:
        pass
    return o


def bevel(o, w=0.01, seg=3):
    md = o.modifiers.new('bev', 'BEVEL')
    md.width = w
    md.segments = seg
    md.limit_method = 'ANGLE'
    return o


def smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def cube(loc, size, m=None, bev=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bev:
        bevel(o, bev)
    if m:
        o.data.materials.append(m)
    return o


def cyl(loc, r, h, m=None, verts=48, rot=(0, 0, 0), bev=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    smooth(o)
    if bev:
        bevel(o, bev)
        o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
    if m:
        o.data.materials.append(m)
    return o


def sphere(loc, r, m=None, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object
    smooth(o)
    if m:
        o.data.materials.append(m)
    return o


def plane(loc, size, m=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = (size[0] / 2, size[1] / 2, 1)
    bpy.ops.object.transform_apply(scale=True)
    if m:
        o.data.materials.append(m)
    return o


def lathe(profile, loc, m=None, steps=48):
    """profile: list of (r,z). makes a revolved surface."""
    me = bpy.data.meshes.new('lathe')
    bm = bmesh.new()
    rings = []
    for i in range(steps):
        a = 2 * math.pi * i / steps
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile])
    for i in range(steps):
        r0, r1 = rings[i], rings[(i + 1) % steps]
        for j in range(len(profile) - 1):
            bm.faces.new((r0[j], r1[j], r1[j + 1], r0[j + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('lathe', me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    smooth(o)
    if m:
        o.data.materials.append(m)
    return o


def area(loc, size, energy, col=(1, 0.95, 0.88), rot=(0, 0, 0), shape='RECTANGLE', size_y=None):
    bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot)
    l = bpy.context.object
    l.data.energy = energy
    l.data.color = col
    l.data.shape = shape
    l.data.size = size
    if size_y:
        l.data.size_y = size_y
    return l


def point(loc, energy, col=(1, 0.85, 0.65), r=0.05):
    bpy.ops.object.light_add(type='POINT', location=loc)
    l = bpy.context.object
    l.data.energy = energy
    l.data.color = col
    l.data.shadow_soft_size = r
    return l


def world(col=(0.05, 0.05, 0.06), strength=1.0, sky=False, elev=20, rot=0):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    if sky:
        s = nt.nodes.new('ShaderNodeTexSky')
        for t in ('MULTIPLE_SCATTERING', 'NISHITA', 'HOSEK_WILKIE'):
            try:
                s.sky_type = t
                break
            except Exception:
                pass
        try:
            s.sun_elevation = math.radians(elev)
            s.sun_rotation = math.radians(rot)
        except Exception:
            pass
        nt.links.new(s.outputs['Color'], bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = (*col, 1)
    bg.inputs['Strength'].default_value = strength
    return w


def camera(loc, target, lens=35, fstop=None, focus=None):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object
    d = Vector(target) - Vector(loc)
    c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    c.data.sensor_width = 36
    if fstop:
        c.data.dof.use_dof = True
        c.data.dof.aperture_fstop = fstop
        c.data.dof.focus_distance = focus if focus else d.length
    bpy.context.scene.camera = c
    return c


def render(path, samples=48, scale=1.1, w=1080, h=1920):
    sc = bpy.context.scene
    sc.cycles.samples = samples
    sc.render.resolution_x = int(w * scale)
    sc.render.resolution_y = int(h * scale)
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '8'
    sc.render.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('RENDER', os.path.basename(path), round(time.time() - t, 1), 's', flush=True)


# ---------- props ----------
def round_table(x, y, r=0.85, cloth=None, h=0.74):
    """table with floor-length cloth"""
    prof = [(0.0, h + 0.012), (r, h + 0.012), (r + 0.02, h), (r + 0.03, h - 0.04), (r + 0.06, 0.4), (r + 0.1, 0.01), (r + 0.08, 0.0)]
    o = lathe(prof, (x, y, 0), cloth, steps=64)
    return o


def chair(x, y, face_to, m_seat, m_frame):
    ang = math.atan2(face_to[1] - y, face_to[0] - x)
    objs = []
    objs.append(cube((x, y, 0.46), (0.44, 0.44, 0.07), m_seat, bev=0.02))
    # back (chair cover style: tall fabric back)
    bx = x - math.cos(ang) * 0.2
    by = y - math.sin(ang) * 0.2
    objs.append(cube((bx, by, 0.75), (0.05, 0.42, 0.56), m_seat, bev=0.02, rot=(0, 0, ang)))
    # skirt
    objs.append(cube((x, y, 0.23), (0.45, 0.45, 0.46), m_seat, bev=0.03))
    for o in objs:
        o.rotation_euler[2] = ang
    # bow / sash
    sx = x - math.cos(ang) * 0.235
    sy = y - math.sin(ang) * 0.235
    objs.append(cube((sx, sy, 0.62), (0.02, 0.44, 0.08), m_frame, bev=0.005, rot=(0, 0, ang)))
    return objs


def plate_set(x, y, ang, m_plate, m_glass, m_metal, m_napkin=None):
    cx = x
    cy = y
    lathe([(0.0, 0.0), (0.13, 0.0), (0.135, 0.008), (0.15, 0.015), (0.152, 0.012), (0.14, 0.006), (0.0, 0.006)], (cx, cy, 0.752), m_plate, 40)
    # napkin fold (pyramid-ish)
    if m_napkin:
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.07, depth=0.12, location=(cx, cy, 0.82))
        o = bpy.context.object
        o.rotation_euler[2] = ang + 0.78
        bevel(o, 0.006)
        o.data.materials.append(m_napkin)
    # glasses
    gx = cx + math.cos(ang) * -0.12 + math.cos(ang + 1.57) * 0.13
    gy = cy + math.sin(ang) * -0.12 + math.sin(ang + 1.57) * 0.13
    lathe([(0.0, 0.0), (0.035, 0.0), (0.035, 0.003), (0.004, 0.006), (0.004, 0.09), (0.03, 0.11), (0.04, 0.16), (0.038, 0.2), (0.036, 0.2), (0.0375, 0.16), (0.028, 0.112), (0.0, 0.1)], (gx, gy, 0.752), m_glass, 32)
    # cutlery
    for s in (-1, 1):
        ox = cx + math.cos(ang + 1.57) * 0.19 * s
        oy = cy + math.sin(ang + 1.57) * 0.19 * s
        cube((ox, oy, 0.756), (0.012, 0.19, 0.004), m_metal, rot=(0, 0, ang + 1.57)) if False else cube((ox, oy, 0.756), (0.19, 0.012, 0.004), m_metal, rot=(0, 0, ang))


def flowers(x, y, z, r=0.16, n=26, seed=1, cols=None):
    random.seed(seed)
    cols = cols or [(0.95, 0.9, 0.86), (0.97, 0.72, 0.76), (0.93, 0.8, 0.66), (0.85, 0.55, 0.62)]
    mats = [noisy(mat('fl', c, 0.55, sheen=0.5), 140, 0.25, 0.3) for c in cols]
    leaf = noisy(mat('leaf', (0.06, 0.15, 0.05), 0.45), 80, 0.3, 0.1)
    vase = glass('vase', (0.9, 0.95, 1))
    cyl((x, y, z + 0.06), 0.06, 0.12, vase, 32)
    tex = bpy.data.textures.new('rose', 'CLOUDS')
    tex.noise_scale = 0.012
    for i in range(int(n * 1.6)):
        a = random.uniform(0, 6.283)
        rr = r * math.sqrt(random.uniform(0, 1))
        hz = z + 0.15 + (r - rr) * 0.7 + random.uniform(0, 0.03)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=random.uniform(0.026, 0.036), location=(x + math.cos(a) * rr, y + math.sin(a) * rr, hz))
        o = bpy.context.object
        smooth(o)
        d = o.modifiers.new('d', 'DISPLACE')
        d.texture = tex
        d.strength = 0.012
        o.scale = (1, 1, 0.8)
        o.data.materials.append(random.choice(mats))
    for i in range(n // 2):
        a = random.uniform(0, 6.283)
        rr = r * random.uniform(0.8, 1.1)
        o = sphere((x + math.cos(a) * rr, y + math.sin(a) * rr, z + 0.13 + random.uniform(0, 0.05)), 0.035, leaf, 8)
        o.scale = (1.5, 0.6, 0.15)
        o.rotation_euler = (random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5), a)


def shugi(x, y, z, rot=0.0, tanzaku='tanzaku.png', seed=0):
    """ご祝儀袋：白い外包み＋紅白の水引＋短冊"""
    random.seed(seed)
    W, H, T = 0.105, 0.185, 0.0045
    paperm = noisy(mat('washi', (0.93, 0.92, 0.88), 0.85, sheen=0.3), 300, 0.05, 0.05)
    body = cube((0, 0, 0), (W, H, T), paperm, bev=0.002)
    red = mat('mizuhiki_r', (0.55, 0.02, 0.03), 0.3, 0.3, coat=0.5)
    gold = mat('mizuhiki_g', (0.85, 0.62, 0.25), 0.25, 1.0)
    band = []
    for i in range(5):
        band.append(cube((0, -0.025 + 0.0, T / 2 + 0.0015 + 0.0), (W + 0.004, 0.0028, 0.002), red if i % 2 == 0 else gold))
        band[-1].location.y = -0.032 + i * 0.0032
    # knot
    for dx in (-0.02, 0.02):
        k = bpy.ops.mesh.primitive_torus_add(major_radius=0.011, minor_radius=0.0022, location=(dx*0.7, -0.0255, T / 2 + 0.0035))
        k = bpy.context.object
        k.scale = (1, 0.7, 0.5)
        k.data.materials.append(red)
    tz = imgmat('tz', TEX + tanzaku, 0.8)
    tzo = plane((0, 0.03, T / 2 + 0.0012), (0.034, 0.085), tz)
    parts = [body] + band + [tzo] + [o for o in bpy.context.scene.objects if o.name.startswith('Torus') and o.parent is None and (o.location - Vector((0, 0, 0))).length < 0.05]
    root = bpy.data.objects.new('shugi', None)
    bpy.context.scene.collection.objects.link(root)
    for p in parts:
        p.parent = root
    root.location = (x, y, z)
    root.rotation_euler = (0, 0, rot)
    return root


def chiavari(x, y, face_to, m_frame, m_cush):
    ang = math.atan2(face_to[1] - y, face_to[0] - x)
    root = bpy.data.objects.new('chair', None)
    bpy.context.scene.collection.objects.link(root)
    parts = []
    for lx in (-0.18, 0.18):
        for ly in (-0.18, 0.18):
            h = 0.45 if lx > 0 else 0.95
            parts.append(cyl((lx, ly, h / 2), 0.012, h, m_frame, 10))
    parts.append(cube((0.0, 0, 0.46), (0.42, 0.42, 0.06), m_cush, bev=0.025))
    for z in (0.62, 0.78, 0.93):
        parts.append(cyl((-0.18, 0, z), 0.011, 0.38, m_frame, 10, rot=(math.radians(90), 0, 0)))
    for ly in (-0.06, 0.06):
        parts.append(cyl((-0.18, ly, 0.775), 0.008, 0.3, m_frame, 8))
    for z in (0.12, 0.3):
        for ly in (-0.18, 0.18):
            parts.append(cyl((0, ly, z), 0.008, 0.36, m_frame, 8, rot=(0, math.radians(90), 0)))
    for p in parts:
        p.parent = root
    root.location = (x, y, 0)
    root.rotation_euler = (0, 0, ang)
    return root


def layer_mode(keep):
    """keep: set of objects to render visibly. Everything else catches shadows (and occludes)."""
    sc = bpy.context.scene
    sc.render.film_transparent = True
    for o in sc.objects:
        if o.type == 'MESH' and o not in keep:
            o.is_shadow_catcher = True


def descendants(root):
    out = set()
    st = [root]
    while st:
        x = st.pop()
        out.add(x)
        st.extend(x.children)
    return out


def border_from(objs, pad=0.04):
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    cam = sc.camera
    xs, ys = [], []
    for o in objs:
        if o.type != 'MESH':
            continue
        for c in o.bound_box:
            p = world_to_camera_view(sc, cam, o.matrix_world @ Vector(c))
            xs.append(p.x); ys.append(p.y)
    if not xs:
        return
    sc.render.use_border = True
    sc.render.use_crop_to_border = False
    sc.render.border_min_x = max(0, min(xs) - pad); sc.render.border_max_x = min(1, max(xs) + pad)
    sc.render.border_min_y = max(0, min(ys) - pad); sc.render.border_max_y = min(1, max(ys) + pad)

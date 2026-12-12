"""0692r の人物スプライト（いつものもしもラボの人物を、ブレンダーの光で描き直す）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *
MARK = TEX + 'mark.png'

# ---------------- おじさん ----------------
OJI = dict(skin='#f1c9a5', hair='#9a9a9a', bald=True, shirt='#59606e', pants='#3b3f4a', belly=True, mustache=True, scale=1.0)
if go(*[n for n in ['oji_yell1', 'oji_yell2', 'oji_yellm1', 'oji_yellm2', 'oji_frozen', 'oji_walk1', 'oji_walk2', 'oji_walk3', 'oji_walk4', 'oji_stop',
                     'oji_kekka', 'oji_crown0', 'oji_crown1', 'oji_crown2']]):
    stage()
    o = Person('oji', **OJI); cr = o.add_crown(); mk = o.add_mark(MARK); sw = o.add_sweat()
    YELL = ((-0.4, 0, -0.3), (-1.5, 0, 0.65))
    def st(mark=False, sweat=False):
        o.show('mark', mark); o.show('sweat', sweat)
        cr.location = (0, 0.58, 0); cr.rotation_euler = (0, 0, 0); cr.scale = (1, 1, 1)
    for nm, a0, mark in (('oji_yell1', -0.4, False), ('oji_yell2', -0.62, False), ('oji_yellm1', -0.4, True), ('oji_yellm2', -0.62, True)):
        if go(nm):
            st(mark); o.pose(arms=((a0, 0, -0.3), (-1.5, 0, 0.65 + (0.12 if a0 < -0.5 else 0))), head=(-0.12 if mark else 0, 0, 0), yaw=-0.25, mouth=True); shoot(nm)
    if go('oji_frozen'):
        st(True, True); o.pose(arms=YELL, head=(-0.12, 0, 0), yaw=-0.25, mouth=True); shoot('oji_frozen')
    for i in range(4):
        nm = f'oji_walk{i + 1}'
        if go(nm):
            st(True); a, l = walk(i * PI / 2); o.pose(arms=a, legs=l, yaw=PI * 0.8, mouth=False); shoot(nm)
    if go('oji_stop'):
        st(True, True); o.pose(yaw=PI * 0.92, head=(0.1, 0, 0), mouth=False); shoot('oji_stop')
    if go('oji_kekka'):
        st(True); o.pose(yaw=-0.5, head=(0.35, 0, 0), mouth=False); shoot('oji_kekka')
    for i, k in enumerate((0.0, 0.5, 1.0)):
        nm = f'oji_crown{i}'
        if go(nm):
            st(False); o.pose(yaw=0.2, head=(0.2, 0, 0), mouth=False)
            cr.location = (0.15 * k, 0.58 - k * 0.2, 0.05 * k); cr.rotation_euler = (0, 0, k * 0.6); cr.scale = (1, 1 - k * 0.5, 1)
            shoot(nm)
# 家のおじさん（王冠なし・ハンコなし）
if go('oji_homeyell', 'oji_homestop'):
    stage(warm=True)
    o = Person('oji', **OJI); cr = o.add_crown(); o.add_sweat()
    if go('oji_homeyell'):
        o.show('sweat', False); o.pose(arms=((0, 0, 0), (-1.5, 0, 0.5)), yaw=0.9, mouth=True); shoot('oji_homeyell')
    if go('oji_homestop'):
        o.show('sweat', True); o.pose(arms=((0, 0, 0), (-0.6, 0, 0)), yaw=0.9, head=(0.1, 0, 0), mouth=False); shoot('oji_homestop')
# ---------------- 店員 ----------------
if go('clerk_down', 'clerk_smile1', 'clerk_smile2', 'clerk_kekka'):
    stage()
    c = Person('clerk', skin='#f5d3b5', hair='#3a2620', long=True, shirt='#f4f4f4', pants='#2b3346', apron='#7a5ab0', scale=0.96)
    if go('clerk_down'):
        c.pose(head=(0.18, 0, 0), yaw=0.15); shoot('clerk_down')
    if go('clerk_smile1'):
        c.pose(head=(0, 0, 0.09), yaw=0.15, mouth=True); shoot('clerk_smile1')
    if go('clerk_smile2'):
        c.pose(head=(0, 0, -0.07), yaw=0.15, mouth=True); shoot('clerk_smile2')
    if go('clerk_kekka'):
        c.pose(arms=((0, 0, -0.25), (0, 0, 0.25)), head=(-0.1, 0, 0), yaw=0.15); shoot('clerk_kekka')
# ---------------- レジの列（後ろ姿）と妻 ----------------
for nm, kw in (('q0', dict(shirt='#6a8fd0', hair='#2a2220')), ('q1', dict(shirt='#f0a0b0', hair='#2a2220', long=True, skin='#f5d3b5', scale=0.96)),
               ('q2', dict(shirt='#7ab07a', hair='#2a2220'))):
    if go(nm):
        stage(); p = Person(nm, **kw); p.pose(yaw=PI * 0.88); shoot(nm)
if go('tsuma'):
    stage(warm=True)
    t = Person('tsuma', skin='#f5d3b5', hair='#4a3022', long=True, shirt='#c88a5a', pants='#5a4a6a', scale=0.95)
    t.pose(yaw=-0.6, head=(0.05, 0, 0)); shoot('tsuma')
# ---------------- ハンコ ----------------
if go('hanko'):
    sc = stage()
    for ob in [x for x in bpy.data.objects if x.name == 'floor']:
        bpy.data.objects.remove(ob)
    face = blocky.M('plain', '#c8242c'); handle = blocky.M('plain', '#8a5a32')
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.55, depth=0.28, location=(0, 0, 0.14)); a = bpy.context.object; a.data.materials.append(face)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.34, radius2=0.23, depth=0.5, location=(0, 0, 0.53)); b = bpy.context.object; b.data.materials.append(handle)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.34, location=(0, 0, 1.0)); k = bpy.context.object; k.scale = (1, 1, 0.8); k.data.materials.append(handle)
    for ob in (a, b, k):
        for p in ob.data.polygons:
            p.use_smooth = True
        bv = ob.modifiers.new('bv', 'BEVEL'); bv.width = 0.02; bv.segments = 3
    for ob in (a, b, k):
        ob.scale = tuple(v * 0.6 for v in ob.scale); ob.location = tuple(v * 0.6 for v in ob.location)
        ob.location = (ob.location[0], ob.location[1], ob.location[2] + 0.6)
    shoot('hanko')

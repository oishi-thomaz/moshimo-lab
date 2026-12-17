"""0832 の人物（小6の男の子・女の子・パパ・ママ）とサッカーボール。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

RUCK = [(0.46, 0.56, 0.26, 'cloth:#2a3a6a', (0, 1.12, -0.29)), (0.38, 0.22, 0.06, 'cloth:#3a4a7a', (0, 0.98, -0.44))]
KIDS = {
    'k': dict(skin='#f1c9a5', hair='#1d1a19', shirt='#4a6a9a', pants='#3a3a44', scale=0.72),                    # 小6の男の子
    'g': dict(skin='#f5d3b5', hair='#3a2620', long=True, shirt='#d87a8a', pants='#4a4a5a', skirt=True, scale=0.7),  # 小6の女の子
}
for key, opt in KIDS.items():
    names = [key + s for s in ('_stand', '_tired', '_happy', '_walk1', '_walk2', '_kick')]
    if not go(*names):
        continue
    stage(); p = Person(key, **opt); p.add_item('ruck', RUCK, body=True); p.add_sweat()
    if go(key + '_stand'):
        p.show('ruck', True); p.show('sweat', False); p.pose(yaw=-0.2); shoot(key + '_stand')
    if go(key + '_tired'):   # 夜10時、ぐったり
        p.show('ruck', True); p.show('sweat', True); p.pose(arms=((0.1, 0, -0.05), (0.1, 0, 0.05)), head=(0.45, 0, 0), yaw=-0.2); shoot(key + '_tired')
    if go(key + '_happy'):
        p.show('ruck', False); p.show('sweat', False); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_happy')
    for i in range(2):
        nm = key + '_walk%d' % (i + 1)
        if go(nm):
            p.show('ruck', True); p.show('sweat', False); a, l = walk(i * PI + PI / 2, 0.8); p.pose(arms=a, legs=l, yaw=-0.3); shoot(nm)
    if go(key + '_kick'):    # ボールをける
        p.show('ruck', False); p.show('sweat', False); p.pose(arms=((0.5, 0, -0.6), (-0.6, 0, 0.6)), legs=((-1.0, 0, 0), (0.2, 0, 0)), head=(0.2, 0, 0), yaw=-0.5, mouth=True); shoot(key + '_kick')
PARENTS = {
    'p': dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a6a5a', pants='#2b3346'),                               # パパ（ジャンパー）
    'm': dict(skin='#f5d3b5', hair='#4a3022', long=True, shirt='#c89a7a', pants='#3a3a4a'),                     # ママ
}
for key, opt in PARENTS.items():
    names = [key + s for s in ('_stand', '_look', '_happy', '_think')]
    if not go(*names):
        continue
    stage(warm=True); p = Person(key, **opt)
    if go(key + '_stand'):
        p.pose(yaw=-0.2); shoot(key + '_stand')
    if go(key + '_look'):    # ぽかんと顔を見合わせる（体を横に向ける）
        p.pose(arms=((-0.2, 0, -0.15), (-0.2, 0, 0.15)), head=(0, 0.5, 0), yaw=0.7, mouth=True); shoot(key + '_look')
    if go(key + '_happy'):
        p.pose(arms=((-0.4, 0, -0.5), (-0.4, 0, 0.5)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_happy')
    if go(key + '_think'):
        p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot(key + '_think')
if go('prop_ball'):
    import bpy
    stage()
    from blocky import M
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.22, location=(0, 0, 0.22))
    b = bpy.context.object; b.data.materials.append(M('shoe', '#f4f4f2'))
    for q in b.data.polygons: q.use_smooth = True
    for x, y, z in [(0, -0.2, 0.3), (0.15, -0.14, 0.14), (-0.15, -0.14, 0.14), (0.0, -0.12, 0.05)]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=0.07, location=(x, y, z))
        c = bpy.context.object; c.data.materials.append(M('shoe', '#1a1a1a')); c.scale = (1, 0.4, 1)
    shoot('prop_ball')

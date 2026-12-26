"""0874（S295 毎日タバコ1箱を、30年吸ったら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
from blocky import M as BM

TB = [(0.018, 0.018, 0.11, 'plain:#f6f4ee', (0.0, 0.0, 0.13)), (0.0185, 0.0185, 0.04, 'plain:#c8843a', (0.0, 0.0, 0.06)), (0.02, 0.02, 0.016, 'emit:#ff5a20', (0.0, 0.0, 0.19))]
O = dict(skin='#e8bc94', hair='#3a3430', shirt='#c8d0dc', pants='#2b3346', tie=True)                     # 喫煙者の会社員
B = dict(skin='#eec29c', hair='#8a857e', shirt='#e8e4da', pants='#3a3a44', belly=True, tie=True, mustache=True)   # 上司
SUU = dict(arms=((-2.05, 0, -0.55), (-0.3, 0, 0.1)), item='tb')
cast('o', O, {'stand': 'stand', 'suu': dict(**SUU, head=(0.05, 0, 0), yaw=0.15, eyes=True), 'haku': dict(arms=((-1.2, 0, 0.1), (-0.3, 0, 0.1)), item='tb', head=(0.1, 0, 0), yaw=0.15, mouth=True), 'odo': dict(arms=((-1.2, 0, -0.2), (-0.5, 0, 0.6)), item='tb', head=(-0.3, 0, 0), yaw=0.1, mouth=True, sweat=True), 'shikarare': dict(arms=((-0.1, 0, 0.05), (-0.1, 0, -0.05)), head=(0.45, 0, 0), yaw=0.5, eyes=True, sweat=True), 'think': dict(base='think', yaw=0.0), 'atama': dict(arms=((-2.5, 0, -0.4), (-2.5, 0, 0.4)), head=(0.2, 0, 0), yaw=0.1, sweat=True, mouth=True), 'saifu': dict(arms=((-1.2, 0, 0.25), (-1.2, 0, -0.25)), head=(0.35, 0, 0), yaw=0.0, sweat=True), 'yameru': dict(arms=((-1.5, 0, -0.35), (-1.5, 0, 0.35)), head=(-0.05, 0, 0), yaw=0.0, mouth=True), **aruki(yaw=0.55)}, items={'tb': TB})
cast('b', B, {'oko': dict(arms=((-1.6, 0, -0.1), (-0.6, 0, 0.7)), head=(0.05, 0, 0), yaw=-0.55, mouth=True), 'oko2': dict(arms=((-1.75, 0, -0.1), (-0.6, 0, 0.7)), head=(0.0, 0, 0.05), yaw=-0.55)})
cast('g', dict(O, hair='#a8a49c'), {'tachi': dict(arms=((-0.2, 0, 0), (-0.2, 0, 0)), head=(0.22, 0, 0), yaw=0.0, eyes=True)})        # 30年後
HAKO = [(0.62, 0.95, 0.3, 'plain:#f2f0ea', (0, 0.475, 0)), (0.625, 0.3, 0.305, 'shoe:#4a6a8a', (0, 0.4, 0)), (0.3, 0.09, 0.31, 'plain:#f2f0ea', (0, 0.4, 0)), (0.56, 0.05, 0.24, 'plain:#d8d4c8', (0, 0.95, 0))]
HON = [(0.075, 0.2, 0.075, 'plain:#c8843a', (-0.225 + i * 0.075, 1.0 + (i % 3) * 0.05, 0.05 - (i % 2) * 0.09)) for i in range(7)]
prop('prop_hako', HAKO + HON, rot=-18, shadow=False)
prop('prop_tabako', [(0.13, 1.1, 0.13, 'plain:#f6f4ee', (0, 1.05, 0)), (0.132, 0.42, 0.132, 'plain:#c8843a', (0, 0.3, 0)), (0.13, 0.07, 0.13, 'emit:#ff5a20', (0, 1.63, 0)), (0.12, 0.12, 0.12, 'cloth:#8a8a88', (0, 1.71, 0))], rot=-20, shadow=False)
if go('prop_hai'):          # 灰の山
    import random
    from mathutils import noise, Vector as V3
    stage(); random.seed(3)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.0); o = bpy.context.object; o.scale = (1.0, 0.6, 0.55); o.data.materials.append(BM('cloth', '#77777a'))
    for v in o.data.vertices:
        v.co *= 1 + 0.16 * noise.noise(v.co * 3.0) + 0.06 * noise.noise(v.co * 11.0)
    for p in o.data.polygons:
        p.use_smooth = True
    for i in range(120):
        a = random.uniform(0, 6.28); r = random.uniform(0.7, 1.25); bpy.ops.mesh.primitive_cube_add(size=random.uniform(0.02, 0.07), location=(math.cos(a) * r, math.sin(a) * r * 0.6, 0.015), rotation=(a, r, a)); bpy.context.object.data.materials.append(BM('cloth', random.choice(['#5a5a5e', '#8a8a8c', '#a8a8a8'])))
    shoot('prop_hai')

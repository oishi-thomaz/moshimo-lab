"""0857 の人物（20代の会社員（部屋着・会社の服）・みかん・ポテトチップスの袋）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

KAWA = [(0.1, 0.09, 0.1, 'plain:#f6a83a', (0, -0.02, 0.1)), (0.14, 0.02, 0.05, 'plain:#e8781a', (0.05, -0.07, 0.1)), (0.05, 0.02, 0.14, 'plain:#e8781a', (-0.03, -0.075, 0.12))]
Y = dict(skin='#f1c9a5', hair='#2a1a10', shirt='#8a9a78', pants='#4a4a54')               # 20代（部屋着）
O = dict(skin='#f1c9a5', hair='#2a1a10', shirt='#c8d4e4', pants='#2b3346', tie=True)     # 同じ人・会社の服
cast('y', Y, {
    'stand': 'stand', 'phone': dict(base='phone', yaw=0.0),
    'nobasu': dict(arms=((-1.3, 0, -0.35), (-1.15, 0, -0.1)), head=(0.3, 0, 0), yaw=0.0, item='ph', mouth=True),            # 思わず手をのばす
    'muku': dict(arms=((-1.15, 0, 0.32), (-1.15, 0, -0.32)), head=(0.35, 0, 0), yaw=0.0, item='kawa', mouth=True),          # 皮をむく
    'taberu': dict(arms=((-1.95, 0, -0.5), (-0.6, 0, 0.1)), head=(-0.1, 0, 0), yaw=0.0, item='mikan', eyes=True, mouth=True),
    'think': 'think', 'mise': dict(arms=((-1.5, 0, -0.2), (-0.5, 0, 0.2)), yaw=-0.1, item='mikan', mouth=True),
}, items={'mikan': MIKAN, 'kawa': KAWA}, warm=True)
cast('o', O, {'type': dict(arms=((-1.1, 0, -0.1), (-1.1, 0, 0.1)), head=(0.25, 0, 0), yaw=-0.1), 'taberu': dict(arms=((-1.95, 0, -0.5), (-0.6, 0, 0.1)), head=(-0.1, 0, 0), yaw=-0.1, item='mikan', eyes=True, mouth=True), 'smile': dict(base='talk', item='mikan')}, items={'mikan': MIKAN})
prop('prop_chips', [(0.62, 0.8, 0.2, '#e0a23a', (0, 0.42, 0)), (0.64, 0.07, 0.03, '#c98a28', (0, 0.84, 0)), (0.64, 0.07, 0.03, '#c98a28', (0, 0.02, 0)), (0.4, 0.3, 0.21, '#fbf3dc', (0, 0.44, 0.002)), (0.16, 0.12, 0.225, '#f0c050', (-0.06, 0.46, 0.002)), (0.14, 0.11, 0.23, '#e8b040', (0.08, 0.4, 0.002))], rot=-12, shadow=False)
prop('prop_kawa', [(0.4, 0.05, 0.4, '#f08a1a', (0, 0.03, 0)), (0.24, 0.05, 0.34, '#e8781a', (-0.3, 0.05, 0.05)), (0.24, 0.05, 0.34, '#e8781a', (0.3, 0.05, 0.05)), (0.34, 0.05, 0.24, '#f6a83a', (0.02, 0.05, 0.3)), (0.12, 0.03, 0.12, '#fbe8c0', (0, 0.07, 0))], rot=-20, shadow=False)
if go('prop_mikan'):
    from blocky import M as BM
    stage(); bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=0.4, location=(0, 0, 0.34)); o = bpy.context.object; o.scale = (1, 1, 0.84); o.data.materials.append(BM('plain', '#f08a1a'))
    for q in o.data.polygons:
        q.use_smooth = True
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.06, depth=0.03, location=(0, 0, 0.68)); bpy.context.object.data.materials.append(BM('plain', '#4a6a2a'))
    kage(False); shoot('prop_mikan')

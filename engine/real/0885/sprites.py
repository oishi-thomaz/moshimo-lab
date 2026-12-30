"""0885（S307 鼻に、かぜのウイルスを入れられたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

from blocky import M as BM
O = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#7a94c0', pants='#3a4a6a')                 # 参加した会社員
W = dict(skin='#f5d3b5', hair='#6a3a20', shirt='#e0a890', pants='#7a5a6a', long=True, scale=0.96)     # 参加した女性
P = dict(skin='#d8a47c', hair='#15100e', shirt='#8ab88a', pants='#4a4a52')                 # よく寝た人
H = dict(skin='#f5d3b5', hair='#3a3430', shirt='#f6f6f4', pants='#f0f0ee')                 # 白衣の人
MASK = [(0.3, 0.17, 0.03, 'cloth:#dfeef2', (0, 0.13, 0.2)), (0.42, 0.02, 0.4, 'cloth:#dfeef2', (0, 0.17, 0.0))]
SUPO = [(0.05, 0.05, 0.12, 'shoe:#d8523a', (0, 0.0, 0.02)), (0.034, 0.034, 0.17, 'eye:#bfe4d0', (0, 0.0, -0.11)), (0.018, 0.018, 0.06, 'eye:#dff2ea', (0, 0.0, -0.22))]
UDE = [(0.17, 0.06, 0.2, 'shoe:#1c2028', (0, 0.13, 0.0)), (0.09, 0.065, 0.03, 'emit:#5ae0c0', (0, 0.13, 0.1))]
AKA = [(0.07, 0.06, 0.04, 'plain:#e2604e', (0, 0.19, 0.2))]
SATU = [(0.24, 0.12, 0.05, 'plain:#a8c0a0', (0.06, 0.02, 0.12)), (0.05, 0.123, 0.052, 'plain:#f4f2ea', (0.06, 0.02, 0.12))]
TIS = [(0.17, 0.17, 0.04, 'cloth:#ffffff', (0.0, 0.0, 0.1))]
cast('o', O, {'stand': 'stand', 'ue': dict(arms=((-0.35, 0, 0.1), (-0.35, 0, -0.1)), head=(-0.42, 0, 0), yaw=0.0, eyes=False), 'gyu': dict(arms=((-0.8, 0, -0.35), (-0.8, 0, 0.35)), head=(-0.35, 0, 0), yaw=0.0, eyes=True, mouth=True, sweat=True), 'neru': dict(arms=((-0.35, 0, 0.1), (-0.35, 0, -0.1)), head=(-0.1, 0, 0.1), yaw=0.0, eyes=True, item='ude'), 'suma': dict(base='phone', yaw=0.0, item=['ph', 'ude']), 'kaze': dict(arms=((-2.0, 0, -0.65), (-0.6, 0, -0.2)), head=(0.3, 0, 0.05), yaw=0.0, eyes=True, sweat=True, item=['aka', 'tis']), 'kushami': dict(arms=((-0.9, 0, 0.3), (-0.9, 0, -0.3)), head=(0.55, 0, 0), yaw=0.0, eyes=True, mouth=True, sweat=True, item='aka'), 'hai': dict(arms=((-0.9, 0, 0.35), (-0.9, 0, -0.35)), head=(-0.4, 0, 0), yaw=0.0, eyes=True, mouth=True, item='aka'), 'kane': dict(arms=((-1.4, 0, 0.0), (-0.3, 0, 0.2)), yaw=0.1, mouth=True, item='satu'), 'think': dict(base='think', yaw=0.0)}, items={'ude': (UDE, 1), 'aka': (AKA, 'head'), 'tis': TIS, 'satu': SATU})
cast('w', W, {'mae': dict(arms=((-0.2, 0, 0), (-0.2, 0, 0)), yaw=0.0)})
cast('p', P, {'genki': dict(base='guts', yaw=0.0), 'mae': dict(base='smile', yaw=0.0), 'neru': dict(arms=((-0.35, 0, 0.1), (-0.35, 0, -0.1)), head=(-0.1, 0, -0.08), yaw=0.0, eyes=True)})
cast('h', H, {'supo': dict(arms=((-2.1, 0, 0.0), (-0.4, 0, 0.1)), head=(0.05, 0, 0), yaw=1.1, item=['me', 'mask', 'supo']), 'supo2': dict(arms=((-2.0, 0, 0.0), (-0.4, 0, 0.1)), head=(0.12, 0, 0), yaw=1.1, item=['me', 'mask', 'supo']), 'mae': dict(arms=((-0.8, 0, 0.35), (-0.8, 0, -0.35)), yaw=0.0, item=['me', 'mask'])}, items={'me': (MEGANE, 'head'), 'mask': (MASK, 'head'), 'supo': SUPO})
prop('prop_tokei', [(0.5, 1.5, 0.08, 'shoe:#20242c', (0, 0.75, 0)), (0.66, 0.66, 0.2, 'shoe:#2c323e', (0, 0.75, 0.06)), (0.54, 0.54, 0.03, 'emit:#123a44', (0, 0.75, 0.165))] + [(0.045, h, 0.02, 'emit:#5ae0c0', (-0.2 + i * 0.066, 0.62 + h / 2, 0.185)) for i, h in enumerate([0.08, 0.2, 0.12, 0.26, 0.06, 0.05, 0.16])], rot=-20, shadow=False)
if go('prop_virus'):      # かぜのウイルス（まるい殻と突起。絵としての形）
    stage(); g = BM('eye', '#5ab84a'); g2 = BM('eye', '#c8e86a')
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.55, location=(0, 0, 0.8)); o = bpy.context.object; o.data.materials.append(g)
    for p in o.data.polygons:
        p.use_smooth = True
    n = 34
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n; r = math.sqrt(1 - z * z); a = i * 2.39996; d = Vector((r * math.cos(a), r * math.sin(a), z))
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.028, depth=0.2, location=Vector((0, 0, 0.8)) + d * 0.62, rotation=d.to_track_quat('Z', 'Y').to_euler()); bpy.context.object.data.materials.append(g)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=0.07, location=Vector((0, 0, 0.8)) + d * 0.74); q = bpy.context.object; q.data.materials.append(g2)
        for p in q.data.polygons:
            p.use_smooth = True
    kage(False); shoot('prop_virus')

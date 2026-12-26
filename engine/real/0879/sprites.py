"""0879（S297 2週間、加工食品だけで暮らしたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
import rooms5
from rooms4 import rice_bowl_big

FUK = [(0.24, 0.32, 0.1, 'shoe:#d83a30', (0.05, 0.04, 0.14)), (0.14, 0.1, 0.105, 'plain:#f6f4ee', (0.05, 0.08, 0.14))]
PAN = [(0.17, 0.09, 0.15, 'cloth:#c07a34', (0.03, 0.02, 0.13)), (0.11, 0.03, 0.1, 'cloth:#f0d898', (0.03, 0.07, 0.13))]
YA = [(0.2, 0.05, 0.16, 'plain:#f6f4ee', (0.04, 0.0, 0.14)), (0.07, 0.07, 0.07, 'cloth:#4a9a3a', (0.0, 0.05, 0.14)), (0.06, 0.06, 0.06, 'shoe:#d83a30', (0.08, 0.05, 0.16)), (0.06, 0.05, 0.05, 'cloth:#a8643a', (0.05, 0.05, 0.1))]
S = dict(skin='#f1c9a5', hair='#3a2a20', shirt='#7aa8c8', pants='#4a4a5a')                             # 食べる人
SB = dict(skin='#f1c9a5', hair='#3a2a20', shirt='#bcd4dc', pants='#a8c4cc')                            # 研究で泊まっている服
H = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#f6f6f4', pants='#f0f0ee', long=True, scale=0.95)      # 研究の人
BAN = [(0.26, 0.34, 0.02, 'plain:#8a6a4a', (0.13, 0.02, 0.12)), (0.22, 0.28, 0.022, 'plain:#fbfaf2', (0.13, 0.01, 0.123))]
TAB = lambda f: dict(arms=((-1.95 if f else -1.4, 0, -0.45 if f else 0.2), (-1.1, 0, -0.1)), head=(0.05, 0, 0), yaw=0.0, mouth=f)
cast('s', S, {'stand': 'stand', 'ake': dict(arms=((-0.5, 0, -0.7), (-1.9, 0, 0.3)), head=(-0.12, 0, 0), yaw=0.45, mouth=True), 'tabe1': dict(**TAB(True), item='fuk2'), 'tabe2': dict(**TAB(False), item='fuk2'), 'think': dict(base='think', yaw=0.0), 'tomaranai': dict(arms=((-1.35, 0, 0.1), (-1.35, 0, -0.1)), head=(0.05, 0, 0), yaw=0.0, mouth=True, item=['pan', 'fukb']), 'hotto': dict(base='smile', yaw=0.0)}, items={'fuk2': (FUK, 1), 'pan': (PAN, 0), 'fukb': (FUK, 1)})
cast('b', SB, {'tabe1': dict(**TAB(True), item='pan'), 'tabe2': dict(**TAB(False), item='pan'), 'yasai1': dict(**TAB(True), item='ya'), 'yasai2': dict(**TAB(False), item='ya'), 'tatsu': dict(arms=((-0.2, 0, -0.08), (-0.2, 0, 0.08)), yaw=0.0)}, items={'pan': (PAN, 0), 'ya': (YA, 1)})
cast('h', H, {'miru': dict(arms=((-1.3, 0, 0.1), (-1.3, 0, -0.2)), head=(0.15, 0, 0), yaw=0.4, item='ban'), 'iu': dict(arms=((-1.5, 0, -0.1), (-0.4, 0, 0.1)), yaw=0.35, mouth=True)}, items={'ban': BAN})
if go('prop_pan'):          # 丸い菓子パン（上に砂糖の皮と切れ目）
    from blocky import M as BM
    stage()
    for r, z, sz, c in ((0.5, 0.75, 0.62, '#b8702c'), (0.46, 0.83, 0.6, '#e8c070')):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=(0, 0, z)); o = bpy.context.object; o.scale = (1, 1, sz); o.data.materials.append(BM('cloth', c)); [setattr(q, 'use_smooth', True) for q in o.data.polygons]
    for k in range(-2, 3):
        for f in (0, 1):
            a = k * 0.32; pts = [(a, u * 0.1) if f else (u * 0.1, a) for u in range(-4, 5)]
            for x, y in pts:
                q = 1 - (x * x + y * y) / 0.2116
                if q > 0.04:
                    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.028, location=(x, y, 0.83 + 0.276 * math.sqrt(q))); bpy.context.object.scale = (0.9 if f else 2.1, 2.1 if f else 0.9, 0.5); bpy.context.object.data.materials.append(BM('cloth', '#c08a3c'))
    kage(False); shoot('prop_pan')
prop('prop_fukuro', [(0.8, 1.1, 0.34, 'shoe:#e8a020', (0, 0.95, 0)), (0.78, 0.09, 0.05, 'shoe:#e8a020', (0, 1.53, 0)), (0.78, 0.09, 0.05, 'shoe:#e8a020', (0, 0.37, 0)), (0.5, 0.34, 0.36, 'plain:#f6f4ee', (0, 1.02, 0)), (0.32, 0.08, 0.36, 'shoe:#d83a30', (0, 0.66, 0))], shadow=False)
prop('prop_ham', [(0.8, 0.16, 0.6, 'cloth:#e08a80', (0, 0.8 + i * 0.17, 0)) for i in range(3)] + [(0.82, 0.03, 0.62, 'plain:#f6e8e0', (0, 0.8 + i * 0.17 + 0.09, 0)) for i in range(3)], shadow=False)
if go('prop_gohan'):
    stage(); rooms5.tsukamu(lambda: rooms5.rice_bowl(0, 0, 0, 0.075), 7.0, loc=(0, 0, 0.5)); kage(False); shoot('prop_gohan')

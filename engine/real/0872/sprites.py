"""0872（S294 毎日6時間睡眠を、2週間続けたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

CAN = [(0.075, 0.13, 0.075, 'shoe:#3a6ac8', (0.0, 0.0, 0.1)), (0.077, 0.03, 0.077, 'shoe:#e8e8ec', (0.0, 0.0, 0.1))]
BTN = [(0.2, 0.06, 0.16, 'shoe:#3a3f48', (0.1, -0.02, 0.16)), (0.09, 0.05, 0.08, 'emit:#ff5a4a', (0.1, 0.03, 0.16))]
KUMA = [(0.075, 0.016, 0.012, 'plain:#8a6a70', (sx * 0.085, 0.215, 0.192)) for sx in (-1, 1)]     # 目の下のくま
NEGUSE = [(0.05, 0.14, 0.05, 'hair:#1d1a19', (-0.1, 0.58, 0.02)), (0.05, 0.11, 0.05, 'hair:#1d1a19', (0.03, 0.58, -0.04)), (0.12, 0.05, 0.05, 'hair:#1d1a19', (0.24, 0.5, 0.0))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#dfe6ee', pants='#2b3346', tie=True)          # 会社員（6時間睡眠）
P = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#6a86b8', pants='#5a76a8')                    # 同じ人のパジャマ
T = dict(skin='#eec29c', hair='#4a3424', shirt='#c8ccd0', pants='#3a3a44')                    # 徹夜明けの人
E8 = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#8ab8a0', pants='#6a8a7a', long=True, scale=0.95)   # 8時間の組
B = dict(skin='#eec29c', hair='#6a655e', shirt='#e8e4da', pants='#3a3a44', belly=True, tie=True)     # 俺は6時間で平気 の先輩
FURA = dict(arms=((-0.35, 0, -0.1), (-0.2, 0, 0.12)), head=(0.3, 0, 0.22), yaw=0.12)
OSU = dict(arms=((-1.25, 0, 0.3), (-1.25, 0, -0.35)), yaw=0.0)
cast('p', P, {'meza': dict(arms=((-1.35, 0, -0.35), (-0.2, 0, 0.12)), head=(0.12, 0, 0.1), yaw=0.0, eyes=True, item='neg'), 'meza2': dict(arms=((-1.35, 0, -0.35), (-0.2, 0, 0.12)), head=(0.05, 0, 0.0), yaw=0.0, mouth=True, item='neg'), 'nobi': dict(arms=((0, 0, -2.7), (0, 0, 2.7)), head=(-0.15, 0, 0), yaw=0.0, eyes=True, mouth=True, item='neg')}, items={'neg': (NEGUSE, 'head')})
cast('m', M, {'stand': 'stand', 'fura': dict(**FURA, eyes=True, item='kuma'), 'fura2': dict(**FURA, item='kuma', mouth=True), 'heiki': dict(arms=((-0.5, 0, -1.0), (-0.3, 0, 0.6)), head=(-0.05, 0, -0.06), yaw=-0.1, mouth=True, item='kuma'), 'osu': dict(**OSU, head=(0.25, 0, 0), item=['btn', 'kuma']), 'osu2': dict(**OSU, head=(0.38, 0, 0.18), eyes=True, item=['btn', 'kuma']), 'think': dict(base='think', yaw=0.0, item='kuma')}, items={'btn': BTN, 'kuma': (KUMA, 'head')})
cast('t', T, {'fura': dict(arms=((-0.9, 0, 0.1), (-0.2, 0, 0.12)), head=(0.3, 0, -0.22), yaw=-0.12, eyes=True, item=['can', 'kuma'])}, items={'can': CAN, 'kuma': (KUMA, 'head')})
cast('e', E8, {'osu': dict(**OSU, head=(0.12, 0, 0), item='btn', mouth=True)}, items={'btn': BTN})
cast('b', B, {'mune': dict(arms=((-1.2, 0, 0.6), (-0.2, 0, 0.5)), head=(-0.12, 0, 0), yaw=0.15, mouth=True), 'mune2': dict(arms=((-1.2, 0, 0.6), (-0.2, 0, 0.5)), head=(-0.06, 0, 0.05), yaw=0.15, eyes=True)})
if go('prop_meza'):          # 目覚まし時計（9時のかたち。文字なし）
    from blocky import M as BM, empty, box
    stage(); g = empty('meza'); g.rotation_euler = (R(90), 0, R(12))
    for r, d, y, z, c in ((0.62, 0.34, 0.86, 0, 'shoe:#d84a3a'), (0.52, 0.36, 0.86, 0.0, 'plain:#fbfaf2')):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=d); o = bpy.context.object; o.data.materials.append(BM(*c.split(':'))); o.parent = g; o.location = (0, y, z)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.24); o = bpy.context.object; o.scale = (1, 0.7, 1); o.rotation_euler = (0, 0, -sx * 0.5); o.data.materials.append(BM('gold', '#d8b040')); o.parent = g; o.location = (sx * 0.38, 1.5, 0)
        box(0.1, 0.3, 0.1, BM('shoe', '#3a3f48'), g, (sx * 0.4, 0.24, 0), 0.02)
    box(0.05, 0.36, 0.03, BM('plain', '#20242c'), g, (0, 1.02, 0.2), 0.01); box(0.28, 0.05, 0.03, BM('plain', '#20242c'), g, (0.12, 0.86, 0.2), 0.01); box(0.09, 0.09, 0.04, BM('shoe', '#d84a3a'), g, (0, 0.86, 0.2), 0.02)
    for q in range(12):
        a = q / 12 * 2 * PI; box(0.04, 0.04, 0.02, BM('plain', '#5a5e6a'), g, (math.sin(a) * 0.43, 0.86 + math.cos(a) * 0.43, 0.19), 0.005)
    kage(False); shoot('prop_meza')

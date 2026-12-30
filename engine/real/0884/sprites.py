"""0884（S308 タバコを、1日1本だけに減らしたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

O = dict(skin='#e8bc94', hair='#3a3430', shirt='#d8c8b0', pants='#33404f', tie=True)       # 減らしている会社員
J = dict(skin='#f1c9a5', hair='#5a3420', shirt='#7a9a8a', pants='#3a3a44', long=True, scale=0.96)     # 女性の喫煙者
H = dict(skin='#f5d3b5', hair='#8a857e', shirt='#f6f6f4', pants='#4a4a52', mustache=True)              # 研究の人
TB = [(0.018, 0.018, 0.11, 'plain:#f6f4ee', (0.0, 0.0, 0.13)), (0.0185, 0.0185, 0.04, 'plain:#c8843a', (0.0, 0.0, 0.06)), (0.02, 0.02, 0.016, 'emit:#ff5a20', (0.0, 0.0, 0.19))]
KAMI = [(0.3, 0.4, 0.05, 'plain:#fbfaf2', (0.2, 0.05, 0.16)), (0.302, 0.05, 0.052, 'plain:#3a6a9a', (0.2, 0.18, 0.16))]
cast('o', O, {'stand': 'stand', 'jiman': dict(arms=((-1.25, 0, -0.1), (-0.75, 0, 0.35)), head=(-0.12, 0, 0), yaw=0.15, mouth=True, item='tb'), 'odo': dict(arms=((-1.2, 0, -0.2), (-0.5, 0, 0.6)), item='tb', head=(-0.3, 0, 0), yaw=0.1, mouth=True, sweat=True), 'gaman': dict(arms=((-0.9, 0, 0.35), (-0.9, 0, -0.35)), head=(0.3, 0, 0), yaw=0.0, eyes=True, sweat=True), 'mune': dict(arms=((-1.0, 0, 0.55), (-0.2, 0, 0.1)), head=(0.3, 0, 0), yaw=0.0, eyes=True, mouth=True, sweat=True), 'yameru': dict(arms=((-1.5, 0, -0.35), (-1.5, 0, 0.35)), head=(-0.05, 0, 0), yaw=0.0, mouth=True), 'miage': dict(arms=((-2.6, 0, -0.35), (-2.6, 0, 0.35)), head=(-0.3, 0, 0), yaw=0.0, eyes=True, mouth=True, sweat=True)}, items={'tb': TB})
cast('j', J, {'mune': dict(arms=((-1.0, 0, 0.55), (-0.2, 0, 0.1)), head=(0.3, 0, 0), yaw=0.0, eyes=True, sweat=True)})
cast('h', H, {'yomu': dict(arms=((-1.3, 0, 0.1), (-1.3, 0, -0.1)), head=(0.25, 0, 0), yaw=0.2, item=['kami', 'me']), 'iu': dict(arms=((-2.2, 0, -0.2), (-0.4, 0, 0.3)), yaw=0.0, mouth=True, item='me'), 'odo': dict(base='odoroki', yaw=0.0, item='me')}, items={'kami': KAMI, 'me': (MEGANE, 'head')})
def hako(n):
    return [(0.62, 0.95, 0.3, 'plain:#f2f0ea', (0, 0.475, 0)), (0.625, 0.3, 0.305, 'shoe:#4a6a8a', (0, 0.4, 0)), (0.3, 0.09, 0.31, 'plain:#f2f0ea', (0, 0.4, 0)), (0.56, 0.02, 0.24, 'plain:#4a463e', (0, 0.955, 0))] + [(0.075, 0.22, 0.075, 'plain:#c8843a', ((-0.225 + i * 0.075) if n > 1 else 0.0, 1.03 + (i % 3) * 0.05, 0.05 - (i % 2) * 0.09)) for i in range(n)]
prop('prop_hako7', hako(7), rot=-18, shadow=False)
prop('prop_hako1', hako(1), rot=-18, shadow=False)
prop('prop_tabako', [(0.13, 1.1, 0.13, 'plain:#f6f4ee', (0, 1.05, 0)), (0.132, 0.42, 0.132, 'plain:#c8843a', (0, 0.3, 0)), (0.13, 0.07, 0.13, 'emit:#ff5a20', (0, 1.63, 0)), (0.12, 0.12, 0.12, 'cloth:#8a8a88', (0, 1.71, 0))], rot=-20, shadow=False)
prop('prop_kesu', [(0.13, 1.1, 0.13, 'plain:#f6f4ee', (0, 1.05, 0)), (0.132, 0.42, 0.132, 'plain:#c8843a', (0, 0.3, 0))], rot=-20, shadow=False)
import random
random.seed(3)
prop('prop_ronbun', [(0.9 + random.uniform(-0.02, 0.02), 0.05, 0.65, 'plain:' + ['#fbfaf2', '#efece0', '#f6f3ea'][i % 3], (random.uniform(-0.05, 0.05), 0.03 + i * 0.056, random.uniform(-0.03, 0.03))) for i in range(24)] + [(0.905, 0.012, 0.655, 'plain:#3a6a9a', (0, 0.06 + i * 0.28, 0)) for i in range(5)], rot=-25, shadow=False)

"""0887（S309 イヤホンの音を、ずっと大音量にしてたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

O = dict(skin='#f1c9a5', hair='#2a1c16', shirt='#e8e2d4', pants='#3a4a6a')                 # 大音量の若い会社員
IYA = [(0.05, 0.08, 0.08, 'shoe:#f4f4f2', (s * 0.225, 0.22, 0.03)) for s in (-1, 1)] + [(0.022, 0.13, 0.026, 'shoe:#f4f4f2', (s * 0.23, 0.13, 0.06)) for s in (-1, 1)]
KABAN = [(0.4, 0.3, 0.12, 'cloth:#3a3f4a', (0, -0.2, 0.0)), (0.2, 0.06, 0.03, 'cloth:#2a2e36', (0, -0.03, 0.0))]
I = 'iya'
cast('o', O, {'stand': 'stand', 'nori1': dict(arms=((-1.3, 0, -0.3), (-0.2, 0, 0.1)), head=(0.18, 0, 0.12), yaw=0.0, eyes=True, mouth=True, item=[I, 'ph']), 'nori2': dict(arms=((-1.3, 0, -0.3), (-0.2, 0, 0.1)), head=(-0.08, 0, -0.12), yaw=0.0, eyes=True, item=[I, 'ph']), 'itai': dict(arms=((-2.55, 0, -0.5), (-2.55, 0, 0.5)), head=(0.2, 0, 0), yaw=0.0, eyes=True, mouth=True, sweat=True, item=I), 'odo': dict(arms=((-1.3, 0, -0.3), (-0.7, 0, 0.7)), head=(-0.15, 0, 0), yaw=0.0, mouth=True, sweat=True, item=[I, 'ph']), 'miru': dict(base='phone', yaw=0.0, item=[I, 'ph']), 'nani': dict(arms=((-0.2, 0, 0), (-2.5, 0, 0.55)), head=(0.05, 0, -0.2), yaw=0.1, mouth=True), 'sage': dict(arms=((-1.3, 0, -0.3), (-0.2, 0, 0.1)), head=(0.05, 0, 0), yaw=0.0, mouth=True, item=[I, 'ph']), **aruki(yaw=0.55, item=[I, 'kb'])}, items={'iya': (IYA, 'head'), 'kb': (KABAN, 1)})
CR = [('p', dict(skin='#e8bc94', hair='#8a857e', shirt='#4a5262', pants='#2b3038', tie=True, belly=True)), ('q', dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#b88a9a', pants='#3a3a44', long=True, scale=0.96)), ('r', dict(skin='#d8a47c', hair='#15100e', shirt='#5a7a6a', pants='#33404f')), ('t', dict(skin='#f1c9a5', hair='#6a3a20', shirt='#8a94b8', pants='#2f3540', long=True, scale=0.95))]
for i, (k, v) in enumerate(CR):
    cast(k, v, {'tsuri': dict(arms=((-3.0, 0, 0.1), (-0.1, 0, 0)) if i % 2 else ((-0.1, 0, 0), (-3.0, 0, -0.1)), head=(0.2, 0, 0), yaw=[0.4, -0.35, 0.25, -0.5][i], eyes=i % 2 == 0), 'iya': dict(base='phone', yaw=[0.2, 0.0, 0.0, -0.1][i], item=['ph', 'iya'])}, items={'iya': (IYA, 'head')})
prop('prop_dryer', [(0.34, 0.34, 0.8, 'shoe:#d86a7a', (0, 1.1, 0.0)), (0.27, 0.27, 0.22, 'shoe:#2a2e38', (0, 1.1, 0.48)), (0.3, 0.3, 0.06, 'shoe:#2a2e38', (0, 1.1, -0.42)), (0.17, 0.75, 0.2, 'shoe:#d86a7a', (0, 0.62, -0.15)), (0.06, 0.16, 0.03, 'plain:#f4f2ea', (0, 0.78, -0.04)), (0.05, 0.3, 0.05, 'shoe:#2a2e38', (0, 0.12, -0.15))], rot=58, shadow=False)
prop('prop_iya', [(0.34, 0.42, 0.34, 'shoe:#f4f4f2', (0, 1.2, 0)), (0.2, 0.22, 0.2, 'shoe:#dcdcda', (0.2, 1.25, 0)), (0.13, 0.7, 0.13, 'shoe:#f4f4f2', (-0.06, 0.72, 0)), (0.132, 0.05, 0.132, 'shoe:#b8b8b6', (-0.06, 0.36, 0))], rot=-25, shadow=False)

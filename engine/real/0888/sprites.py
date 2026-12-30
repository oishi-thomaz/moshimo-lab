"""0888（S313 毎日1回のコンビニを、43年続けたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

from rooms7 import satsu_ie
from rooms5 import tsukamu, satsuyama
O = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#9ab8d8', pants='#2b3346', tie=True)       # 会社員
G = dict(O, hair='#a8a49c', shirt='#c8b8a0', mustache=True)                                # 65歳
Y = dict(O, shirt='#f2f2ee')                                                               # 22歳
C = dict(skin='#eec29c', hair='#4a2c1c', shirt='#f2f0ea', pants='#3a3a3a', apron='#7a5ab0')      # 店員
BAG = [(0.3, 0.34, 0.16, 'shoe:#f2f2f0', (0, -0.26, 0)), (0.05, 0.14, 0.02, 'shoe:#f2f2f0', (-0.09, -0.04, 0)), (0.05, 0.14, 0.02, 'shoe:#f2f2f0', (0.09, -0.04, 0))]
MIZ = [(0.085, 0.22, 0.085, 'eye:#a8d4ec', (0, 0.0, 0.12)), (0.087, 0.08, 0.087, 'plain:#f4f6f8', (0, 0.0, 0.12)), (0.045, 0.04, 0.045, 'shoe:#3a7ac8', (0, 0.13, 0.12))]
b = aruki(yaw=0.0, amp=0.7)
cast('o', O, {'stand': 'stand', **{k: dict(v, item='bag', mouth=k == 'walk1') for k, v in b.items()}, 'odo': dict(arms=((-0.9, 0, -0.7), (-0.1, 0, 0.12)), head=(-0.15, 0, 0), yaw=0.0, mouth=True, sweat=True, item='bag'), 'mizu': dict(arms=((-1.4, 0, 0.0), (-0.1, 0, 0.1)), yaw=0.1, mouth=True, item='miz'), 'chira': dict(arms=((-1.2, 0, 0.0), (-0.1, 0, 0.1)), head=(0.1, -0.7, 0.05), yaw=-0.2, item='miz'), 'hoshi': dict(arms=((-1.2, 0, 0.0), (-1.5, 0, 0.2)), head=(0.05, -0.5, 0.05), yaw=-0.4, mouth=True, item='miz'), 'think': dict(base='think', yaw=0.0), 'yoro': dict(base='guts', yaw=0.0)}, items={'bag': (BAG, 1), 'miz': MIZ})
cast('g', G, {'mae': dict(arms=((-0.2, 0, 0), (-0.1, 0, 0.12)), head=(0.15, 0, 0), yaw=0.0, item='bag'), 'odo': dict(arms=((-1.3, 0, -0.5), (-0.1, 0, 0.12)), head=(-0.12, 0, 0), yaw=0.0, mouth=True, sweat=True, item='bag')}, items={'bag': (BAG, 1)})
cast('y', Y, {'mae': dict(arms=((-0.2, 0, 0), (-0.1, 0, 0.12)), yaw=0.0, mouth=True, item='bag')}, items={'bag': (BAG, 1)})
cast('c', C, {'mae': dict(arms=((-0.9, 0, 0.3), (-0.9, 0, -0.3)), head=(0.08, 0, 0), yaw=0.0, mouth=True)})
if go('prop_ie'):
    stage(); tsukamu(satsu_ie, 1.15, rot=R(-22)); kage(False); shoot('prop_ie')
if go('prop_yama'):
    stage(); tsukamu(lambda: satsuyama(0, 0, 0, 5, 5, 8), 1.5, rot=R(-22)); kage(False); shoot('prop_yama')
KA = [(0.2 + (i % 3) * 0.03, 0.2, 0.2, 'cloth:' + ['#b8742e', '#a8621f', '#c8883e'][i % 3], (-0.24 + (i % 3) * 0.24, 0.78 + (i // 3) * 0.13, 0.1 - (i // 3) * 0.14)) for i in range(6)]
prop('prop_kara', [(0.8, 0.72, 0.5, 'plain:#f2ead8', (0, 0.36, 0)), (0.805, 0.2, 0.505, 'plain:#d8523a', (0, 0.36, 0))] + KA, rot=-22, shadow=False)
prop('prop_pc', [(1.3, 0.05, 0.85, 'shoe:#c8ccd2', (0, 0.05, 0)), (1.16, 0.01, 0.4, 'plain:#3a3f48', (0, 0.08, -0.12)), (0.36, 0.01, 0.2, 'plain:#a8acb2', (0, 0.08, 0.26)), (1.3, 0.85, 0.05, 'shoe:#c8ccd2', (0, 0.48, -0.44)), (1.2, 0.75, 0.02, 'emit:#5a9ae0', (0, 0.49, -0.41))], rot=-22, shadow=False)

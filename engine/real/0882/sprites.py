"""0882（S306 朝6時に起きて、深夜1時まで起きてたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

O = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#eef0f2', pants='#2b3346', tie=True)      # 夜ふかしの会社員
K = dict(skin='#e2b088', hair='#2a2220', shirt='#3a5a8a', pants='#33404f')                # 運送の仕事の人
G = dict(skin='#d8a47c', hair='#241c18', shirt='#6a7048', pants='#565c3c')                # 軍の人
H = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#f6f6f4', pants='#f0f0ee', long=True, scale=0.95)      # 研究の人
BTN = [(0.2, 0.05, 0.16, 'shoe:#2a2e38', (0.1, 0.0, 0.1)), (0.08, 0.05, 0.08, 'emit:#ff5a3a', (0.1, 0.04, 0.1))]
BAN = [(0.26, 0.34, 0.02, 'plain:#8a6a4a', (0.13, 0.02, 0.12)), (0.22, 0.28, 0.022, 'plain:#fbfaf2', (0.13, 0.01, 0.123))]
FU = dict(arms=((-0.35, 0, -0.75), (-0.2, 0, 0.8)), eyes=True, sweat=True)
cast('o', O, {'stand': 'stand', 'suma': dict(base='phone', yaw=0.0), 'suma2': dict(base='phone', head=(0.42, 0, 0.1), yaw=0.0, eyes=True), 'odo': dict(base='odoroki', yaw=0.0, sweat=True),
              'fura1': dict(**FU, legs=((0.1, 0, 0.12), (-0.18, 0, -0.1)), head=(0.15, 0, 0.28), yaw=0.15, mouth=True), 'fura2': dict(**FU, legs=((-0.2, 0, 0.1), (0.15, 0, -0.14)), head=(0.1, 0, -0.28), yaw=-0.15),
              'akubi': dict(arms=((-2.3, 0, -0.75), (-0.2, 0, 0.1)), head=(-0.25, 0, 0), yaw=0.0, eyes=True, mouth=True), 'btn': dict(arms=((-1.25, 0, 0.2), (-0.3, 0, 0.1)), head=(0.2, 0, 0), yaw=0.2, item='btn'), 'nemu': dict(arms=((-1.25, 0, 0.2), (-0.3, 0, 0.1)), head=(0.5, 0, 0.12), yaw=0.2, eyes=True, sweat=True, item='btn'),
              'asa': dict(arms=((-0.15, 0, 0), (-0.15, 0, 0)), head=(0.5, 0, 0.1), yaw=0.0, eyes=True, sweat=True)}, items={'btn': BTN})
cast('k', K, {'tachi': dict(arms=((-1.15, 0, 0.05), (-1.15, 0, -0.05)), yaw=0.1, mouth=True, item=['cap', 'hako']), 'mae': dict(yaw=0.0, item='cap')}, items={'cap': (CAP('#2a4a7a'), 'head'), 'hako': box_item()})
cast('g', G, {'keirei': dict(arms=((-2.55, 0, -0.75), (0, 0, 0)), yaw=-0.05, item='cap'), 'mae': dict(yaw=0.0, item='cap')}, items={'cap': (CAP('#565c3c'), 'head')})
cast('h', H, {'miru': dict(arms=((-1.3, 0, 0.1), (-1.3, 0, -0.2)), head=(0.15, 0, 0), yaw=0.4, item='ban'), 'iu': dict(arms=((-1.3, 0, 0.1), (-0.9, 0, 0.5)), yaw=0.3, mouth=True, item='ban')}, items={'ban': BAN})

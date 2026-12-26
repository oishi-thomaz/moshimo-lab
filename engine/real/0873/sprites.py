"""0873（S298 もしも通勤時間にも給料が出たら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

KBN = [(0.34, 0.24, 0.09, 'shoe:#3a2c24', (0.0, -0.12, 0.02)), (0.12, 0.03, 0.03, 'shoe:#2a1e18', (0.0, 0.02, 0.02))]
DEN = [(0.17, 0.24, 0.03, 'shoe:#3a3f48', (0.06, 0.05, 0.1)), (0.13, 0.05, 0.01, 'emit:#b8d8a8', (0.06, 0.12, 0.12))] + [(0.026, 0.022, 0.012, 'plain:#e8e8e4', (0.015 + i * 0.045, 0.05 - j * 0.04, 0.12)) for i in range(3) for j in range(3)]
PC = [(0.42, 0.28, 0.02, 'shoe:#8a8f98', (0.26, -0.05, 0.02)), (0.42, 0.02, 0.26, 'shoe:#a8adb6', (0.26, -0.2, 0.13)), (0.07, 0.025, 0.07, 'plain:#f2f2f0', (0.26, -0.205, 0.14))]
MUGI = [(0.1, 0.12, 0.1, 'plain:#f2f0ea', (0, 0.0, 0.12))]
K = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2c3a5a', pants='#26324c', tie=True)                   # 主役の会社員
A = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#c8a08a', pants='#4a4a54', long=True, scale=0.95)      # 会社員（女性）
B = dict(skin='#eec29c', hair='#8a857e', shirt='#6a6e76', pants='#3a3a44', belly=True, tie=True)       # 年上の会社員
C = dict(skin='#e8bc94', hair='#2a1c16', shirt='#4a6a5a', pants='#2f3540', scale=0.98)                 # 若い会社員
D = dict(skin='#f5d3b5', hair='#15100e', shirt='#e8e0d0', pants='#6a5a6a', long=True, scale=0.93)
Q = dict(skin='#eec29c', hair='#5a554e', shirt='#f2f2ee', pants='#3a3a44', bald=True, tie=True)        # 経理の部長
TSURI = ((0.0, 0, -2.75), (-0.3, 0, 0.05))
OSARE = ((-0.7, 0, 0.35), (-0.7, 0, -0.35))
cast('k', K, {'stand': 'stand', 'oshi': dict(arms=TSURI, head=(0.1, 0, 0.16), yaw=0.0, eyes=True, mouth=True, sweat=True), 'miru': dict(arms=TSURI, head=(-0.28, 0, 0.0), yaw=0.0, mouth=True), 'tukare': dict(arms=TSURI, head=(0.3, 0, 0.1), yaw=0.0, eyes=True), **aruki(yaw=0.5, item='kbn'), 'guts': dict(base='guts', yaw=0.0), 'think': dict(base='think', yaw=0.0)}, items={'kbn': KBN})
cast('a', A, {'oshi': dict(arms=OSARE, head=(0.1, 0.3, -0.15), yaw=0.25, eyes=True), 'miru': dict(arms=OSARE, head=(-0.25, 0, 0), yaw=0.2, mouth=True), **aruki(yaw=0.5, item='kbn'), 'odo': dict(base='odoroki', yaw=0.1)}, items={'kbn': KBN})
cast('b', B, {'oshi': dict(arms=TSURI, head=(0.15, -0.3, 0.12), yaw=-0.2, eyes=True, sweat=True), 'miru': dict(arms=TSURI, head=(-0.25, 0, 0), yaw=-0.15, mouth=True), **aruki(yaw=0.5, item='kbn')}, items={'kbn': KBN})
cast('c', C, {'oshi': dict(arms=OSARE, head=(0.2, 0, 0.2), yaw=-0.3, sweat=True, mouth=True), 'miru': dict(arms=OSARE, head=(-0.25, 0, 0), yaw=-0.2, mouth=True), 'odo': dict(base='odoroki', yaw=-0.1)})
cast('d', D, {'oshi': dict(arms=OSARE, head=(0.15, 0.2, -0.1), yaw=0.35, eyes=True, mouth=True), 'miru': dict(arms=OSARE, head=(-0.25, 0, 0), yaw=0.25, mouth=True)})
cast('q', Q, {'den1': dict(arms=((-1.3, 0, 0.2), (-1.5, 0, -0.35)), head=(0.32, 0, 0), yaw=0.0, item='den', sweat=True), 'den2': dict(arms=((-1.3, 0, 0.2), (-1.3, 0, -0.35)), head=(0.36, 0, 0.05), yaw=0.0, item='den', sweat=True, mouth=True), 'iu': dict(arms=((-1.35, 0, -0.1), (-1.35, 0, 0.1)), yaw=0.0, mouth=True, sweat=True), 'iu2': dict(arms=((-1.35, 0, -0.1), (-1.35, 0, 0.1)), head=(0.05, 0, 0), yaw=0.0, eyes=True, sweat=True), 'odo': dict(arms=((-2.4, 0, 0.35), (-2.4, 0, -0.35)), head=(0.15, 0, 0), yaw=0.0, mouth=True, sweat=True)}, items={'den': DEN})
cast('n', dict(K, shirt='#8aa8c8', pants='#5a5e6a', tie=False), {'pc': dict(arms=((-1.3, 0, 0.15), (-1.3, 0, -0.2)), legs=SIT, head=(0.1, 0, 0), yaw=0.0, mouth=True, item='pc'), 'mug': dict(arms=((-1.9, 0, -0.35), (-0.4, 0, 0.1)), legs=SIT, head=(-0.05, 0, 0), yaw=0.0, eyes=True, mouth=True, item='mug')}, items={'pc': PC, 'mug': MUGI})

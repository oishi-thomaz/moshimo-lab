"""0856 の人物（会社員の女性・となりの男性会社員・同僚の女性）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

W = dict(skin='#f5d3b5', hair='#2a1a14', shirt='#d8c8b0', pants='#3a4256', long=True)             # 主役の女性
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a6270', pants='#33363e', tie=True)               # となりの男性
U = dict(skin='#eec29c', hair='#5a3a24', shirt='#7a94b0', pants='#4a4a54', long=True, scale=0.96)   # 同僚の女性
ONAKA = ((-0.85, 0, 0.45), (-0.85, 0, -0.45))
cast('w', W, {
    'stand': 'stand',
    'ita1': dict(arms=ONAKA, head=(0.5, 0, 0.08), yaw=-0.1, eyes=True, sweat=True),                         # お腹を押さえてうつむく
    'ita2': dict(arms=ONAKA, head=(0.58, 0, -0.06), yaw=-0.1, eyes=True, sweat=True),
    'sukkiri': dict(arms=((-0.3, 0, -0.35), (-0.3, 0, 0.35)), head=(-0.15, 0, 0), yaw=-0.1, mouth=True),    # 背すじがのびる
    'type': dict(arms=((-1.1, 0, -0.1), (-1.1, 0, 0.1)), head=(0.15, 0, 0), yaw=-0.1, mouth=True),
    'gaman': dict(arms=((-1.1, 0, -0.1), (-0.85, 0, -0.45)), head=(0.4, 0, 0.1), yaw=-0.1, eyes=True, sweat=True),   # がまんして出勤
    'think': 'think', 'happy': 'happy', **aruki(-0.4, 0.8, mouth=True),
})
cast('m', M, {'phone': dict(base='phone', yaw=-0.35), 'kyoton': dict(arms=((-0.8, 0, -0.2), (-0.2, 0, 0.2)), head=(0.0, -0.45, 0.12), yaw=-0.35, item='ph'), 'think': 'think'})
cast('u', U, {'gaman': dict(arms=((-1.1, 0, -0.1), (-0.85, 0, -0.45)), head=(0.42, 0, -0.1), yaw=0.15, eyes=True, sweat=True), 'smile': dict(base='smile', yaw=0.2)})

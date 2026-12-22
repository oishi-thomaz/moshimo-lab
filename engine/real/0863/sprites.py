"""0863 の人物（会社員（夜の部屋着））。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

CAN = [(0.17, 0.09, 0.17, 'plain:#3a6a9a', (0, 0.0, 0.14)), (0.175, 0.015, 0.175, 'gold:#d8d8dc', (0, 0.05, 0.14)), (0.08, 0.035, 0.18, 'plain:#f2f0ea', (0, -0.005, 0.14))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#b8685a', pants='#3a3a44')
cast('m', M, {
    'stand': 'stand',
    'katamaru': dict(arms=((-1.35, 0, 0.05), (-0.7, 0, 0.1)), head=(0.05, 0, 0), yaw=0.0, item='hashi'),                                # 箸を持って かたまる
    'maru': dict(arms=((-1.5, 0, -0.1), (-0.7, 0, 0.6)), head=(-0.14, 0, 0), yaw=0.0, item='hashi', mouth=True),                         # パリッという音に目を丸くする
    'hone': dict(arms=((-1.0, 0, 0.12), (-1.0, 0, -0.12)), head=(0.45, 0, 0), yaw=0.0, item='hashi', sweat=True),                         # 骨をよける
    'taberu': dict(arms=((-1.95, 0, -0.5), (-0.7, 0, 0.0)), head=(-0.08, 0, 0), yaw=0.0, item='hashi', eyes=True, mouth=True),
    'can': dict(arms=((-1.5, 0, -0.15), (-0.5, 0, 0.2)), yaw=-0.1, item='can', mouth=True), 'think': 'think', 'guts': 'guts',
}, items={'hashi': HASHI, 'can': CAN}, warm=True)

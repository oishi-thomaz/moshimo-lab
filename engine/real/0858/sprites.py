"""0858 の人物（カフェの彼女と彼氏・トイレットペーパー）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

NOMI = [(0.09, 0.2, 0.09, 'plain:#b8743a', (0, 0.0, 0.11)), (0.095, 0.03, 0.095, 'plain:#f2efe6', (0, 0.105, 0.11)), (0.014, 0.18, 0.014, 'plain:#d84a4a', (0.01, 0.2, 0.09))]
FORK = [(0.018, 0.018, 0.2, 'gold:#d8d8dc', (0, 0.0, 0.1)), (0.07, 0.08, 0.05, 'plain:#f2d890', (0, -0.02, 0.2)), (0.072, 0.02, 0.052, 'plain:#fbf8f0', (0, 0.03, 0.2))]
TP = [(0.15, 0.17, 0.17, 'plain:#fbfaf6', (0, 0.0, 0.14)), (0.05, 0.172, 0.05, 'plain:#b09070', (0, 0.0, 0.14)), (0.15, 0.22, 0.012, 'plain:#fbfaf6', (0, -0.14, 0.22))]
G = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#e8a89a', pants='#5a5a6a', long=True, scale=0.95)      # 彼女
B = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#4a6a8a', pants='#3a3a44')                             # 彼氏
cast('g', G, {
    'stand': 'stand',
    'suto': dict(arms=((-1.72, 0, -0.42), (-0.7, 0, 0.1)), head=(0.05, 0, 0), yaw=0.35, item='nomi'),               # ストローをくわえて固まる
    'suto2': dict(arms=((-1.72, 0, -0.42), (-0.8, 0, 0.6)), head=(-0.08, 0.1, 0), yaw=0.35, item='nomi', sweat=True, mouth=True),
    'okoru': dict(arms=((-1.4, 0, -0.1), (-0.9, 0, 0.7)), head=(0.05, 0.3, 0), yaw=0.55, item='tp', mouth=True),
    'neru': dict(arms=((-0.3, 0, -1.9), (-0.2, 0, 0.9)), head=(0.0, 0, 0.35), yaw=0.0, eyes=True, mouth=True),    # 大の字の寝相
    'think': 'think', 'smile': dict(base='smile', yaw=0.35),
}, items={'nomi': NOMI, 'tp': TP})
cast('b', B, {
    'fork': dict(arms=((-1.3, 0, -0.05), (-0.7, 0, 0.1)), head=(0.05, -0.1, 0), yaw=-0.35, item='fork'),           # フォークを刺したまま固まる
    'fork2': dict(arms=((-1.3, 0, -0.05), (-0.8, 0, 0.6)), head=(-0.1, -0.1, 0), yaw=-0.35, item='fork', sweat=True, mouth=True),
    'okoru': dict(arms=((-0.9, 0, -0.7), (-2.0, 0, -0.1)), head=(0.05, -0.3, 0), yaw=-0.55, mouth=True),
    'neru': dict(arms=((-0.2, 0, -0.05), (-0.2, 0, 0.05)), head=(0.1, 0, -0.25), yaw=0.0, sweat=True),             # はじっこで起きている
    'think': 'think', 'smile': dict(base='smile', yaw=-0.35), 'hatena': dict(arms=((-0.7, 0, -0.9), (-0.7, 0, 0.9)), head=(0, -0.2, 0.15), yaw=-0.3, mouth=True),
}, items={'fork': FORK, 'tp': TP})

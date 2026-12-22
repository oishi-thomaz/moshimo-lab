"""0854 の人物（一人暮らしの会社員・同僚・実家の母）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#e8e8e4', pants='#2b3346', tie=True)                # 一人暮らしの会社員
N = dict(skin='#f5d3b5', hair='#5a3a24', shirt='#5a8a7a', pants='#3a3a44', long=True, scale=0.96)    # 同僚
H = dict(skin='#eec29c', hair='#a8a29a', shirt='#b08a9a', pants='#5a4a4a', apron='#f0e8d8', scale=0.95)   # 実家の母
cast('m', M, {
    'stand': 'stand',
    'bento': dict(arms=((-1.05, 0, 0.1), (-0.8, 0, -0.1)), head=(0.35, 0, 0), yaw=0.0, item='hashi'),               # だまってコンビニ弁当
    'odoroki': dict(arms=((-1.0, 0, -0.35), (-0.6, 0, 0.6)), head=(0.12, 0.25, 0), yaw=0.0, item='hashi', mouth=True),  # 着信に気づく
    'call': 'call', 'calls': dict(base='call', mouth=False), 'think': 'think',
    'warai': dict(base='call', arms=((-2.3, 0, -0.2), (-0.6, 0, 0.5)), head=(-0.15, 0, 0.1), eyes=True),
    'mug': dict(arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0, 0.1, 0), yaw=0.5, mouth=True, item='mug'),
    'yomu': dict(base='phone', mouth=True),
}, items={'hashi': HASHI, 'mug': MUG}, warm=True)
cast('n', N, {'mug': dict(arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0, -0.1, 0), yaw=-0.55, item='mug'), 'warai': dict(arms=((-1.3, 0, -0.1), (-0.6, 0, 0.3)), head=(-0.15, 0, 0), yaw=-0.55, mouth=True, item='mug', eyes=True)}, items={'mug': MUG})
cast('h', H, {'call': dict(base='call', yaw=0.2), 'warai': dict(base='call', yaw=0.2, arms=((-2.3, 0, -0.2), (-1.6, 0, 0.6)), head=(-0.12, 0, 0.1), eyes=True)}, warm=True)

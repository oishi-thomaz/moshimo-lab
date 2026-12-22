"""0860 の人物（コートの会社員・会議の同僚）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

NIGIRI = [(0.15, 0.12, 0.07, 'plain:#fbfaf4', (0, -0.01, 0.12)), (0.09, 0.07, 0.068, 'plain:#fbfaf4', (0, 0.07, 0.12)), (0.07, 0.07, 0.076, 'plain:#141a14', (0, -0.04, 0.12))]
ERI = [(0.5, 0.1, 0.3, 'cloth:#8a3a34', (0, 1.47, 0.0)), (0.12, 0.42, 0.04, 'cloth:#8a3a34', (0.13, 1.26, 0.165))]      # マフラー
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#6a5a46', pants='#2b3346')                          # コート（キャメル）の会社員
S = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#e8e8e4', pants='#2b3346', tie=True)                # 同じ人・会社ではワイシャツ
N = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#7a8aa8', pants='#3a3a44', long=True, scale=0.96)
cast('m', M, {
    'stand': dict(base='stand', item='eri'),
    'furikaeri': dict(arms=((-0.3, 0, -0.35), (-0.3, 0, 0.35)), head=(-0.12, 0.7, 0), yaw=-0.75, item='eri', mouth=True),     # においにつられて振り返る
    'nigiri': dict(arms=((-1.85, 0, -0.48), (-0.5, 0, 0.1)), head=(-0.05, 0, 0), yaw=-0.1, item=['eri', 'nigiri'], mouth=True),
    'nemui': dict(arms=((-1.3, 0, 0.05), (-0.3, 0, 0.1)), head=(0.22, 0, 0.15), yaw=-0.1, item=['eri', 'nigiri'], eyes=True),
    'ocha': dict(arms=((-1.35, 0, 0.32), (-1.35, 0, -0.32)), head=(-0.08, 0, 0), yaw=-0.1, item=['eri', 'mug'], eyes=True, mouth=True),
    'think': dict(base='think', item='eri'), 'guts': dict(base='guts', item='eri'), **aruki(-0.7, 0.9, item='eri', mouth=True),
}, items={'nigiri': NIGIRI, 'mug': MUG, 'eri': (ERI, 'body')})
cast('s', S, {'kaigi': dict(arms=((-1.2, 0, -0.1), (-0.8, 0, 0.2)), yaw=0.2, mouth=True), 'smile': 'smile'})
cast('n', N, {'unazuku': dict(arms=((-0.8, 0, 0.1), (-0.8, 0, -0.1)), head=(0.15, -0.2, 0), yaw=-0.3, mouth=True)})

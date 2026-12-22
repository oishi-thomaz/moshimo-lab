"""0855 の人物（配達員・パジャマの人・段ボール）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

D = dict(skin='#eec29c', hair='#1d1a19', shirt='#3f6f6a', pants='#2f3a44')      # 配達員（架空の制服・緑がかった灰色）
P = dict(skin='#f5d3b5', hair='#3a2418', shirt='#8fa8c8', pants='#8fa8c8', long=True, scale=0.95)      # パジャマの人
cast('d', D, {
    'stand': dict(base='stand', item='cap'),
    'osu': dict(arms=((-0.4, 0, -0.1), (-1.75, 0, 0.2)), head=(0, 0.35, 0), yaw=0.75, item='cap'),                       # インターホンを押しかける
    'tomaru': dict(arms=((-0.5, 0, -0.4), (-1.3, 0, 0.6)), head=(0.25, 0.25, 0), yaw=0.55, item='cap', mouth=True),       # 足もとの荷物に固まる
    'hako': dict(arms=((-1.0, 0, 0.08), (-1.0, 0, -0.08)), head=(0.05, 0, 0), yaw=-0.25, item=['cap', 'hako'], mouth=True),
    'happy': dict(base='happy', item='cap'), 'think': dict(base='think', item='cap'), 'back': dict(base='back', arms=((-1.0, 0, 0), (-1.0, 0, 0)), item='cap'),
}, items={'cap': (CAP('#2f4a48'), 'head'), 'hako': box_item()})
cast('p', P, {
    'hisomu': dict(arms=((-1.72, 0, -0.62), (-1.72, 0, 0.62)), head=(0.1, 0.2, 0), yaw=0.2, sweat=True),                      # 息をひそめる
    'guts': dict(base='guts'), 'think': 'think', 'hako': dict(arms=((-1.0, 0, 0.08), (-1.0, 0, -0.08)), head=(0.05, 0, 0), yaw=-0.2, item='hako', mouth=True),
}, items={'hako': box_item()})
prop('prop_box', [(1.1, 0.72, 0.8, '#c39a6a', (0, 0.36, 0)), (1.105, 0.012, 0.13, '#dcc092', (0, 0.722, 0)), (0.13, 0.2, 0.81, '#dcc092', (0, 0.625, 0)), (0.34, 0.24, 0.81, '#f4f2ec', (0.3, 0.3, 0.004)), (0.24, 0.02, 0.82, '#5a5e6a', (0.3, 0.36, 0.004)), (0.24, 0.02, 0.82, '#5a5e6a', (0.3, 0.3, 0.004))], rot=-14)

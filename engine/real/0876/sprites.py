"""0876（S296 3週間、ベッドから出なかったら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

Y = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#e8a83a', pants='#4a5a6a')                             # 20歳
YO = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#bcd4dc', pants='#a8c4cc')                            # 研究の服の20歳
OJ = dict(skin='#e8bc94', hair='#8a857e', shirt='#bcd4dc', pants='#a8c4cc')                            # 50歳になった
RUN = dict(skin='#e8bc94', hair='#8a857e', shirt='#d8523a', pants='#2f3540')                           # 運動する50歳
H = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#f6f6f4', pants='#f0f0ee', long=True, scale=0.95)      # 研究の人
BAN = [(0.26, 0.34, 0.02, 'plain:#8a6a4a', (0.13, 0.02, 0.12)), (0.22, 0.28, 0.022, 'plain:#fbfaf2', (0.13, 0.01, 0.123))]
YOBO = dict(arms=((-1.0, 0, 0.35), (0.35, 0, 0.25)), head=(0.35, 0, 0.05), yaw=0.35, eyes=True, sweat=True)
cast('y', Y, {'stand': 'stand', 'tobi': dict(arms=((0, 0, -2.6), (0, 0, 2.6)), legs=((-0.5, 0, 0), (0.5, 0, 0)), head=(-0.2, 0, 0), yaw=0.35, mouth=True, eyes=True), 'yobo1': dict(**YOBO, legs=((0.22, 0, 0), (-0.22, 0, 0))), 'yobo2': dict(**YOBO, legs=((-0.22, 0, 0), (0.22, 0, 0)), mouth=True), 'goro': dict(arms=((-2.7, 0, 0.75), (-2.7, 0, -0.75)), head=(0, 0, 0.05), yaw=0.0, eyes=True, mouth=True), 'phone': dict(base='phone', yaw=0.0), 'think': dict(base='think', yaw=0.0)}, items=None)
VAR = [('p', dict(hair='#1d1a19', skin='#f1c9a5')), ('q', dict(hair='#4a2c1c', skin='#f5d3b5', scale=0.96)), ('r', dict(hair='#6a3a20', skin='#e8bc94', scale=1.03)), ('s', dict(hair='#2a1c16', skin='#d8a47c')), ('t', dict(hair='#15100e', skin='#eec29c', scale=0.98))]
for k, v in VAR:
    cast(k, {**YO, **v}, {'waka': dict(arms=((-0.2, 0, -0.08), (-0.2, 0, 0.08)), yaw=0.0, mouth=k in 'prt'), **({'neru': dict(arms=((-0.35, 0, 0.1), (-0.35, 0, -0.1)), head=(-0.1, 0, 0.06), yaw=0.0, eyes=True), 'okiru': dict(arms=((-1.0, 0, -0.5), (-1.0, 0, 0.5)), head=(0.1, 0, 0), yaw=0.0, mouth=True, sweat=True)} if k == 'p' else {})})
GRAY = ['#8a857e', '#a8a49c', '#7a6a5e', '#5a554e', '#98948c']
for i, (k, v) in enumerate(VAR):
    cast('o' + k, {**OJ, **v, 'hair': GRAY[i], 'belly': k in 'qs', 'bald': k == 's', 'mustache': k == 't'}, {'toshi': dict(arms=((-0.2, 0, -0.08), (-0.2, 0, 0.08)), yaw=0.0, mouth=k in 'qs')})
    a, l = walk(1.57 if i % 2 else -1.57, 1.5)
    cast('u' + k, {**RUN, **v, 'hair': GRAY[i], 'shirt': ['#d8523a', '#3a7ac8', '#4a9a5a', '#e8a83a', '#8a5ab8'][i], 'bald': k == 's', 'mustache': k == 't'}, {'run1': dict(arms=((-1.2, 0, 0.1), (0.5, 0, -0.1)), legs=((0.6, 0, 0), (-0.75, 0, 0)), yaw=0.4, mouth=True), 'run2': dict(arms=((0.5, 0, 0.1), (-1.2, 0, -0.1)), legs=((-0.75, 0, 0), (0.6, 0, 0)), yaw=0.4, mouth=True), **({'guts': dict(base='guts', yaw=0.0)} if k == 'p' else {})})
cast('h', H, {'miru': dict(arms=((-1.3, 0, 0.1), (-1.3, 0, -0.2)), head=(0.15, 0, 0), yaw=0.4, item='ban'), 'dame': dict(arms=((-1.5, 0, -0.35), (-1.5, 0, 0.35)), yaw=0.35, mouth=True)}, items={'ban': BAN})

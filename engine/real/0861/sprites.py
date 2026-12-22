"""0861 の人物（洗面器のおじいちゃん・常連たち）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

OKE = [(0.38, 0.32, 0.14, 'plain:#c89a5e', (0.2, -0.02, 0.1)), (0.4, 0.34, 0.03, 'plain:#8a6236', (0.2, -0.02, 0.07)), (0.24, 0.24, 0.1, 'cloth:#f4f2ec', (0.24, -0.02, 0.2)), (0.08, 0.08, 0.2, 'plain:#6aa8c8', (0.07, -0.04, 0.24)), (0.05, 0.05, 0.04, 'plain:#f4f2ec', (0.07, -0.04, 0.36))]
G = dict(skin='#e8bf98', hair='#d8d4ce', shirt='#6a5a7a', pants='#4a4840', bald=True)                      # 主役のおじいちゃん
H = dict(skin='#eec29c', hair='#a8a49c', shirt='#4a6a5a', pants='#5a5048', belly=True, mustache=True)      # 常連
J = dict(skin='#f1c9a5', hair='#c0b8b0', shirt='#a86a6a', pants='#4a4a54', scale=0.92, long=False)         # 常連のおばあちゃん
KAKAE = ((-1.05, 0, 0.12), (-1.05, 0, -0.12))
cast('g', G, {
    'stand': 'stand',
    'oke': dict(arms=KAKAE, head=(-0.05, 0, 0), yaw=-0.1, item='oke', mouth=True),
    'bouzen': dict(arms=KAKAE, head=(-0.12, 0, 0), yaw=-0.1, item='oke', sweat=True, mouth=True),          # 空き地の前で立ちつくす
    'ushiro': dict(arms=KAKAE, head=(0.05, 0, 0), yaw=PI * 0.92, item='oke'),
    'think': 'think', 'sigh': dict(arms=((-0.8, 0, 0.1), (-0.8, 0, -0.1)), head=(0.35, 0, 0), yaw=0.0, eyes=True),
    'warai': dict(arms=((-0.8, 0, -0.3), (-1.5, 0, 0.2)), head=(-0.12, 0.2, 0), yaw=0.4, eyes=True, mouth=True),
}, items={'oke': OKE}, warm=True)
cast('h', H, {'sigh': dict(arms=((-0.8, 0, 0.1), (-0.8, 0, -0.1)), head=(0.35, 0, 0), yaw=0.0, eyes=True), 'warai': dict(arms=((-1.5, 0, -0.2), (-0.8, 0, 0.3)), head=(-0.12, -0.2, 0), yaw=-0.4, eyes=True, mouth=True)}, warm=True)
cast('j', J, {'warai': dict(arms=((-0.9, 0, 0.3), (-0.9, 0, -0.3)), head=(-0.08, 0, 0.1), yaw=0.0, eyes=True, mouth=True)}, warm=True)

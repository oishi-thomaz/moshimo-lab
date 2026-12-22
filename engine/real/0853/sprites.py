"""0853 の人物（おじいちゃん・スマホの高校生・パパ・ママ）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

RADIO = [(0.34, 0.2, 0.1, 'plain:#8a2f2a', (0.18, 0.02, 0.14)), (0.13, 0.13, 0.012, 'plain:#2a2a2c', (0.11, 0.02, 0.195)), (0.12, 0.05, 0.012, 'plain:#f0e8d0', (0.26, 0.05, 0.195)), (0.012, 0.26, 0.012, 'gold:#d8d8dc', (0.33, 0.22, 0.12))]
G = dict(skin='#e8bf98', hair='#d0ccc6', shirt='#5a6a4e', pants='#4a4840', mustache=True)            # おじいちゃん
K = dict(skin='#f5d3b5', hair='#241a16', shirt='#e07a5a', pants='#4a4a5a', long=True, scale=0.92)     # 高校生
P1 = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#4a5e80', pants='#3a3a44', belly=True)              # パパ
M1 = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#c8a0b0', pants='#4a4a5a', long=True, scale=0.95)    # ママ
cast('g', G, {
    'stand': 'stand',
    'mikan': dict(arms=((-1.35, 0, 0.05), (-0.5, 0, 0.1)), head=(-0.02, 0.1, 0), yaw=0.25, item='mikan', mouth=True),
    'katamaru': dict(arms=((-1.35, 0, 0.05), (-0.5, 0, 0.45)), head=(-0.14, 0.1, 0), yaw=0.25, item='mikan', mouth=True, sweat=True),
    'think': 'think',
    'radio': dict(arms=((-1.35, 0, 0.1), (-1.35, 0, -0.1)), head=(0.05, 0, 0), yaw=-0.1, item='radio', mouth=True),
    'phone': dict(base='phone', head=(0.35, 0, 0), yaw=0.25, sweat=True),
    'sigh': 'sigh',
}, items={'mikan': MIKAN, 'radio': RADIO}, warm=True)
cast('k', K, {'phone': dict(base='phone', yaw=-0.3), 'happy': dict(arms=((-1.3, 0, -0.3), (-2.6, 0, 0.3)), head=(-0.05, 0, 0), yaw=-0.3, mouth=True, item='ph')}, warm=True)
cast('p', P1, {'phone': dict(base='phone', yaw=0.15), 'happy': dict(arms=((-1.3, 0, -0.3), (-2.6, 0, 0.3)), head=(-0.05, 0, 0), yaw=0.15, mouth=True, item='ph')}, warm=True)
cast('m', M1, {'phone': dict(base='phone', yaw=-0.15)}, warm=True)

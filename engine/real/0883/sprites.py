"""0883（S310 もしも余った有給を、会社が買い取ったら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

O = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#8fb4dc', pants='#2b3346', tie=True)       # 若い会社員
N = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#f0e6d8', pants='#5a4a5e', long=True, skirt=True, scale=0.95)      # 同僚
S = dict(skin='#e8bc94', hair='#a8a49c', shirt='#3a3f52', pants='#2b2e3a', belly=True, tie=True, mustache=True)   # 社長
B = dict(skin='#eec29c', hair='#5a554e', shirt='#dcd6c8', pants='#3a3a44', belly=True, tie=True, bald=True)       # 部長
C = dict(skin='#f1c9a5', hair='#2a1c16', shirt='#f2f0ea', pants='#3a3a3a', apron='#3a5a4a')                       # 飲食の店員
KAMI = [(0.3, 0.38, 0.012, 'plain:#fbfaf2', (0.1, 0.06, 0.1)), (0.2, 0.035, 0.014, 'plain:#c8322e', (0.1, 0.17, 0.101)), (0.22, 0.012, 0.014, 'plain:#9a9a92', (0.1, 0.08, 0.101)), (0.22, 0.012, 0.014, 'plain:#9a9a92', (0.1, 0.03, 0.101)), (0.22, 0.012, 0.014, 'plain:#9a9a92', (0.1, -0.02, 0.101))]
SAT = [(0.2, 0.1, 0.09, 'plain:#c8b888', (0.08, 0.0, 0.1)), (0.045, 0.103, 0.093, 'plain:#f4f2ea', (0.08, 0.0, 0.1))]
cast('o', O, {'stand': 'stand', 'bikkuri': dict(base='odoroki', yaw=0.1), 'uke': dict(arms=((-1.5, 0, -0.1), (-1.5, 0, 0.1)), head=(-0.12, 0, 0), yaw=0.35, mouth=True), 'yoro': dict(base='happy', yaw=0.0), 'think': dict(base='think', yaw=0.0), 'hataraku': dict(arms=((-1.2, 0, 0.1), (-1.2, 0, -0.1)), head=(0.3, 0, 0), yaw=0.0, sweat=True), 'te': dict(arms=((-3.0, 0, -0.1), (-0.1, 0, 0.1)), yaw=0.0, mouth=True)})
cast('n', N, {'mae': dict(base='smile', yaw=0.0), 'te': dict(arms=((-0.1, 0, 0), (-3.0, 0, 0.1)), yaw=0.0, mouth=True), 'odo': dict(base='odoroki', yaw=-0.1)})
cast('s', S, {'ase': dict(arms=((-1.3, 0, 0.1), (-0.5, 0, 0.7)), yaw=-0.35, mouth=True, sweat=True, item='sat'), 'ase2': dict(arms=((-1.45, 0, 0.1), (-0.6, 0, 0.8)), head=(-0.08, 0, 0.05), yaw=-0.35, sweat=True, item='sat'), 'onegai': dict(arms=((-1.1, 0, 0.35), (-1.1, 0, -0.35)), head=(0.62, 0, 0), yaw=-0.3, eyes=True, mouth=True, sweat=True), 'onegai2': dict(arms=((-1.2, 0, 0.35), (-1.2, 0, -0.35)), head=(0.35, 0, 0), yaw=-0.3, eyes=True, sweat=True), 'mae': dict(arms=((-0.2, 0, -0.2), (-0.2, 0, 0.2)), yaw=0.0), 'sumashi': dict(arms=((-0.7, 0, 0.45), (-0.7, 0, -0.45)), head=(-0.12, 0, 0), yaw=0.0, eyes=True)}, items={'sat': SAT})
a = aruki(yaw=0.7, amp=0.7)
cast('b', B, {**{k: dict(v, arms=((-1.35, 0, 0.0), v['arms'][1]), item='kami', mouth=k in ('walk1', 'walk3')) for k, v in a.items()}, 'iu': dict(arms=((-1.4, 0, 0.0), (-0.5, 0, 0.7)), yaw=0.2, mouth=True, item='kami'), 'iu2': dict(arms=((-1.5, 0, 0.0), (-0.6, 0, 0.8)), head=(-0.06, 0, 0.06), yaw=0.2, item='kami')}, items={'kami': KAMI})
cast('c', C, {'isogu1': dict(arms=((-1.4, 0, 0.0), (-0.9, 0, 0.3)), head=(0.15, 0, 0.05), yaw=0.2, mouth=True, sweat=True), 'isogu2': dict(arms=((-0.9, 0, -0.3), (-1.4, 0, 0.0)), head=(0.15, 0, -0.05), yaw=-0.2, sweat=True)})

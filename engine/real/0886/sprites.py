"""0886（S311 もしも会社の接待代が、全部給料になったら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

S = dict(skin='#e8bc94', hair='#a8a49c', shirt='#2e3346', pants='#262a36', belly=True, tie=True, mustache=True)   # 社長
O = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#c8d8ea', pants='#2b3346', tie=True)       # 社員
N = dict(skin='#f5d3b5', hair='#3a2418', shirt='#f2f2ee', pants='#3a4050', tie=True, scale=0.94)      # 新人
W = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#d8b8a0', pants='#4a4a5e', long=True, skirt=True, scale=0.95)      # 社員
B = dict(skin='#d8a47c', hair='#5a554e', shirt='#a8b8a0', pants='#3a3a44')                 # 社員
RYO = [(0.17, 0.5, 0.008, 'plain:#fbfaf2', (0.05, 0.12, 0.1)), (0.1, 0.03, 0.01, 'plain:#3a3a3a', (0.05, 0.31, 0.101))] + [(0.13, 0.012, 0.01, 'plain:#8a8a84', (0.05, 0.24 - i * 0.045, 0.101)) for i in range(6)] + [(0.13, 0.03, 0.01, 'plain:#c8322e', (0.05, -0.08, 0.101))]
SAI = [(0.26, 0.17, 0.05, 'shoe:#5a2f1c', (0.06, 0.02, 0.1)), (0.262, 0.012, 0.052, 'gold:#d8b050', (0.06, 0.06, 0.1))]
FUK = [(0.26, 0.4, 0.05, 'plain:#c8a468', (0.16, 0.02, 0.12)), (0.262, 0.07, 0.052, 'plain:#b08a50', (0.16, 0.2, 0.12)), (0.16, 0.05, 0.054, 'plain:#fbfaf2', (0.16, 0.05, 0.12))]
cast('s', S, {'ryo': dict(arms=((-1.75, 0, -0.15), (-0.5, 0, 0.3)), head=(-0.1, 0, 0), yaw=0.15, mouth=True, item='ryo'), 'odo': dict(arms=((-1.7, 0, -0.35), (-0.7, 0, 0.8)), head=(-0.15, 0, 0), yaw=0.25, mouth=True, sweat=True), 'saifu': dict(arms=((-1.35, 0, 0.0), (-0.75, 0, 0.35)), head=(-0.12, 0, 0), yaw=0.0, mouth=True, item='sai'), 'iu': dict(arms=((-1.3, 0, 0.1), (-0.75, 0, 0.4)), yaw=0.25, mouth=True), 'iu2': dict(arms=((-1.5, 0, 0.0), (-0.75, 0, 0.4)), head=(-0.06, 0, 0.05), yaw=0.25), 'ase': dict(arms=((-2.4, 0, -0.5), (-0.3, 0, 0.1)), head=(0.15, 0, 0), yaw=0.25, sweat=True)}, items={'ryo': RYO, 'sai': SAI})
cast('o', O, {'stand': 'stand', 'fuku': dict(arms=((-1.4, 0, 0.1), (-1.4, 0, -0.1)), head=(-0.1, 0, 0), yaw=-0.2, mouth=True, item='fuk'), 'yoro': dict(arms=((-2.7, 0, -0.3), (-0.8, 0, 0.3)), head=(-0.15, 0, 0), yaw=0.0, mouth=True, item='fuk'), 'miru': dict(arms=((-1.2, 0, 0.1), (-0.2, 0, 0)), head=(0.35, 0, 0), yaw=0.0, item='fuk'), 'think': dict(base='think', yaw=0.0)}, items={'fuk': FUK})
cast('n', N, {'kiku': dict(arms=((-3.0, 0, -0.1), (-0.1, 0, 0.1)), yaw=-0.3, mouth=True), 'kiku2': dict(arms=((-2.85, 0, -0.1), (-0.1, 0, 0.1)), head=(0.03, 0, 0.06), yaw=-0.3), 'jito': dict(arms=((-0.1, 0, 0), (-0.1, 0, 0)), head=(0.08, 0, 0), yaw=-0.3), 'yoro': dict(arms=((-2.7, 0, -0.3), (-2.7, 0, 0.3)), head=(-0.15, 0, 0), yaw=0.0, mouth=True, item='fuk')}, items={'fuk': FUK})
cast('w', W, {'yoro': dict(arms=((-2.7, 0, -0.3), (-0.8, 0, 0.3)), head=(-0.15, 0, 0), yaw=0.0, mouth=True, item='fuk'), 'mae': dict(yaw=0.0)}, items={'fuk': FUK})
cast('b', B, {'yoro': dict(arms=((-2.7, 0, -0.3), (-2.7, 0, 0.3)), head=(-0.15, 0, 0), yaw=0.0, mouth=True, item='fuk'), 'mae': dict(yaw=0.0)}, items={'fuk': FUK})

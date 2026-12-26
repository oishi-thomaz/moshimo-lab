"""0875（S300 もしも未払いの残業代が、今日ぜんぶ振り込まれたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

K = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#dfe6ee', pants='#2b3346', tie=True)                   # 会社員
A = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#d8a8a0', pants='#4a4a54', long=True, scale=0.95)
C = dict(skin='#e8bc94', hair='#2a1c16', shirt='#7a9a8a', pants='#2f3540')
D = dict(skin='#eec29c', hair='#7a756e', shirt='#c8ccd0', pants='#3a3a44', belly=True, tie=True)
S = dict(skin='#eec29c', hair='#a8a49c', shirt='#2a2c34', pants='#2a2c34', belly=True, tie=True, mustache=True)   # 社長
SW = dict(S, skin='#c8ccd4')                                                                                       # 血の気が引いた社長
G = dict(skin='#f1c9a5', hair='#2a1c16', shirt='#3a4a6a', pants='#2f3a54', tie=True)                   # 国の調査の人
SHO = [(0.28, 0.36, 0.02, 'plain:#e8c88a', (0.14, 0.02, 0.12)), (0.2, 0.05, 0.022, 'plain:#fbfaf2', (0.14, 0.1, 0.12))]
FON = dict(arms=((-1.5, 0, -0.1), (-0.5, 0, 0.75)), item='ph', mouth=True)
for key, o, y in (('k', K, 0.0), ('a', A, 0.15), ('c', C, -0.15), ('d', D, 0.1)):
    ps = {'odo': dict(**FON, head=(0.22, 0, 0), yaw=y), 'ban': dict(base='happy', yaw=y)}
    if key == 'k':
        ps.update({'stand': 'stand', 'zan': dict(arms=((-1.2, 0, 0.1), (-1.2, 0, -0.1)), head=(0.35, 0, 0), yaw=0.0, eyes=True, sweat=True), 'think': dict(base='think', yaw=0.0), 'damaru': dict(arms=((-0.1, 0, 0.05), (-0.1, 0, -0.05)), head=(0.4, 0, 0), yaw=0.0, eyes=True), 'sodan': dict(arms=((-1.4, 0, -0.1), (-0.4, 0, 0.1)), yaw=0.55, mouth=True)})
    cast(key, o, ps)
cast('s', S, {'dosshi': dict(arms=((-0.8, 0, 0.45), (-0.8, 0, -0.45)), yaw=0.0, eyes=True), 'iu': dict(arms=((-1.45, 0, -0.1), (-0.5, 0, 0.3)), yaw=0.3, mouth=True), 'iu2': dict(arms=((-1.45, 0, -0.1), (-0.5, 0, 0.3)), head=(0.05, 0, 0), yaw=0.3, eyes=True)})
cast('w', SW, {'ao': dict(arms=((-0.9, 0, 0.35), (-0.9, 0, -0.35)), head=(0.2, 0, 0), yaw=0.0, mouth=True, sweat=True), 'atama': dict(arms=((-2.5, 0, -0.4), (-2.5, 0, 0.4)), head=(0.25, 0, 0), yaw=0.0, eyes=True, sweat=True, mouth=True)})
cast('g', G, {'kuru': dict(arms=((-1.35, 0, 0.0), (-0.3, 0, 0.1)), yaw=0.15, item='sho', mouth=True), 'kiku': dict(arms=((-1.2, 0, 0.2), (-1.2, 0, -0.2)), head=(0.15, 0, 0), yaw=-0.5, item='sho')}, items={'sho': SHO})

"""0878（S299 もしも会社の飲み会に、残業代が出たら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

JOC = [(0.13, 0.19, 0.13, 'shoe:#e0a030', (0.0, 0.03, 0.14)), (0.135, 0.045, 0.135, 'cloth:#fbfaf4', (0.0, 0.14, 0.14)), (0.03, 0.12, 0.03, 'shoe:#d8dce0', (-0.09, 0.03, 0.14))]
CHA = [(0.09, 0.15, 0.09, 'shoe:#7a4a1a', (0.0, 0.02, 0.13))]
B = dict(skin='#eec29c', hair='#8a857e', shirt='#e8e4da', pants='#3a3a44', belly=True, tie=True)       # 部長
N = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#dfe6ee', pants='#2b3346', tie=True)                   # 新人
A = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#c8a08a', pants='#4a4a54', long=True, scale=0.95)
C = dict(skin='#e8bc94', hair='#2a1c16', shirt='#7a9a8a', pants='#2f3540')
D = dict(skin='#f5d3b5', hair='#15100e', shirt='#a8b8d8', pants='#5a4a5a', long=True, scale=0.94)
E = dict(skin='#e8bc94', hair='#5a4030', shirt='#d8c88a', pants='#3a3f4a')
S = dict(skin='#eec29c', hair='#b8b4ac', shirt='#2a2c34', pants='#2a2c34', tie=True, mustache=True)    # 社長
NEK = [(0.46, 0.045, 0.44, 'cloth:#b23a3a', (0, 0.42, 0)), (0.05, 0.22, 0.03, 'cloth:#b23a3a', (0.24, 0.3, 0.1))]   # 頭にまいたネクタイ
cast('b', B, {'stand': 'stand', 'kanpai': dict(arms=((-2.7, 0, 0.1), (-0.5, 0, 0.6)), head=(-0.1, 0, 0), yaw=0.1, mouth=True, item='joc'), 'buyu': dict(arms=((-1.5, 0, -0.5), (-0.5, 0, 0.7)), head=(-0.08, 0, 0), yaw=0.2, mouth=True), 'buyu2': dict(arms=((-1.8, 0, -0.4), (-0.5, 0, 0.7)), head=(-0.02, 0, 0.05), yaw=0.2, eyes=True), 'iku': dict(arms=((-0.6, 0, -0.2), (0, 0, 2.6)), head=(-0.1, 0, 0), yaw=0.0, mouth=True, item='nek'), 'call': dict(base='call', yaw=0.0, item='phc', sweat=True), **aruki(yaw=0.35, item='nek', mouth=True)}, items={'joc': JOC, 'nek': (NEK, 'head')}, warm=True)
KIKU = dict(arms=((-0.9, 0, 0.35), (-0.9, 0, -0.35)), item='cha')
for key, o, y in (('n', N, -0.35), ('a', A, -0.3), ('c', C, -0.3), ('d', D, -0.35), ('e', E, -0.35)):
    ps = {'shin': dict(**KIKU, head=(0.2, 0, 0.06), yaw=y, eyes=True), 'kira': dict(arms=((-1.5, 0, 0.45), (-1.5, 0, -0.45)), head=(-0.05, 0, 0), yaw=y, mouth=True), **aruki(yaw=0.35, mouth=True)}
    if key == 'n':
        ps.update({'motto': dict(arms=((-2.6, 0, -0.15), (-0.6, 0, 0.1)), head=(-0.08, 0, 0), yaw=y, mouth=True), 'think': dict(base='think', yaw=0.0), 'kaeru': dict(arms=((-0.4, 0, -0.15), (0, 0, 2.5)), yaw=0.0, mouth=True, eyes=True)})
    if key in 'ace':
        ps['warau'] = dict(arms=((-1.5, 0, 0.1), (-0.4, 0, 0.2)), head=(-0.06, 0, 0), yaw=0.0, item='cha', eyes=True, mouth=True)
    cast(key, o, ps, items={'cha': CHA}, warm=True)
cast('s', S, {'call': dict(base='call', yaw=0.0), 'call2': dict(arms=((-2.3, 0, -0.2), (-1.4, 0, 0.1)), head=(0.05, 0, 0.08), yaw=0.0, item='phc', mouth=True)}, warm=True)

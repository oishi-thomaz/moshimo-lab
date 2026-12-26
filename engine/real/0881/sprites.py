"""0881（S305 もしもランチ代が、全部会社持ちだったら？ ／0870 の作り直し） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
import rooms5
from rooms4 import karaage_plate, onigiri

SAI = [(0.18, 0.1, 0.025, 'shoe:#4a2a1a', (0.0, 0.02, 0.08))]
ONI = [(0.13, 0.12, 0.07, 'cloth:#fbfaf4', (0, 0.02, 0.1)), (0.06, 0.06, 0.075, 'plain:#141c14', (0, -0.02, 0.1))]
PAN = [(0.2, 0.09, 0.09, 'cloth:#c88a4a', (0.05, 0.02, 0.1)), (0.14, 0.03, 0.092, 'cloth:#e8c080', (0.05, 0.06, 0.1))]
BAND = [(0.44, 0.1, 0.42, 'cloth:#f4f2ec', (0, 0.47, 0.0))]
K = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#dfe6ee', pants='#2b3346', tie=True)                    # 会社員
T = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#f2eee4', pants='#4a4a54', apron='#7a2a22', scale=0.96) # 定食屋の店員
DASU = ((-1.45, 0, 0.05), (-0.5, 0, 0.2))
cast('k', K, {
    'stand': 'stand', 'dasu': dict(arms=((-0.4, 0, -0.1), (-1.45, 0, -0.05)), yaw=0.75), 'odoroki': dict(arms=((-0.5, 0, -0.75), (-1.45, 0, 0.15)), head=(0.12, 0, 0), yaw=0.6, mouth=True, sweat=True),
    'onigiri': dict(arms=((-1.6, 0, 0.25), (-0.3, 0, 0.1)), head=(0.2, 0, 0), yaw=0.0, item='oni'), 'narabu': dict(arms=((-0.6, 0, -0.1), (-0.6, 0, 0.1)), head=(-0.05, 0, 0), yaw=0.7, mouth=True, eyes=True),
    'saifu': dict(arms=((-1.2, 0, 0.25), (-1.2, 0, -0.25)), head=(0.3, 0, 0), yaw=0.0, item='sai', sweat=True), 'think': dict(base='think', yaw=0.0), 'guts': dict(base='guts', yaw=0.1), 'hara': dict(arms=((-0.7, 0, 0.55), (-0.7, 0, -0.55)), head=(0.35, 0, 0), yaw=0.0, eyes=True),
    'pan': dict(arms=((-1.6, 0, 0.25), (-0.6, 0, 0.0)), legs=SIT, head=(0.22, 0, 0), yaw=0.0, item='pan'),
}, items={'sai': SAI, 'oni': ONI, 'pan': PAN})
cast('t', T, {'niko': dict(arms=((-0.8, 0, 0.1), (-0.8, 0, -0.1)), yaw=-0.25, item='band'), 'talk': dict(arms=((-1.45, 0, -0.1), (-0.6, 0, 0.1)), yaw=-0.3, item='band', mouth=True), 'talk2': dict(arms=((-1.45, 0, -0.1), (-0.6, 0, 0.1)), head=(0.05, 0, 0), yaw=-0.3, item='band', eyes=True, mouth=True)}, items={'band': (BAND, 'head')})
cast('a', dict(skin='#f5d3b5', hair='#2a1c16', shirt='#a8b8d8', pants='#4a4a5a', long=True, scale=0.95), {'narabu': dict(arms=((-0.6, 0, -0.1), (-0.6, 0, 0.1)), yaw=0.7, mouth=True), 'warai': dict(base='smile', yaw=0.2, eyes=True)})
cast('b', dict(skin='#eec29c', hair='#8a857e', shirt='#c8ccd0', pants='#3a3a44', belly=True, tie=True), {'narabu': dict(arms=((-0.6, 0, -0.1), (-0.6, 0, 0.1)), yaw=0.7), 'warai': dict(base='smile', yaw=-0.2, eyes=True)})
if go('prop_karaage'):
    stage(); rooms5.tsukamu(lambda: karaage_plate(0, 0, 0, 0.17), 3.4); kage(False); shoot('prop_karaage')
if go('prop_onigiri'):
    stage(); rooms5.tsukamu(lambda: onigiri(0, 0, 0, 1.0), 7.0); kage(False); shoot('prop_onigiri')
# 2026/12/26 作り直しで足した社長
DEN = [(0.17, 0.24, 0.03, 'shoe:#3a3f48', (0.06, 0.05, 0.1)), (0.13, 0.05, 0.01, 'emit:#b8d8a8', (0.06, 0.12, 0.12))]
cast('x', dict(skin='#eec29c', hair='#a8a49c', shirt='#2a2c34', pants='#2a2c34', belly=True, tie=True, mustache=True), {'den1': dict(arms=((-1.3, 0, 0.2), (-1.5, 0, -0.35)), head=(0.32, 0, 0), yaw=0.0, item='den', sweat=True), 'den2': dict(arms=((-1.3, 0, 0.2), (-1.3, 0, -0.35)), head=(0.36, 0, 0.05), yaw=0.0, item='den', sweat=True, mouth=True)}, items={'den': DEN})

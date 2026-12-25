"""0867（S283 もしも1か月、毎日5分 ため息をついたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

OMO = lambda s: [(0.34 * s, 0.3 * s, 0.3 * s, 'shoe:#6a6e76', (0, 0.15 * s, 0)), (0.27 * s, 0.09 * s, 0.24 * s, 'shoe:#7a7e86', (0, 0.33 * s, 0)), (0.06 * s, 0.14 * s, 0.07 * s, 'shoe:#5a5e66', (-0.08 * s, 0.43 * s, 0)), (0.06 * s, 0.14 * s, 0.07 * s, 'shoe:#5a5e66', (0.08 * s, 0.43 * s, 0)), (0.22 * s, 0.06 * s, 0.07 * s, 'shoe:#5a5e66', (0, 0.5 * s, 0))]
TAO = [(0.13, 0.42, 0.06, 'cloth:#f4f2ec', (-0.17, 1.28, 0.16)), (0.13, 0.42, 0.06, 'cloth:#f4f2ec', (0.17, 1.28, 0.16)), (0.5, 0.1, 0.12, 'cloth:#f4f2ec', (0, 1.49, -0.08))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#dfe6ee', pants='#2b3346', tie=True)                   # 会社員
MP = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a7a9a', pants='#4a5a6a')                             # 部屋着
W = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#d8a08a', pants='#6a5a5a', long=True, scale=0.95)       # 家族
K = dict(skin='#f5d3b5', hair='#2a1c16', shirt='#e8c84a', pants='#4a6a8a', scale=0.72)
HI = ((-0.75, 0, 0.12), (-0.75, 0, -0.12))
OMOI = dict(arms=HI, legs=SIT, head=(0.28, 0, 0), yaw=0.12)
HAA = dict(arms=((-0.45, 0, -0.35), (-0.45, 0, 0.35)), legs=SIT, head=(-0.18, 0, 0), eyes=True, mouth=True)
cast('m', M, {'stand': 'stand', 'omoi': dict(**OMOI, eyes=True), 'haa': dict(**HAA, yaw=0.12), 'niya': dict(arms=((-2.3, 0, -0.5), (-0.6, 0, 0.1)), legs=SIT, head=(0, 0, 0.06), yaw=0.12, mouth=True),
    'suu': dict(arms=((-0.5, 0, -0.55), (-0.5, 0, 0.55)), legs=SIT, head=(-0.12, 0, 0), yaw=0.12, eyes=True), 'akubi': dict(arms=((-2.35, 0, 0.35), (0, 0, 2.6)), legs=SIT, head=(-0.12, 0, 0.1), yaw=0.12, eyes=True, mouth=True), 'think': dict(base='think', yaw=0.0)}, warm=True)
cast('n', MP, {'furo': dict(arms=((-0.4, 0, -0.25), (-0.4, 0, 0.25)), head=(-0.18, 0, 0), yaw=0.0, eyes=True, mouth=True, item='tao'), 'furo2': dict(arms=((-0.4, 0, -0.45), (-0.4, 0, 0.45)), head=(-0.1, 0, 0), yaw=0.0, eyes=True, item='tao'), 'haa': dict(**HAA, yaw=0.12), 'suu': dict(arms=((-0.5, 0, -0.55), (-0.5, 0, 0.55)), legs=SIT, head=(-0.1, 0, 0), yaw=0.12, eyes=True)}, items={'tao': (TAO, 'body')}, warm=True)
cast('w', W, {'shinpai': dict(arms=((-1.0, 0, 0.3), (-1.7, 0, -0.1)), legs=SIT, head=(0.1, -0.5, -0.12), yaw=-0.5, mouth=True), 'haa': dict(**HAA, yaw=-0.1), 'suu': dict(arms=((-0.5, 0, -0.55), (-0.5, 0, 0.55)), legs=SIT, head=(-0.1, 0, 0), yaw=-0.1, eyes=True), 'niko': dict(arms=HI, legs=SIT, head=(0, -0.2, 0.05), yaw=-0.2, eyes=True, mouth=True)}, warm=True)
cast('k', K, {'haa': dict(**HAA, yaw=-0.15), 'suu': dict(arms=((-0.5, 0, -0.55), (-0.5, 0, 0.55)), legs=SIT, head=(-0.1, 0, 0), yaw=-0.15, eyes=True)}, warm=True)
prop('prop_omori', OMO(2.0), rot=-18, warm=True, shadow=False)

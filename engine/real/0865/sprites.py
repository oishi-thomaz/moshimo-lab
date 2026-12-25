"""0865（S282 もしも映画館の300席が全部満席だったら、1回の上映でいくら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

POP = [(0.24, 0.3, 0.2, 'plain:#c8322e', (0.17, 0.05, 0.16)), (0.05, 0.302, 0.202, 'plain:#f6f2ea', (0.12, 0.05, 0.16)), (0.05, 0.302, 0.202, 'plain:#f6f2ea', (0.24, 0.05, 0.16))] + \
      [(0.075, 0.075, 0.075, 'cloth:' + c, (0.17 + x, 0.22 + y, 0.16 + z)) for x, y, z, c in [(-0.08, 0, 0.05, '#f8e6a8'), (0, 0.01, 0.06, '#fbf0c8'), (0.08, 0, 0.05, '#f4dc90'), (-0.05, 0.05, 0, '#fbf0c8'), (0.04, 0.06, 0.01, '#f8e6a8'), (-0.08, 0, -0.05, '#f4dc90'), (0.08, 0.01, -0.05, '#fbf0c8'), (0, 0.03, -0.05, '#f8e6a8')]]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#dfe6ee', pants='#2b3346', tie=True)      # 仕事帰りの会社員
KA = ((-1.05, 0, 0.12), (-1.05, 0, -0.12))
cast('m', M, {
    'stand': 'stand',
    'ushiro': dict(arms=KA, head=(-0.08, 0, 0), yaw=PI * 0.94, item='pop'),
    'katamaru': dict(arms=KA, head=(-0.1, 0, 0), yaw=0.0, item='pop', mouth=True, sweat=True),
    'hidari': dict(arms=KA, head=(-0.08, -0.6, 0), yaw=-0.2, item='pop', mouth=True, sweat=True),
    'migi': dict(arms=KA, head=(-0.08, 0.6, 0), yaw=0.2, item='pop', mouth=True, sweat=True),
    'think': dict(base='think', yaw=0.0), 'taberu': dict(arms=((-1.05, 0, 0.12), (-2.0, 0, -0.55)), head=(0.05, 0, 0.06), yaw=-0.1, item='pop', eyes=True, mouth=True),
    'yubi': dict(arms=((-1.05, 0, 0.12), (0, 0, 2.1)), head=(-0.05, 0.2, 0), yaw=0.0, item='pop', mouth=True),
}, items={'pop': POP}, warm=True)

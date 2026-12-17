"""0838 の人物（20代の女性・同僚の女性・同僚の男）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

ONI = [(0.16, 0.14, 0.08, 'cloth:#f6f4ee', (0, 0.06, 0.08)), (0.1, 0.08, 0.085, 'cloth:#1a2a1a', (0, 0.01, 0.085))]
MUG = [(0.1, 0.12, 0.1, 'shoe:#d86a5a', (0, 0.04, 0.08))]
Y = dict(skin='#f5d3b5', hair='#3a2620', long=True, shirt='#f2f0ea', pants='#3a3e52', skirt=True)             # 20代の女性（白いブラウス）
C = dict(skin='#f1c9a5', hair='#6a4a32', long=True, shirt='#8a6a9a', pants='#3a3a44', scale=0.98)            # 同僚の女性
O = dict(skin='#eec3a0', hair='#2a2622', shirt='#4a6a8a', pants='#2b3346', tie=True)                         # 同僚の男
YN = ['y_stand', 'y_oni', 'y_bite', 'y_talk', 'y_think', 'y_look']
if go(*YN):
    stage(); p = Person('y', **Y); p.add_item('oni', ONI, arm=0)
    if go('y_stand'):
        p.show('oni', False); p.pose(yaw=-0.2); shoot('y_stand')
    if go('y_oni'):     # おにぎりを持って、言われかけて固まる
        p.show('oni', True); p.pose(arms=((-1.2, 0, -0.25), (0, 0, 0.1)), head=(0.05, 0.3, 0), yaw=-0.2); shoot('y_oni')
    if go('y_bite'):    # ほっとした顔で、ひと口かじる
        p.show('oni', True); p.eyes_closed(True); p.pose(arms=((-2.1, 0, -0.5), (0, 0, 0.1)), head=(-0.1, 0, 0), yaw=-0.2, mouth=True); shoot('y_bite'); p.eyes_closed(False)
    if go('y_talk'):    # 昨日のドラマの話
        p.show('oni', False); p.pose(arms=((-1.0, 0, -0.4), (-0.3, 0, 0.3)), head=(-0.05, 0, 0.05), yaw=-0.2, mouth=True); shoot('y_talk')
    if go('y_think'):
        p.show('oni', False); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('y_think')
    if go('y_look'):    # 体を見られて、うつむく
        p.show('oni', True); p.pose(arms=((-0.6, 0, -0.2), (-0.5, 0, 0.3)), head=(0.35, 0, 0), yaw=-0.2); shoot('y_look')
for key, opt in (('c', C), ('o', O)):
    names = [key + s for s in ('_stand', '_say', '_laugh')]
    if not go(*names):
        continue
    stage(); p = Person(key, **opt); p.add_item('mug', MUG, arm=1)
    if go(key + '_stand'):
        p.pose(arms=((0, 0, -0.1), (-0.9, 0, 0.2)), yaw=0.3); shoot(key + '_stand')
    if go(key + '_say'):    # 何か言いかける（体の向きは相手のほう）
        p.pose(arms=((-1.2, 0, -0.5), (-0.9, 0, 0.2)), head=(0, 0.2, 0), yaw=0.5, mouth=True); shoot(key + '_say')
    if go(key + '_laugh'):
        p.eyes_closed(True); p.pose(arms=((-0.6, 0, -0.6), (-0.9, 0, 0.2)), head=(-0.2, 0, 0), yaw=0.4, mouth=True); shoot(key + '_laugh'); p.eyes_closed(False)

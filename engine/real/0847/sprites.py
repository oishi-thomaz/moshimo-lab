"""0847 の人物（ジャージの会社員の男・友だちの女・友だちの男）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

RACKET = [(0.03, 0.3, 0.03, 'shoe:#2a2a30', (0, -0.1, 0.06)), (0.2, 0.26, 0.015, 'plain:#e8e8e4', (0, -0.38, 0.06)), (0.17, 0.22, 0.008, 'plain:#c8d0d8', (0, -0.38, 0.06))]
PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2a3e6a', pants='#2a3e6a')    # 紺のジャージ
F = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#c84a4a', pants='#3a3a44', long=True)   # 友だちの女（赤いジャージ）
G = dict(skin='#e8bf98', hair='#2a211c', shirt='#3a8a6a', pants='#3a3a44')    # 友だちの男（緑）
def person(key, opt, names, poses):
    if not go(*names):
        return
    stage(); p = Person(key, **opt); p.add_item('rk', RACKET, arm=0); p.add_item('ph', PH, arm=0); p.add_sweat()
    for nm, (rk, ph, sw, eyes, kw) in poses.items():
        if go(nm):
            p.show('rk', rk); p.show('ph', ph); p.show('sweat', sw); p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
SW1 = dict(arms=((-2.9, 0, -0.5), (-0.8, 0, 0.4)), legs=((-0.4, 0, 0), (0.3, 0, 0)), head=(-0.3, 0, 0))   # 振りかぶる
SW2 = dict(arms=((-1.2, 0, 0.3), (-0.4, 0, 0.3)), legs=((0.3, 0, 0), (-0.4, 0, 0)), head=(-0.05, 0, 0))   # 打つ
mp = {
    'm_stand': (False, False, False, False, dict(yaw=-0.2)),
    'm_jump': (True, False, False, False, dict(arms=((-3.0, 0, -0.3), (-1.0, 0, 0.6)), legs=((-0.9, 0, 0), (0.5, 0, 0)), head=(-0.4, 0, 0), yaw=-0.5, mouth=True)),   # 飛びつく
    'm_pant': (True, False, True, False, dict(arms=((-0.9, 0, -0.1), (-0.9, 0, 0.1)), head=(-0.3, 0, 0), yaw=-0.2, mouth=True)),     # 息を切らして笑う
    'm_thigh': (True, False, True, True, dict(arms=((-0.4, 0, 0.1), (-0.5, 0, -0.2)), legs=((-0.2, 0, 0), (0.1, 0, 0)), head=(0.35, 0, 0), yaw=-0.3, mouth=True)),   # 太ももがパンパン
    'm_sw1': (True, False, False, False, dict(yaw=0.7, mouth=True, **SW1)),
    'm_sw2': (True, False, False, False, dict(yaw=0.7, mouth=True, **SW2)),
    'm_laugh': (True, False, False, True, dict(arms=((-2.4, 0, -0.3), (-0.5, 0, 0.3)), head=(-0.25, 0, 0), yaw=-0.2, mouth=True)),
    'm_think': (False, False, False, False, dict(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)),
    'm_phone': (False, True, False, False, dict(arms=((-1.3, 0, -0.3), (-0.4, 0, 0.3)), head=(0.3, 0, 0), yaw=-0.2, mouth=True)),
    'm_happy': (True, False, False, False, dict(arms=((-2.9, 0, -0.3), (-2.7, 0, 0.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True)),
}
person('m', M, list(mp), mp)
fp = {
    'f_sw1': (True, False, False, False, dict(yaw=PI - 0.7, mouth=True, **SW1)),
    'f_sw2': (True, False, False, False, dict(yaw=PI - 0.7, mouth=True, **SW2)),
    'f_laugh': (True, False, False, True, dict(arms=((-2.4, 0, -0.3), (-0.5, 0, 0.3)), head=(-0.25, 0, 0), yaw=-0.4, mouth=True)),
}
person('f', F, list(fp), fp)
gp = {
    'g_laugh': (True, False, False, True, dict(arms=((-0.6, 0, -0.3), (-1.6, 0, 0.6)), head=(-0.25, 0, 0), yaw=0.4, mouth=True)),
}
person('g', G, list(gp), gp)

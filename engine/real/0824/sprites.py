"""0824 の人物（会社員の女性）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

IN = dict(skin='#f5d3b5', hair='#2a1c16', long=True, shirt='#3a4a6a', pants='#3a3a44', skirt=True, scale=0.95)   # 紺のカーディガン
OUTF = dict(IN, shirt='#c49a6a')                                                                                    # ベージュのコート
if go('w_stand', 'w_sun1', 'w_sun2', 'w_screen', 'w_think', 'w_happy'):
    stage(); p = Person('w', **IN)
    if go('w_stand'):
        p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), yaw=-0.25); shoot('w_stand')
    for i, h in enumerate((-0.25, -0.35)):   # 光に顔を向けて目をつぶる
        nm = 'w_sun%d' % (i + 1)
        if go(nm):
            p.eyes_closed(True); p.pose(arms=((-0.2, 0, -0.45), (-0.2, 0, 0.45)), head=(h, 0.3, 0), yaw=-0.5, mouth=bool(i)); shoot(nm); p.eyes_closed(False)
    if go('w_screen'):     # 暗くなった画面を見つめる
        p.pose(arms=((-0.9, 0, -0.2), (-0.9, 0, 0.2)), head=(0.25, 0, 0), yaw=0.6); shoot('w_screen')
    if go('w_think'):
        p.pose(arms=((-2.2, 0, -0.75), (-0.5, 0, 0.6)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('w_think')
    if go('w_happy'):
        p.pose(arms=((-2.7, 0, -0.3), (-2.7, 0, 0.3)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True); shoot('w_happy')
names = ['w_cwalk%d' % i for i in range(1, 5)] + ['w_csit1', 'w_csit2', 'w_cstand', 'w_curtain']
if go(*names):
    stage(); p = Person('w', **OUTF)
    for i in range(4):
        nm = 'w_cwalk%d' % (i + 1)
        if go(nm):
            a, l = walk(i * PI / 2); p.pose(arms=a, legs=l, yaw=-1.3); shoot(nm)
    for i in range(2):                      # ベンチに座って日を浴びる
        nm = 'w_csit%d' % (i + 1)
        if go(nm):
            p.eyes_closed(not i); p.pose(arms=((-0.35, 0, -0.2), (-0.35, 0, 0.2)), legs=((-1.45, 0, 0.05), (-1.45, 0, -0.05)), head=(-0.3 if not i else -0.05, 0, 0), yaw=-0.2, mouth=bool(i)); shoot(nm); p.eyes_closed(False)
    if go('w_cstand'):
        p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), yaw=-0.25, head=(-0.2, 0, 0), mouth=True); shoot('w_cstand')
    if go('w_curtain'):                     # カーテンを開ける（両手を広げる）
        p.pose(arms=((-1.6, 0, -1.0), (-1.6, 0, 1.0)), head=(-0.1, 0, 0), yaw=0.2, mouth=True); shoot('w_curtain')

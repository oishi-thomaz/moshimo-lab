"""0846 の人物（子どもたち・ママ）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

BENTO = [(0.3, 0.1, 0.2, 'plain:#2a2a30', (0, -0.05, 0.18)), (0.26, 0.02, 0.16, 'plain:#e8d8b0', (0, 0.01, 0.18)), (0.07, 0.04, 0.06, 'plain:#c87a30', (0.06, 0.03, 0.2))]
CAR = [(0.22, 0.1, 0.12, 'plain:#3a7ad0', (0, -0.04, 0.14)), (0.12, 0.07, 0.11, 'plain:#9cc8ff', (0, 0.04, 0.14))]
SIT = ((-1.45, 0, 0.08), (-1.45, 0, -0.08))
A = dict(skin='#f1c9a5', hair='#3a2418', shirt='#f0e6d8', pants='#5a6a8a', long=True)   # ママ（基準の立ち姿）
KIDS = {   # きょうだいの子どもたち（シートに座る）
    'k1': dict(skin='#f5d3b5', hair='#2a1a10', shirt='#e07a3a', pants='#3a4a6a', scale=0.66),      # 主役の男の子
    'k2': dict(skin='#f5d3b5', hair='#3a2418', shirt='#e8a0b8', pants='#5a5a6a', long=True, scale=0.6),
    'k3': dict(skin='#e8bf98', hair='#1d1a19', shirt='#5a9a5a', pants='#3a3a4a', scale=0.72),
    'k4': dict(skin='#f5d3b5', hair='#1d1a19', shirt='#4a7ac0', pants='#3a3a4a', scale=0.62),
    'k5': dict(skin='#f1c9a5', hair='#4a2c1c', shirt='#f0d060', pants='#6a4a3a', long=True, scale=0.7),
    'k6': dict(skin='#e8bf98', hair='#2a1a10', shirt='#c84a4a', pants='#3a4a6a', scale=0.64),
}
if go('a_stand', 'a_think', 'a_happy'):
    stage(); a = Person('a', **A)
    if go('a_stand'):
        a.pose(yaw=-0.2); shoot('a_stand')
    if go('a_think'):
        a.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('a_think')
    if go('a_happy'):
        a.pose(arms=((-1.9, 0, -0.5), (-0.2, 0, 0.2)), head=(-0.15, 0, 0), yaw=-0.25, mouth=True); shoot('a_happy')
for key, opt in KIDS.items():
    nm = key + '_sit'
    names = [nm] + (['k1_grab', 'k1_alone', 'k1_toy', 'k1_run1', 'k1_run2', 'k1_happy'] if key == 'k1' else []) + (['k3_run1', 'k3_run2'] if key == 'k3' else [])
    if not go(*names):
        continue
    stage(); k = Person(key, **opt); k.add_item('bento', BENTO, arm=0); k.add_item('car', CAR, arm=0)
    def st(b=False, c=False):
        k.show('bento', b); k.show('car', c)
    if go(nm):
        st(); k.pose(arms=((-0.6, 0, -0.2), (-0.5, 0, 0.2)), legs=SIT, head=(0, 0, 0.1 if key in ('k2', 'k5') else -0.08), yaw=(0.3 if key in ('k2', 'k4', 'k6') else -0.3), mouth=key in ('k3', 'k6')); shoot(nm)
    if key == 'k1':
        if go('k1_grab'):    # 唐揚げの取り合い
            st(b=True); k.pose(arms=((-1.2, 0, 0.2), (-1.5, 0, 0.5)), legs=SIT, head=(0.1, 0.3, 0), yaw=0.4, mouth=True); shoot('k1_grab')
        if go('k1_alone'):   # ひとりでお弁当を抱えて きょとん
            st(b=True); k.pose(arms=((-1.0, 0, 0.35), (-1.0, 0, -0.35)), legs=SIT, head=(-0.1, 0, 0.2), yaw=-0.1); shoot('k1_alone')
        if go('k1_toy'):     # ひとりでおもちゃ
            st(c=True); k.pose(arms=((-1.2, 0, 0.2), (-0.4, 0, 0.2)), legs=SIT, head=(0.35, 0, 0), yaw=-0.3, mouth=True); shoot('k1_toy')
        for i in range(2):
            if go('k1_run%d' % (i + 1)):
                st(); a2, l2 = walk(i * PI + PI / 2, 1.5); k.pose(arms=a2, legs=l2, yaw=0.8, mouth=True); shoot('k1_run%d' % (i + 1))
        if go('k1_happy'):
            st(); k.pose(arms=((-2.7, 0, -0.4), (-2.7, 0, 0.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('k1_happy')
    if key == 'k3':
        for i in range(2):
            if go('k3_run%d' % (i + 1)):
                st(); a2, l2 = walk(i * PI + PI / 2, 1.5); k.pose(arms=a2, legs=l2, yaw=0.8, mouth=True); shoot('k3_run%d' % (i + 1))

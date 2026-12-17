"""0831 の人物（通勤の会社員の男・OL・学生・年配の会社員）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

RUCK_B = [(0.44, 0.52, 0.22, 'cloth:#2a2c34', (0, 1.15, -0.27)), (0.36, 0.2, 0.06, 'cloth:#3a3c46', (0, 1.0, -0.4))]
RUCK_F = [(0.44, 0.52, 0.22, 'cloth:#2a2c34', (0, 1.08, 0.3)), (0.36, 0.2, 0.06, 'cloth:#3a3c46', (0, 0.95, 0.43))]
BOOK = [(0.3, 0.22, 0.04, 'cloth:#c84a3a', (0, 0.05, 0.12)), (0.28, 0.2, 0.03, 'plain:#f4f0e6', (0, 0.05, 0.145))]
SIT = ((-1.45, 0, 0.05), (-1.45, 0, -0.05))
def seat(on):   # 座る絵は影を座面の高さで受ける（床に落ちた影で浮いて見えないように）
    import bpy
    bpy.data.objects['floor'].location.z = 0.74 if on else 0.0
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#3a4a6a', pants='#2b3346', tie=True)                         # 会社員の男（紺のスーツ）
OTHERS = {
    'f': dict(skin='#f5d3b5', hair='#4a3022', long=True, shirt='#c8b8a8', pants='#3a3a4a', skirt=True, scale=0.95),  # OL
    's': dict(skin='#f1c9a5', hair='#2a2220', shirt='#2a2e3a', pants='#2a2e3a', scale=0.93),                       # 学生（学ラン）
    'o': dict(skin='#eec3a0', hair='#9a9a9a', shirt='#5a5a60', pants='#3b3f4a', belly=True, tie=True),             # 年配の会社員
}
NAMES = ['m_stand', 'm_squish', 'm_sit', 'm_ruckf', 'm_ruck', 'm_read', 'm_happy', 'm_think', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4']
if go(*NAMES):
    stage(); p = Person('m', **M)
    p.add_item('rb', RUCK_B, body=True); p.add_item('rf', RUCK_F, body=True); p.add_item('book', BOOK, arm=0); p.add_sweat()
    def st(rb=False, rf=False, bk=False, sw=False):
        p.show('rb', rb); p.show('rf', rf); p.show('book', bk); p.show('sweat', sw)
    if go('m_stand'):
        st(rb=True); p.pose(yaw=-0.2); shoot('m_stand')
    if go('m_squish'):   # ドアに顔を押しつけられて、ぽかん
        st(rf=True, sw=True); p.pose(arms=((-1.7, 0, -0.5), (-1.7, 0, 0.5)), head=(-0.15, 0, 0.15), yaw=-0.2, mouth=True); shoot('m_squish')
    if go('m_sit'):      # 座席にすとんと座る
        seat(True); st(rb=True); p.pose(arms=((-0.3, 0, -0.3), (-0.3, 0, 0.3)), legs=SIT, head=(-0.1, 0, 0), yaw=-0.15, mouth=True); shoot('m_sit'); seat(False)
    if go('m_ruckf'):    # リュックを前に抱える
        st(rf=True, sw=True); p.pose(arms=((-0.9, 0, -0.2), (-0.9, 0, 0.2)), head=(0.2, 0, 0), yaw=-0.2); shoot('m_ruckf')
    if go('m_ruck'):     # リュックは背中のまま、のびのび
        st(rb=True); p.pose(arms=((0, 0, -0.5), (0, 0, 0.5)), head=(-0.1, 0, 0), yaw=-0.2, mouth=True); shoot('m_ruck')
    if go('m_read'):     # 座って本を開く
        seat(True); st(rb=True, bk=True); p.pose(arms=((-1.2, 0, -0.25), (-1.1, 0, 0.3)), legs=SIT, head=(0.35, 0, 0), yaw=-0.15); shoot('m_read'); seat(False)
    if go('m_happy'):
        st(rb=True); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
    if go('m_think'):
        st(rb=True); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
    for i in range(4):
        nm = 'm_walk%d' % (i + 1)
        if go(nm):
            st(rb=True); a, l = walk(i * PI / 2, 0.7); p.pose(arms=a, legs=l, yaw=PI * 0.88 + 0.25); shoot(nm)
for key, opt in OTHERS.items():
    names = [key + '_stand', key + '_squish', key + '_sit']
    if not go(*names):
        continue
    stage(); p = Person(key, **opt); p.add_sweat()
    if go(key + '_stand'):
        p.show('sweat', False); p.pose(arms=((-2.9, 0, -0.1), (0, 0, 0.1)), yaw=-0.2); shoot(key + '_stand')   # つり革を持つ
    if go(key + '_squish'):
        p.show('sweat', True); p.pose(arms=((-2.9, 0, -0.1), (-0.6, 0, 0.3)), head=(0.15, 0.3, 0), yaw=-0.2, mouth=True); shoot(key + '_squish')
    if go(key + '_sit'):
        seat(True); p.show('sweat', False); p.pose(arms=((-0.3, 0, -0.3), (-0.3, 0, 0.3)), legs=SIT, head=(0.1, 0, 0), yaw=-0.15); shoot(key + '_sit'); seat(False)

"""0835 の人物（子どもを抱っこしたママ・バス停の人たち）とチャイルドシート。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

# 抱っこした子ども（胸の前に小さな体と頭）
KID = [(0.3, 0.36, 0.22, 'cloth:#f0c040', (0, 1.12, 0.28)), (0.26, 0.26, 0.24, 'skin:#f5d3b5', (0, 1.42, 0.3)), (0.27, 0.08, 0.25, 'hair:#2a1a10', (0, 1.56, 0.3)),
       (0.04, 0.05, 0.01, 'eye:#121212', (-0.05, 1.44, 0.425)), (0.04, 0.05, 0.01, 'eye:#121212', (0.05, 1.44, 0.425))]
BAG = [(0.3, 0.34, 0.16, 'cloth:#f2f2ee', (0, -0.2, 0.02)), (0.1, 0.12, 0.08, 'cloth:#7ab04a', (0.06, 0.02, 0.02)), (0.08, 0.1, 0.08, 'cloth:#e07a3a', (-0.06, 0.01, 0.02))]
M = dict(skin='#f5d3b5', hair='#4a3022', long=True, shirt='#7a9a8a', pants='#3a3a4a')   # ママ
NAMES = ['m_stand', 'm_hold', 'm_sweat', 'm_happy', 'm_think', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4']
if go(*NAMES):
    stage(); p = Person('m', **M); p.add_item('kid', KID, body=True); p.add_item('bag0', BAG, arm=0); p.add_item('bag1', BAG, arm=1); p.add_sweat()
    def st(kid=False, bags=False, sw=False):
        p.show('kid', kid); p.show('bag0', bags); p.show('bag1', bags); p.show('sweat', sw)
    HOLD = ((-0.5, 0, -0.25), (-0.5, 0, 0.25))
    if go('m_stand'):
        st(); p.pose(yaw=-0.2); shoot('m_stand')
    if go('m_hold'):      # 子どもを抱っこして、両手に買い物袋。固まる
        st(True, True); p.pose(arms=HOLD, head=(-0.1, 0, 0), yaw=-0.15, mouth=True); shoot('m_hold')
    if go('m_sweat'):     # 行けない…
        st(True, True, True); p.pose(arms=HOLD, head=(0.25, 0.3, 0), yaw=-0.15); shoot('m_sweat')
    if go('m_happy'):
        st(); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
    if go('m_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
    for i in range(4):
        nm = 'm_walk%d' % (i + 1)
        if go(nm):
            st(bags=True); a, l = walk(i * PI / 2, 0.8); p.pose(arms=a, legs=l, yaw=-0.4, mouth=True); shoot(nm)
OTHERS = {
    'o': dict(skin='#eec3a0', hair='#c8c8c8', shirt='#6a5a48', pants='#3b3f4a', belly=True, scale=0.97),       # おじいさん
    'w': dict(skin='#f1c9a5', hair='#b8b0a8', long=True, shirt='#8a6a8a', pants='#4a4a5a', skirt=True, scale=0.92),  # おばあさん
    's': dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2a2e3a', pants='#2a2e3a', scale=0.9),                      # 学生
}
for key, opt in OTHERS.items():
    if not go(key + '_stand', key + '_wait'):
        continue
    stage(); p = Person(key, **opt); p.add_item('bag', BAG, arm=1)
    if go(key + '_stand'):
        p.pose(yaw=-0.3); shoot(key + '_stand')
    if go(key + '_wait'):   # 時刻表をのぞく・待つ
        p.pose(arms=((-0.2, 0, -0.1), (0, 0, 0.1)), head=(0.1, -0.5, 0), yaw=0.6); shoot(key + '_wait')
if go('prop_seat'):    # 地面に残ったチャイルドシート（大きく撮る）
    import bpy
    from blocky import M as BM, empty, box
    stage()
    g = empty('seat'); g.rotation_euler = (R(90), 0, R(-25))
    c = BM('cloth', '#3a3a44'); c2 = BM('cloth', '#e07a3a')
    box(0.56, 0.16, 0.56, c, g, (0, 0.08, 0), 0.06)
    box(0.56, 0.8, 0.16, c, g, (0, 0.5, -0.22), 0.06)
    for s in (-1, 1):
        box(0.1, 0.4, 0.5, c, g, (s * 0.28, 0.3, 0), 0.04)
    box(0.42, 0.06, 0.4, c2, g, (0, 0.19, 0.02), 0.03)
    box(0.36, 0.5, 0.06, c2, g, (0, 0.5, -0.13), 0.03)
    shoot('prop_seat')

"""0833 の人物（寝ぐせのパジャマの会社員・スーツの同じ人）と、寝だめ用に積んだ枕と毛布。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

NEGUSE = [(0.06, 0.16, 0.06, 'hair:#1d1a19', (0.1, 0.62, 0.0)), (0.05, 0.14, 0.05, 'hair:#1d1a19', (-0.08, 0.6, 0.08)), (0.05, 0.12, 0.05, 'hair:#1d1a19', (0.0, 0.6, -0.12))]
BAG = [(0.36, 0.26, 0.1, 'shoe:#2a2a2e', (0, -0.15, 0.05)), (0.03, 0.14, 0.03, 'shoe:#2a2a2e', (0, 0.05, 0.05))]
PJ = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#8aa86f', pants='#8aa86f')          # 緑のパジャマ
SUIT = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2e3a52', pants='#2b3346', tie=True)  # 紺のスーツ
NAMES = ['m_stand', 'm_sleep', 'm_jump', 'm_heavy', 'm_yawn', 'm_stretch', 'm_think']
if go(*NAMES):
    stage(warm=True); p = Person('m', **PJ); p.add_item('neguse', NEGUSE, head=True); p.add_sweat()
    def st(sw=False):
        p.show('sweat', sw)
    if go('m_stand'):
        st(); p.pose(yaw=-0.2); shoot('m_stand')
    if go('m_sleep'):     # ぐっすり（布団の中）
        st(); p.eyes_closed(True); p.pose(arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.25, 0, 0.35), yaw=-0.2); shoot('m_sleep'); p.eyes_closed(False)
    if go('m_jump'):      # 飛び起きる
        st(True); p.pose(arms=((0, 0, -2.4), (0, 0, 2.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_jump')
    if go('m_heavy'):     # 体が鉛みたいに重い
        st(True); p.pose(arms=((0.15, 0, -0.05), (0.15, 0, 0.05)), head=(0.5, 0, 0), yaw=-0.2); shoot('m_heavy')
    if go('m_yawn'):      # すんなり眠くなる（目をつぶって、あくび）
        st(); p.eyes_closed(True); p.pose(arms=((-2.6, 0, -0.3), (-0.2, 0, 0.1)), head=(-0.15, 0, 0.1), yaw=-0.2, mouth=True); shoot('m_yawn'); p.eyes_closed(False)
    if go('m_stretch'):
        st(); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_stretch')
    if go('m_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
SN = ['s_stand', 's_happy', 's_walk1', 's_walk2', 's_walk3', 's_walk4']
if go(*SN):
    stage(); p = Person('s', **SUIT); p.add_item('bag', BAG, arm=1)
    if go('s_stand'):
        p.pose(yaw=-0.2); shoot('s_stand')
    if go('s_happy'):
        p.pose(arms=((0, 0, -2.3), (-0.2, 0, 0.15)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True); shoot('s_happy')
    for i in range(4):
        nm = 's_walk%d' % (i + 1)
        if go(nm):
            a, l = walk(i * PI / 2); p.pose(arms=a, legs=l, yaw=-0.35, mouth=True); shoot(nm)
if go('prop_pillows'):   # 積んだ枕と毛布（大きく撮る）
    import bpy
    from blocky import M, empty, box
    stage(warm=True)
    g = empty('pile'); g.rotation_euler = (R(90), 0, 0)
    cols = ['#f2eee6', '#8aa8c8', '#f2eee6', '#d89a7a', '#f2eee6']
    y = 0
    for i, c in enumerate(cols):
        h = 0.16 if i % 2 == 0 else 0.12
        box(0.7 - i * 0.03, h, 0.45, M('cloth', c), g, (0.02 * (i % 2), y + h / 2, 0), 0.05); y += h
    shoot('prop_pillows')

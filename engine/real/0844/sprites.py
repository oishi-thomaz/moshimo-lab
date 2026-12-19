"""0844 の人物（会社員の男：紺のセーター・同僚の女：からし色のカーディガン）と、机のマイマグ。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

MUG = [(0.11, 0.13, 0.11, 'plain:#f2f0ea', (0, 0.0, 0.13)), (0.095, 0.01, 0.095, 'plain:#2a170c', (0, 0.066, 0.13)), (0.025, 0.08, 0.05, 'plain:#f2f0ea', (0.07, 0.0, 0.13))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#33405e', pants='#3a3a44')     # 会社員の男（紺のセーター）
W = dict(skin='#f5d3b5', hair='#5a3a24', shirt='#c8a040', pants='#3a3a44', long=True)   # 同僚の女
HOLD2 = ((-1.35, 0, 0.32), (-1.35, 0, -0.32))   # 両手で包む
NAMES = ['m_stand', 'm_sleepy', 'm_fuu', 'm_sip', 'm_talk', 'm_think', 'm_happy']
if go(*NAMES):
    stage(warm=True); p = Person('m', **M); p.add_item('mug', MUG, arm=0)
    def P(nm, mug, eyes=False, **kw):
        if go(nm):
            p.show('mug', mug); p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
    P('m_stand', False, yaw=-0.2)
    P('m_sleepy', True, True, arms=HOLD2, head=(0.25, 0, 0.1), yaw=-0.2)                  # 寝ぼけ顔でマグを包む
    P('m_fuu', True, True, arms=HOLD2, head=(-0.05, 0, 0), yaw=-0.2, mouth=True)          # ふーっ
    P('m_sip', True, False, arms=((-2.0, 0, 0.1), (-0.3, 0, 0.15)), head=(-0.2, 0, 0), yaw=-0.2)   # ひと口
    P('m_talk', True, False, arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0, 0.1, 0), yaw=0.5, mouth=True)   # 同僚とひと休み
    P('m_think', False, arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)
    P('m_happy', True, False, arms=((-1.4, 0, -0.1), (0, 0, 2.2)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True)
WN = ['w_talk', 'w_laugh']
if go(*WN):
    stage(warm=True); w = Person('w', **W); w.add_item('mug', MUG, arm=0)
    if go('w_talk'):
        w.pose(arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0, -0.1, 0), yaw=-0.6, mouth=False); shoot('w_talk')
    if go('w_laugh'):
        w.eyes_closed(True); w.pose(arms=((-1.3, 0, -0.1), (-0.6, 0, 0.3)), head=(-0.15, 0, 0), yaw=-0.6, mouth=True); shoot('w_laugh'); w.eyes_closed(False)
if go('prop_mymug'):     # 机の上のマイマグ（大きく撮る）
    from blocky import M as BM, empty, box
    stage(warm=True)
    g = empty('mug'); g.rotation_euler = (R(90), 0, R(-25))
    box(0.5, 0.6, 0.5, BM('plain', '#e07a3a'), g, (0, 0.3, 0), 0.04)
    box(0.42, 0.02, 0.42, BM('plain', '#2a170c'), g, (0, 0.6, 0), 0.01)
    box(0.1, 0.36, 0.22, BM('plain', '#e07a3a'), g, (0.3, 0.3, 0), 0.03)
    shoot('prop_mymug')

"""0851 の人物（ママ：えんじ色のカーディガン）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PEN = [(0.015, 0.14, 0.015, 'plain:#2a2a30', (0, -0.04, 0.08))]
CARD = [(0.1, 0.15, 0.006, 'plain:#fbfaf4', (0, -0.04, 0.1)), (0.03, 0.03, 0.007, 'plain:#c83a30', (0.025, 0.02, 0.102))]
MIKAN = [(0.1, 0.09, 0.1, 'plain:#f08a1a', (0, -0.02, 0.1))]
M = dict(skin='#f5d3b5', hair='#3a2418', shirt='#8a3a44', pants='#4a4a5a', long=True)
NAMES = ['m_stand', 'm_write', 'm_freeze', 'm_free', 'm_think', 'm_relax', 'm_smile']
if go(*NAMES):
    stage(warm=True); p = Person('m', **M)
    p.add_item('pen', PEN, arm=0); p.add_item('card', CARD, arm=1); p.add_item('mikan', MIKAN, arm=0)
    def P(nm, items=(), eyes=False, **kw):
        if go(nm):
            for k in ('pen', 'card', 'mikan'):
                p.show(k, k in items)
            p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
    P('m_stand', yaw=-0.2)
    P('m_write', ('pen', 'card'), arms=((-1.0, 0, 0.2), (-1.0, 0, -0.2)), head=(0.45, 0, 0), yaw=-0.2)          # 年賀状を書く
    P('m_freeze', ('pen',), arms=((-1.5, 0, -0.1), (-0.8, 0, 0.1)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True)   # ペンを持ったまま固まる
    P('m_free', (), arms=((-3.0, 0, -0.2), (-3.0, 0, 0.2)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True)          # 時間が空いて のびー
    P('m_think', (), arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)
    P('m_relax', ('mikan',), arms=((-1.3, 0, -0.1), (-0.3, 0, 0.2)), head=(0.1, 0, 0), yaw=-0.2, mouth=True)   # みかんで のんびり
    P('m_smile', ('card',), arms=((-0.3, 0, -0.1), (-1.4, 0, 0.1)), head=(0.15, 0.2, 0), yaw=-0.2, mouth=True)   # 1枚の年賀状を見て ほほえむ

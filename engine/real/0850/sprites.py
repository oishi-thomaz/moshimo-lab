"""0850 の人物（会社員の男：白いシャツに紺のベスト）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

BREAD = [(0.15, 0.15, 0.03, 'plain:#e6c07a', (0, -0.04, 0.12)), (0.13, 0.13, 0.032, 'plain:#f6e8c4', (0, -0.04, 0.12))]
SALT = [(0.05, 0.1, 0.05, 'plain:#f4f4f2', (0, -0.02, 0.1)), (0.05, 0.02, 0.05, 'plain:#9a9a9a', (0, 0.04, 0.1))]
M = dict(skin='#f1c9a5', hair='#2a211c', shirt='#2f3e5e', pants='#3a3a44', tie=False)
NAMES = ['m_stand', 'm_bread', 'm_bite', 'm_wow', 'm_salt', 'm_fork', 'm_think', 'm_happy']
if go(*NAMES):
    stage(); p = Person('m', **M)
    p.add_item('bread', BREAD, arm=0); p.add_item('salt', SALT, arm=1)
    def P(nm, bread=False, salt=False, eyes=False, **kw):
        if go(nm):
            p.show('bread', bread); p.show('salt', salt); p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
    P('m_stand', yaw=-0.2)
    P('m_bread', True, arms=((-1.3, 0, -0.1), (-0.3, 0, 0.2)), head=(0.2, 0, 0), yaw=-0.2)
    P('m_bite', True, False, True, arms=((-2.0, 0, 0.15), (-0.3, 0, 0.2)), head=(-0.1, 0, 0), yaw=-0.2, mouth=True)   # ひと口かじる
    P('m_wow', True, arms=((-1.5, 0, -0.1), (-0.6, 0, 0.5)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True)                 # 目を丸くする
    P('m_salt', True, True, arms=((-1.3, 0, -0.1), (-1.5, 0, 0.4)), head=(0.3, 0, 0), yaw=-0.2)                       # 塩をひとふり
    P('m_fork', arms=((-1.2, 0, -0.1), (-1.0, 0, 0.3)), head=(0.3, 0, 0), yaw=-0.2, mouth=True)                         # サラダ
    P('m_think', arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)
    P('m_happy', True, arms=((-1.4, 0, -0.1), (-2.6, 0, 0.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True)

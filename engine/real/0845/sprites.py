"""0845 の人物（会社員の男：水色のシャツとネクタイ／休みの日はトレーナー・子ども）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

MUG = [(0.11, 0.13, 0.11, 'plain:#f2f0ea', (0, 0.0, 0.13)), (0.025, 0.08, 0.05, 'plain:#f2f0ea', (0.07, 0.0, 0.13))]
GLOVE = [(0.16, 0.18, 0.1, 'shoe:#b0702a', (0, -0.02, 0.06))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#a8c8e8', pants='#2b3346', tie=True)   # 会社員
O = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#6a8a5a', pants='#4a4a52')            # 休みの日のパパ（トレーナー）
K = dict(skin='#f5d3b5', hair='#2a1a10', shirt='#e0b040', pants='#3a4a6a', scale=0.68)   # 子ども
NAMES = ['m_stand', 'm_mug', 'm_freeze', 'm_wake', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_ok', 'm_think', 'm_happy']
if go(*NAMES):
    stage(); p = Person('m', **M); p.add_item('mug', MUG, arm=0)
    def P(nm, mug, eyes=False, **kw):
        if go(nm):
            p.show('mug', mug); p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
    P('m_stand', False, yaw=-0.2)
    P('m_mug', True, arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0.15, 0, 0), yaw=0.4)             # パソコンに向かう
    P('m_freeze', True, arms=((-1.3, 0, -0.1), (-0.3, 0, 0.5)), head=(-0.2, 0, 0), yaw=-0.1, mouth=True)   # 赤い水曜日を見て固まる
    P('m_wake', False, arms=((-3.0, 0, -0.2), (-3.0, 0, 0.2)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True)   # 目覚ましが鳴らない朝の伸び
    for i in range(4):
        a, l = walk(i * PI / 2, 0.9)
        P('m_walk%d' % (i + 1), False, arms=a, legs=l, yaw=-0.7)
    P('m_ok', False, arms=((-2.4, 0, -0.5), (-0.2, 0, 0.2)), head=(-0.1, 0, 0), yaw=-0.3, mouth=True)   # 用事が片づいた
    P('m_think', False, arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)
    P('m_happy', False, arms=((-2.7, 0, -0.4), (-2.7, 0, 0.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True)
ON = ['o_throw1', 'o_throw2', 'o_happy']
if go(*ON):
    stage(); o = Person('o', **O)
    if go('o_throw1'):
        o.pose(arms=((-2.6, 0, -0.3), (-0.6, 0, 0.3)), legs=((-0.3, 0, 0), (0.2, 0, 0)), yaw=0.9); shoot('o_throw1')
    if go('o_throw2'):
        o.pose(arms=((-0.9, 0, -0.2), (-0.4, 0, 0.3)), legs=((0.2, 0, 0), (-0.3, 0, 0)), yaw=0.9, mouth=True); shoot('o_throw2')
    if go('o_happy'):
        o.pose(arms=((-2.6, 0, -0.3), (-0.2, 0, 0.2)), yaw=0.3, mouth=True); shoot('o_happy')
KN = ['k_catch1', 'k_catch2']
if go(*KN):
    stage(); k = Person('k', **K); k.add_item('glove', GLOVE, arm=1)
    if go('k_catch1'):
        k.pose(arms=((-0.4, 0, -0.2), (-1.6, 0, 0.2)), yaw=-0.9, mouth=True); shoot('k_catch1')
    if go('k_catch2'):
        k.pose(arms=((-0.4, 0, -0.2), (-2.3, 0, 0.3)), head=(-0.2, 0, 0), yaw=-0.9, mouth=True); shoot('k_catch2')

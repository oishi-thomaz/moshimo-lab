"""0900t の人物（スーツの会社員の男・キャリーケースの女の人）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

TICKET = [(0.16, 0.02, 0.09, 'cloth:#f4efe2', (0, -0.04, 0.08)), (0.16, 0.021, 0.02, 'cloth:#2a6ab0', (0, -0.04, 0.115))]
CASE = [(0.42, 0.62, 0.24, 'cloth:#c84a4a', (0.05, -0.38, 0.0)), (0.04, 0.2, 0.04, 'shoe:#2a2a2e', (0.05, 0.0, 0.0))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2f3a4e', pants='#262c3a', tie=True)           # スーツの会社員（出張）
W = dict(skin='#f5d3b5', hair='#3a2620', shirt='#d8c3a0', pants='#4a3a5a', long=True)          # 旅行の女の人
NAMES = ['m_stand', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_wow', 'm_point', 'm_think', 'm_happy', 'm_back']
if go(*NAMES):
    stage(); p = Person('m', **M); p.add_item('tk', TICKET, arm=1)
    if go('m_stand'):
        p.pose(arms=((0, 0, -0.05), (-0.5, 0, 0.1)), yaw=-0.25); shoot('m_stand')
    for i in range(4):     # ホームを歩く（こちらへ）
        nm = 'm_walk%d' % (i + 1)
        if go(nm):
            a, l = walk(i * PI / 2, 0.9); p.pose(arms=(a[0], (-0.5 + a[1][0] * 0.3, 0, 0.1)), legs=l, yaw=-0.35); shoot(nm)
    if go('m_wow'):        # 数字を見て のけぞる
        p.pose(arms=((-2.4, 0, -0.5), (-2.4, 0, 0.5)), head=(-0.25, 0, 0), yaw=-0.2, mouth=True); shoot('m_wow')
    if go('m_point'):      # 右を指さす
        p.pose(arms=((0, 0, -0.05), (-0.25, 0, 1.45)), head=(0, 0.3, 0), yaw=-0.15, mouth=True); shoot('m_point')
    if go('m_think'):
        p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
    if go('m_happy'):
        p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
    if go('m_back'):       # 後ろ姿（列車を見る）
        p.pose(arms=((0, 0, -0.05), (-0.3, 0, 0.1)), yaw=PI * 0.8); shoot('m_back')
WN = ['w_walk1', 'w_walk2', 'w_walk3', 'w_walk4', 'w_stand', 'w_wow']
if go(*WN):
    stage(); w = Person('w', **W); w.add_item('case', CASE, arm=0)
    for i in range(4):
        nm = 'w_walk%d' % (i + 1)
        if go(nm):
            a, l = walk(i * PI / 2, 0.8); w.pose(arms=((-0.05, 0, -0.1), a[1]), legs=l, yaw=-0.45); shoot(nm)
    if go('w_stand'):
        w.pose(arms=((-0.05, 0, -0.1), (0, 0, 0.05)), yaw=-0.3); shoot('w_stand')
    if go('w_wow'):
        w.pose(arms=((-0.05, 0, -0.1), (-2.0, 0, 0.3)), head=(-0.2, 0, 0), yaw=-0.3, mouth=True); shoot('w_wow')

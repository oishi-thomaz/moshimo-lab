"""0839 の人物（スーツの会社員の男・子ども）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

WATCH = [(0.15, 0.05, 0.16, 'shoe:#1a1a1e', (0, 0.08, 0.0)), (0.09, 0.012, 0.1, 'emit:#7ff0a0', (0, 0.106, 0.0))]
BAG = [(0.3, 0.34, 0.16, 'cloth:#f2f2ee', (0, -0.2, 0.02)), (0.1, 0.12, 0.08, 'cloth:#7ab04a', (0.06, 0.02, 0.02)), (0.08, 0.1, 0.08, 'cloth:#e07a3a', (-0.06, 0.01, 0.02))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#3a4a5e', pants='#2b3346', tie=True)          # スーツの会社員
K = dict(skin='#f5d3b5', hair='#2a1a10', shirt='#e07a3a', pants='#3a4a6a', scale=0.7)          # 子ども
def run(phase, amp=1.5):
    s = math.sin(phase) * 0.55 * amp
    return ((-s * 1.1 - 0.4, 0, -0.15), (s * 1.1 - 0.4, 0, 0.15)), ((s - 0.15, 0, 0), (-s - 0.15, 0, 0))
NAMES = ['m_stand', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_up1', 'm_up2', 'm_pant', 'm_bag1', 'm_bag2', 'm_bag3', 'm_bag4', 'm_run1', 'm_run2', 'm_happy', 'm_think']
if go(*NAMES):
    stage(); p = Person('m', **M); p.add_item('watch', WATCH, arm=1); p.add_item('b0', BAG, arm=0); p.add_item('b1', BAG, arm=1); p.add_sweat()
    def st(bag=False, sw=False):
        p.show('b0', bag); p.show('b1', bag); p.show('sweat', sw); p.show('watch', True)
    if go('m_stand'):
        st(); p.pose(yaw=-0.2); shoot('m_stand')
    for i in range(4):     # のろのろ歩き（後ろ姿で階段へ）
        nm = 'm_walk%d' % (i + 1)
        if go(nm):
            st(); a, l = walk(i * PI / 2, 0.6); p.pose(arms=a, legs=l, head=(0.2, 0, 0), yaw=PI * 0.88); shoot(nm)
    for i in range(2):     # 1段とばしで かけ上がる（後ろ姿・右手は手すり）
        nm = 'm_up%d' % (i + 1)
        if go(nm):
            st(); a, l = run(i * PI + PI / 2, 1.4); p.pose(arms=((-0.9, 0, -0.4), a[1]), legs=((-1.2, 0, 0), (0.3, 0, 0)) if i == 0 else ((0.3, 0, 0), (-1.2, 0, 0)), yaw=PI * 0.88); shoot(nm)
    if go('m_pant'):       # 上で息を切らす（ひざに手）
        st(sw=True); p.pose(arms=((-0.9, 0, -0.1), (-0.9, 0, 0.1)), head=(-0.3, 0, 0), yaw=-0.2, mouth=True); shoot('m_pant')
    for i in range(4):     # 買い物袋を持って早足
        nm = 'm_bag%d' % (i + 1)
        if go(nm):
            st(bag=True); a, l = walk(i * PI / 2, 1.2); p.pose(arms=((a[0][0] * 0.4, 0, -0.1), (a[1][0] * 0.4, 0, 0.1)), legs=l, yaw=-0.5, mouth=True); shoot(nm)
    for i in range(2):     # 全力で走る（追いかけっこ）
        nm = 'm_run%d' % (i + 1)
        if go(nm):
            st(); a, l = run(i * PI + PI / 2); p.pose(arms=a, legs=l, yaw=-0.7, mouth=True); shoot(nm)
    if go('m_happy'):
        st(); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
    if go('m_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
KN = ['k_run1', 'k_run2', 'k_happy']
if go(*KN):
    stage(); k = Person('k', **K)
    for i in range(2):
        nm = 'k_run%d' % (i + 1)
        if go(nm):
            a, l = run(i * PI + PI / 2); k.pose(arms=a, legs=l, yaw=-0.7, mouth=True); shoot(nm)
    if go('k_happy'):
        k.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('k_happy')

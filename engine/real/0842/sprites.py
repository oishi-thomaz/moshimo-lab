"""0842 の人物（パパ：グレーのパーカーにジーンズ・ママ：うすい桃色の入院着・パパ友：紺のセーター）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
P = dict(skin='#f1c9a5', hair='#2a211c', shirt='#8a8e96', pants='#3a4a6a')     # パパ
W = dict(skin='#f5d3b5', hair='#3a2418', shirt='#f0d0d4', pants='#f0d0d4', long=True)   # ママ（入院着）
F = dict(skin='#e8bf98', hair='#1d1a19', shirt='#2f3e5e', pants='#4a4440')     # パパ友
SIT = ((-1.45, 0, 0.05), (-1.45, 0, -0.05))
NAMES = ['p_stand', 'p_sit', 'p_cramp1', 'p_cramp2', 'p_walk1', 'p_walk2', 'p_walk3', 'p_walk4', 'p_think', 'p_phone', 'p_rub', 'p_happy']
if go(*NAMES):
    stage(); p = Person('p', **P); p.add_item('ph', PH, arm=0); p.add_sweat()
    def st(ph=False, sw=False):
        p.show('ph', ph); p.show('sweat', sw)
    if go('p_stand'):
        st(); p.pose(yaw=-0.2); shoot('p_stand')
    if go('p_sit'):      # ベンチでスマホ
        st(ph=True); p.pose(arms=((-1.25, 0, -0.3), (-0.3, 0, 0.2)), legs=SIT, head=(0.3, 0, 0), yaw=0.35); shoot('p_sit')
    for i in range(2):   # 急にお腹を押さえてうずくまる
        nm = 'p_cramp%d' % (i + 1)
        if go(nm):
            st(sw=True); p.eyes_closed(i == 1)
            p.pose(arms=((-0.9, 0, 0.45), (-0.9, 0, -0.45)), legs=SIT, head=(0.5 + i * 0.1, 0, 0.1 * (1 - 2 * i)), yaw=0.35, mouth=True); shoot(nm); p.eyes_closed(False)
    for i in range(4):   # 汗だくで廊下を歩き回る（お腹に手）
        nm = 'p_walk%d' % (i + 1)
        if go(nm):
            st(sw=True); a, l = walk(i * PI / 2, 0.8); p.pose(arms=((-0.8, 0, 0.4), (a[1][0], 0, 0.1)), legs=l, head=(0.25, 0, 0), yaw=-0.6, mouth=True); shoot(nm)
    if go('p_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('p_think')
    if go('p_phone'):    # 無痛分娩のことを真剣に調べる
        st(ph=True); p.pose(arms=((-1.3, 0, -0.3), (-0.9, 0, 0.3)), head=(0.35, 0, 0), yaw=-0.2); shoot('p_phone')
    if go('p_rub'):      # 背中をさする手（右を向いて手をのばす）
        st(); p.pose(arms=((-1.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.15, 0, 0), yaw=1.1); shoot('p_rub')
    if go('p_happy'):
        st(); p.pose(arms=((-1.9, 0, -0.5), (0, 0, 0.2)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('p_happy')
MN = ['m_talk1', 'm_talk2', 'm_smile']
if go(*MN):
    stage(); m = Person('m', **W)
    for i in range(2):   # けろっとした顔で 深呼吸 と声をかける
        nm = 'm_talk%d' % (i + 1)
        if go(nm):
            m.pose(arms=((-1.4, 0, 0.3), (-0.2, 0, 0.2)), head=(-0.05, 0, 0.1), yaw=-0.5, mouth=bool(i)); shoot(nm)
    if go('m_smile'):
        m.pose(arms=((-0.3, 0, -0.2), (-0.3, 0, 0.2)), head=(0.05, 0, -0.1), yaw=-0.5, mouth=True); shoot('m_smile')
FN = ['f_phone']
if go(*FN):
    stage(); f = Person('f', **F); f.add_item('ph', PH, arm=0)
    f.pose(arms=((-1.3, 0, -0.3), (-0.9, 0, 0.3)), head=(0.35, 0, 0), yaw=0.3); shoot('f_phone')

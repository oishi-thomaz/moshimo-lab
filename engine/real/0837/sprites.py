"""0837 の人物（パパ・ママ）と、洗濯かご。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
NOTE = [(0.22, 0.3, 0.03, 'cloth:#f0c8a0', (0, 0.02, 0.12))]
PEN = [(0.025, 0.2, 0.025, 'plain:#2a4a9a', (0, 0.02, 0.1))]
RAG = [(0.2, 0.06, 0.16, 'cloth:#f2e070', (0, -0.02, 0.06))]
CHOP = [(0.02, 0.02, 0.36, '#c8a060', (-0.02, 0.0, 0.2)), (0.02, 0.02, 0.36, '#c8a060', (0.02, 0.0, 0.2))]
# 腕の中で寝落ちした子ども（目をつぶっている）
KID = [(0.3, 0.36, 0.22, 'cloth:#f0c040', (0, 1.12, 0.28)), (0.26, 0.26, 0.24, 'skin:#f5d3b5', (0, 1.42, 0.3)), (0.27, 0.08, 0.25, 'hair:#2a1a10', (0, 1.56, 0.3)),
       (0.05, 0.012, 0.01, 'eye:#121212', (-0.05, 1.42, 0.425)), (0.05, 0.012, 0.01, 'eye:#121212', (0.05, 1.42, 0.425))]
SIT = ((-1.45, 0, 0.05), (-1.45, 0, -0.05))
def seat(on):
    import bpy
    bpy.data.objects['floor'].location.z = 0.74 if on else 0.0
P_ = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a7a9a', pants='#3a3f4a')                    # パパ（部屋着）
M_ = dict(skin='#f5d3b5', hair='#4a3022', long=True, shirt='#e0a080', pants='#4a4a5a', apron='#c8d8a0', scale=0.95)  # ママ（エプロン）
PN = ['p_stand', 'p_sofa', 'p_freeze', 'p_search', 'p_write', 'p_wipe', 'p_baby', 'p_happy', 'p_think']
if go(*PN):
    stage(warm=True); p = Person('p', **P_)
    for k, it, arm in (('ph', PH, 0), ('note', NOTE, 1), ('pen', PEN, 0), ('rag', RAG, 0)):
        p.add_item(k, it, arm=arm)
    p.add_item('kid', KID, body=True); p.add_sweat()
    def st(**on):
        for k in ('ph', 'note', 'pen', 'rag', 'kid', 'sweat'):
            p.show(k, on.get(k, False))
    if go('p_stand'):
        st(); p.pose(yaw=-0.2); shoot('p_stand')
    if go('p_sofa'):      # ソファでスマホ
        seat(True); st(ph=True); p.pose(arms=((-1.3, 0, -0.3), (-0.3, 0, 0.3)), legs=SIT, head=(0.3, 0, 0), yaw=-0.15); shoot('p_sofa'); seat(False)
    if go('p_freeze'):    # 洗濯かごがドン。固まる
        seat(True); st(ph=True, sweat=True); p.pose(arms=((-1.6, 0, -0.4), (-0.5, 0, 0.4)), legs=SIT, head=(-0.1, 0, 0), yaw=-0.15, mouth=True); shoot('p_freeze'); seat(False)
    if go('p_search'):    # 洗濯機の回し方を検索
        st(ph=True, sweat=True); p.pose(arms=((-1.3, 0, -0.3), (-0.3, 0, 0.15)), head=(0.3, 0, 0.1), yaw=-0.2); shoot('p_search')
    if go('p_write'):     # 連絡帳を初めて書く
        st(note=True, pen=True); p.pose(arms=((-1.1, 0, 0.0), (-1.2, 0, 0.2)), head=(0.4, 0, 0), yaw=-0.2); shoot('p_write')
    if go('p_wipe'):      # 窓ふき
        st(rag=True); p.pose(arms=((-2.6, 0, -0.3), (0, 0, 0.1)), head=(-0.2, 0, 0), yaw=math.pi * 0.88); shoot('p_wipe')
    if go('p_baby'):      # 腕の中で子どもが寝落ち
        st(kid=True); p.pose(arms=((-0.5, 0, -0.25), (-0.5, 0, 0.25)), head=(0.25, 0, 0), yaw=-0.15, mouth=True); shoot('p_baby')
    if go('p_happy'):
        st(); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('p_happy')
    if go('p_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('p_think')
MN = ['m_stand', 'm_chop', 'm_sit', 'm_happy', 'm_relax']
if go(*MN):
    stage(warm=True); m = Person('m', **M_); m.add_item('chop', CHOP, arm=0)
    if go('m_stand'):
        m.show('chop', False); m.pose(yaw=-0.2); shoot('m_stand')
    if go('m_chop'):      # 菜箸を持ったまま
        m.show('chop', True); m.pose(arms=((-1.0, 0, -0.2), (-0.2, 0, 0.1)), head=(0.1, 0, 0), yaw=-0.2); shoot('m_chop')
    if go('m_sit'):       # ひさしぶりに座る
        seat(True); m.show('chop', False); m.eyes_closed(True); m.pose(arms=((-0.3, 0, -0.35), (-0.3, 0, 0.35)), legs=SIT, head=(-0.25, 0, 0.1), yaw=-0.15, mouth=True); shoot('m_sit'); m.eyes_closed(False); seat(False)
    if go('m_happy'):
        m.show('chop', False); m.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
    if go('m_relax'):     # 湯上がりでほっこり（目をつぶって）
        m.show('chop', False); m.eyes_closed(True); m.pose(arms=((-0.3, 0, -0.4), (-0.3, 0, 0.4)), head=(-0.2, 0, 0.15), yaw=-0.2, mouth=True); shoot('m_relax'); m.eyes_closed(False)
if go('prop_basket'):    # 山盛りの洗濯かご（大きく撮る）
    import random as _r
    from blocky import M as BM, empty, box
    stage(warm=True)
    g = empty('bk'); g.rotation_euler = (R(90), 0, R(-15))
    box(0.7, 0.42, 0.5, BM('shoe', '#d8e0ea'), g, (0, 0.21, 0), 0.05)
    _r.seed(3); cols = ['#f2f2ee', '#4a6a9a', '#d87a7a', '#7aa05a', '#f0c860']
    for i in range(14):
        box(_r.uniform(0.18, 0.3), 0.1, _r.uniform(0.14, 0.24), BM('cloth', cols[i % 5]), g, (_r.uniform(-0.25, 0.25), 0.45 + (i // 5) * 0.08, _r.uniform(-0.16, 0.16)), 0.04)
    shoot('prop_basket')

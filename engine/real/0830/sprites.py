"""0830 の人物（パジャマの会社員の男）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = lambda scr: [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, scr, (0, 0.02, 0.095))]
PLUG = [(0.1, 0.08, 0.06, 'plain:#f0f0ee', (0, 0.0, 0.08)), (0.015, 0.05, 0.01, 'gold:#d8d8dc', (-0.025, 0.06, 0.08)), (0.015, 0.05, 0.01, 'gold:#d8d8dc', (0.025, 0.06, 0.08)),
        (0.02, 0.35, 0.02, 'plain:#f0f0ee', (0, -0.2, 0.08))]
CLIP = [(0.05, 0.12, 0.03, 'plain:#ff7aa0', (0, 0.1, 0.06)), (0.05, 0.12, 0.03, 'plain:#ff7aa0', (0, 0.1, 0.1))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#6f8fbf', pants='#6f8fbf')   # 水色のパジャマ
NAMES = ['m_stand', 'm_phone', 'm_flip', 'm_awake1', 'm_awake2', 'm_clip', 'm_stretch', 'm_plug', 'm_sleep', 'm_think', 'm_happy']
if go(*NAMES):
    stage(warm=True); p = Person('m', **M)
    p.add_item('phon', PH('emit:#9cc8ff'), arm=0); p.add_item('phoff', PH('eye:#050507'), arm=0)
    p.add_item('plug', PLUG, arm=0); p.add_item('clip', CLIP, arm=0); p.add_sweat()
    def st(ph=None, plug=False, clip=False, sw=False):
        p.show('phon', ph == 'on'); p.show('phoff', ph == 'off'); p.show('plug', plug); p.show('clip', clip); p.show('sweat', sw)
    if go('m_stand'):
        st(); p.pose(yaw=-0.2); shoot('m_stand')
    if go('m_phone'):      # 布団の中でスマホを見る
        st('on'); p.pose(arms=((-1.3, 0, -0.3), (-1.2, 0, 0.3)), head=(0.3, 0, 0), yaw=-0.2); shoot('m_phone')
    if go('m_flip'):       # スマホが裏返って手から落ちる
        st('off', sw=True); p.pose(arms=((-0.6, 0, -0.2), (-0.5, 0, 0.2)), head=(0.0, 0, 0), yaw=-0.2, mouth=True); shoot('m_flip')
    for i, hy in enumerate((0.55, -0.55)):   # 真っ暗が落ち着かず、きょろきょろ
        nm = 'm_awake%d' % (i + 1)
        if go(nm):
            st(sw=True); p.pose(arms=((-0.4, 0, -0.15), (-0.4, 0, 0.15)), head=(-0.1, hy, 0), yaw=-0.2); shoot(nm)
    if go('m_clip'):       # カーテンのすき間を洗濯ばさみでとめる（後ろ姿）
        st(clip=True); p.pose(arms=((-2.9, 0, -0.1), (-2.7, 0, 0.2)), head=(-0.3, 0, 0), yaw=math.pi * 0.88); shoot('m_clip')
    if go('m_stretch'):    # 目覚ましより先に目が開いて、のび
        st(); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_stretch')
    if go('m_plug'):       # 抜いたコンセントを見せる
        st(plug=True); p.pose(arms=((-1.9, 0, -0.4), (0, 0, 0.15)), head=(0.0, 0, 0), yaw=-0.2, mouth=True); shoot('m_plug')
    if go('m_sleep'):      # ぐっすり
        st(); p.eyes_closed(True); p.pose(arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.3, 0, 0.3), yaw=-0.2); shoot('m_sleep'); p.eyes_closed(False)
    if go('m_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
    if go('m_happy'):
        st(); p.pose(arms=((-0.3, 0, -1.4), (-0.3, 0, 1.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')

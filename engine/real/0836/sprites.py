"""0836 の人物（パジャマの会社員の男）と、リビングで充電中のスマホ。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
BOOK = [(0.24, 0.17, 0.035, 'cloth:#2a6a8a', (0, 0.04, 0.12)), (0.22, 0.155, 0.025, 'plain:#f4f0e6', (0, 0.04, 0.142))]
BOOKS2 = [(0.2, 0.28, 0.04, 'cloth:#c84a3a', (0, 0.06, 0.1)), (0.2, 0.28, 0.04, 'cloth:#4a8a5a', (0, 0.06, 0.15))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#6a6a88', pants='#6a6a88')   # 紫がかった灰色のパジャマ
NAMES = ['m_stand', 'm_phone', 'm_thumb', 'm_book', 'm_doze', 'm_eager', 'm_two', 'm_think', 'm_happy']
if go(*NAMES):
    stage(warm=True); p = Person('m', **M)
    p.add_item('ph', PH, arm=0); p.add_item('bk', BOOK, arm=0); p.add_item('bk2', BOOKS2, arm=0)
    def st(ph=False, bk=False, bk2=False):
        p.show('ph', ph); p.show('bk', bk); p.show('bk2', bk2)
    READ = ((-1.3, 0, -0.3), (-1.2, 0, 0.3))
    if go('m_stand'):
        st(); p.pose(yaw=-0.2); shoot('m_stand')
    if go('m_phone'):    # スマホで顔が青白い
        st(ph=True); p.pose(arms=READ, head=(0.3, 0, 0), yaw=-0.2); shoot('m_phone')
    if go('m_thumb'):    # 本に変わって、スワイプの形のまま固まる
        st(bk=True); p.pose(arms=((-1.45, 0, -0.3), (-1.2, 0, 0.3)), head=(-0.05, 0, 0), yaw=-0.2, mouth=True); shoot('m_thumb')
    if go('m_book'):     # 読む
        st(bk=True); p.pose(arms=READ, head=(0.35, 0, 0), yaw=-0.2); shoot('m_book')
    if go('m_doze'):     # 3ページで、まぶたが落ちる
        st(bk=True); p.eyes_closed(True); p.pose(arms=((-0.8, 0, -0.2), (-0.7, 0, 0.2)), head=(0.4, 0, 0.3), yaw=-0.2); shoot('m_doze'); p.eyes_closed(False)
    if go('m_eager'):    # 続きが気になる
        st(bk=True); p.pose(arms=((-1.6, 0, -0.3), (-1.5, 0, 0.3)), head=(0.15, 0, 0), yaw=-0.2, mouth=True); shoot('m_eager')
    if go('m_two'):      # 2冊目を選ぶ
        st(bk2=True); p.pose(arms=((-1.5, 0, -0.4), (0, 0, 0.15)), head=(0.1, 0, 0), yaw=-0.2, mouth=True); shoot('m_two')
    if go('m_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
    if go('m_happy'):
        st(bk=True); p.pose(arms=((-1.9, 0, -0.5), (0, 0, 2.2)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
if go('prop_charge'):    # リビングで充電中のスマホ（大きく撮る）
    from blocky import M as BM, empty, box
    stage(warm=True)
    g = empty('ph'); g.rotation_euler = (R(90), 0, R(-20))
    box(0.5, 0.05, 0.9, BM('shoe', '#18181c'), g, (0, 0.025, 0), 0.03)
    box(0.44, 0.01, 0.82, BM('eye', '#101418'), g, (0, 0.055, 0), 0.01)
    box(0.06, 0.04, 0.9, BM('shoe', '#f0f0ee'), g, (0, 0.02, 0.9), 0.01)
    shoot('prop_charge')

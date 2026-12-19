"""0841 の人物（紺のパジャマの会社員の男）と、リビングで充電中のスマホ。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2f4a6e', pants='#2f4a6e')   # 紺のパジャマ
NAMES = ['m_stand', 'm_phone', 'm_doze', 'm_awake', 'm_yawn', 'm_sleep', 'm_think', 'm_happy']
if go(*NAMES):
    stage(warm=True); p = Person('m', **M)
    p.add_item('ph', PH, arm=0)
    READ = ((-1.3, 0, -0.3), (-1.2, 0, 0.3))
    if go('m_stand'):
        p.show('ph', False); p.pose(yaw=-0.2); shoot('m_stand')
    if go('m_phone'):    # 布団でショート動画
        p.show('ph', True); p.pose(arms=READ, head=(0.3, 0, 0), yaw=-0.2); shoot('m_phone')
    if go('m_doze'):     # スマホを持ったまま、まぶたが落ちる
        p.show('ph', True); p.eyes_closed(True); p.pose(arms=((-0.7, 0, -0.2), (-0.6, 0, 0.2)), head=(0.45, 0, 0.25), yaw=-0.2); shoot('m_doze'); p.eyes_closed(False)
    if go('m_awake'):    # 目がさえて天井を見ている
        p.show('ph', False); p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), head=(-0.45, 0, 0), yaw=-0.1); shoot('m_awake')
    if go('m_yawn'):     # 自然にあくび
        p.show('ph', False); p.eyes_closed(True); p.pose(arms=((-2.6, 0, -0.3), (-0.3, 0, 0.2)), head=(-0.25, 0, 0), yaw=-0.2, mouth=True); shoot('m_yawn'); p.eyes_closed(False)
    if go('m_sleep'):    # すやすや
        p.show('ph', False); p.eyes_closed(True); p.pose(arms=((0, 0, -0.05), (0, 0, 0.05)), head=(0.2, 0, -0.35), yaw=-0.1); shoot('m_sleep'); p.eyes_closed(False)
    if go('m_think'):
        p.show('ph', False); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('m_think')
    if go('m_happy'):    # 朝、すっきり伸び
        p.show('ph', False); p.pose(arms=((-3.0, 0, -0.2), (-3.0, 0, 0.2)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('m_happy')
if go('prop_charge'):    # リビングで充電中のスマホ（大きく撮る）
    from blocky import M as BM, empty, box
    stage(warm=True)
    g = empty('ph'); g.rotation_euler = (R(90), 0, R(-20))
    box(0.5, 0.05, 0.9, BM('shoe', '#18181c'), g, (0, 0.025, 0), 0.03)
    box(0.44, 0.01, 0.82, BM('eye', '#101418'), g, (0, 0.055, 0), 0.01)
    box(0.06, 0.04, 0.9, BM('shoe', '#f0f0ee'), g, (0, 0.02, 0.9), 0.01)
    shoot('prop_charge')

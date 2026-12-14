"""0828 の人物（30代の会社員の男）と弁当。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

CHOP = [(0.02, 0.02, 0.3, '#7a4a2a', (-0.02, 0.0, 0.18)), (0.02, 0.02, 0.3, '#7a4a2a', (0.02, 0.0, 0.18))]
BOWL = [(0.2, 0.1, 0.2, 'plain:#6a2a1e', (0, 0.0, 0.08)), (0.17, 0.04, 0.17, 'plain:#d8c088', (0, 0.06, 0.08))]
KNIFE = [(0.03, 0.03, 0.12, 'plain:#2a2a2a', (0, 0, 0.06)), (0.012, 0.06, 0.22, 'gold:#d8d8dc', (0, -0.01, 0.22))]
BASKET = [(0.42, 0.26, 0.3, 'plain:#d84a3a', (0, -0.18, 0.05)), (0.36, 0.3, 0.24, 'cloth:#e8f0c8', (0, -0.02, 0.05)), (0.3, 0.12, 0.2, 'cloth:#7ab04a', (0, 0.15, 0.05)),
          (0.03, 0.2, 0.03, 'plain:#a0302a', (-0.18, 0.02, 0.05)), (0.03, 0.2, 0.03, 'plain:#a0302a', (0.18, 0.02, 0.05))]
K = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2a3a5a', pants='#3a3f4a', scale=1.0)   # 紺のセーター
NAMES = ['k_stand', 'k_bento', 'k_lean', 'k_cut1', 'k_cut2', 'k_eat1', 'k_eat2', 'k_happy', 'k_think', 'k_basket', 'k_fridge']
if go(*NAMES):
    stage(warm=True); k = Person('k', **K)
    k.add_item('chop', CHOP, arm=0); k.add_item('bowl', BOWL, arm=1); k.add_item('knife', KNIFE, arm=0); k.add_item('basket', BASKET, arm=1); k.add_sweat()
    def st(c=False, b=False, kn=False, bs=False, s=False):
        k.show('chop', c); k.show('bowl', b); k.show('knife', kn); k.show('basket', bs); k.show('sweat', s)
    if go('k_stand'):
        st(); k.pose(yaw=-0.2); shoot('k_stand')
    if go('k_bento'):    # 弁当をつつく
        st(c=True); k.pose(arms=((-1.3, 0, -0.35), (-1.0, 0, 0.3)), head=(0.3, 0, 0), yaw=-0.2); shoot('k_bento')
    if go('k_lean'):     # のけぞる
        st(c=True, s=True); k.pose(arms=((-1.9, 0, -0.6), (-1.6, 0, 0.7)), head=(-0.35, 0, 0), yaw=-0.2, mouth=True); shoot('k_lean')
    for i, a in enumerate((-1.0, -0.7)):   # 包丁で切る
        nm = 'k_cut%d' % (i + 1)
        if go(nm):
            st(kn=True); k.pose(arms=((a, 0, -0.2), (-1.0, 0, 0.35)), head=(0.4, 0, 0), yaw=-0.2); shoot(nm)
    for i, a in enumerate((-1.85, -1.55)):  # 雑炊をかきこむ
        nm = 'k_eat%d' % (i + 1)
        if go(nm):
            st(c=True, b=True); k.pose(arms=((a, 0, -0.45), (-1.2, 0, 0.35)), head=(0.05 if i else -0.05, 0, 0), yaw=-0.2, mouth=bool(i)); shoot(nm)
    if go('k_happy'):
        st(c=True, b=True); k.eyes_closed(True); k.pose(arms=((-1.3, 0, -0.5), (-1.1, 0, 0.35)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True); shoot('k_happy'); k.eyes_closed(False)
    if go('k_think'):
        st(); k.pose(arms=((-2.2, 0, -0.75), (-0.5, 0, 0.6)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('k_think')
    if go('k_basket'):   # 白菜が丸ごと入ったカゴ
        st(bs=True); k.pose(arms=((0, 0, -0.1), (-0.9, 0, 0.25)), head=(0.1, 0, 0), yaw=-0.2, mouth=True); shoot('k_basket')
    if go('k_fridge'):
        st(); k.pose(arms=((-1.3, 0, 0), (0, 0, 0)), head=(0.1, 0, 0), yaw=1.2, mouth=True); shoot('k_fridge')
if go('prop_bento'):     # コンビニ弁当（ふたが開いた）。大きく撮る
    stage(warm=True)
    for ob in [x for x in bpy.data.objects if x.name == 'floor']:
        bpy.data.objects.remove(ob)
    S = 6.0
    root = blocky.empty('bento'); root.rotation_euler = (R(90), 0, 0)
    blocky.box(0.22 * S, 0.04 * S, 0.16 * S, blocky.M('shoe', '#1a1a1a'), root, (0, 0.02 * S, 0), 0.006 * S)
    blocky.box(0.1 * S, 0.012 * S, 0.14 * S, blocky.M('plain', '#f8f6ee'), root, (-0.05 * S, 0.042 * S, 0), 0.004 * S)
    blocky.box(0.05 * S, 0.02 * S, 0.06 * S, blocky.M('plain', '#b8642a'), root, (0.04 * S, 0.046 * S, 0.03 * S), 0.006 * S)
    blocky.box(0.05 * S, 0.02 * S, 0.05 * S, blocky.M('plain', '#d8a43a'), root, (0.05 * S, 0.046 * S, -0.035 * S), 0.006 * S)
    blocky.box(0.03 * S, 0.016 * S, 0.03 * S, blocky.M('plain', '#c03a3a'), root, (-0.05 * S, 0.052 * S, 0), 0.006 * S)
    lid = blocky.empty('lid', root, (0, 0.045 * S, -0.08 * S)); lid.rotation_euler = (-R(110), 0, 0)
    blocky.box(0.22 * S, 0.004 * S, 0.16 * S, blocky.M('eye', '#e8eef2'), lid, (0, 0, 0.08 * S), 0.002 * S)
    shoot('prop_bento')

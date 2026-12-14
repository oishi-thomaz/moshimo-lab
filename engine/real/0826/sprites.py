"""0826 の人物（会社員の男）とスマホ。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
K = dict(skin='#f1c9a5', hair='#2a2220', shirt='#a8c4e0', pants='#3a3f4a', tie=True)
NAMES = ['k_stand', 'k_phone', 'k_drop', 'k_sit1', 'k_sit2', 'k_think', 'k_happy', 'k_walk1', 'k_walk2', 'k_walk3', 'k_walk4']
if go(*NAMES):
    stage(); p = Person('k', **K); p.add_item('ph', PH, arm=0); p.add_sweat()
    def st(ph=False, sw=False, eyes=False):
        p.show('ph', ph); p.show('sweat', sw); p.eyes_closed(eyes)
    if go('k_stand'):
        st(); p.pose(yaw=-0.2); shoot('k_stand')
    if go('k_phone'):    # スマホをにぎりしめて見る（疲れた顔）
        st(True, True); p.pose(arms=((-1.25, 0, -0.35), (-0.2, 0, 0.1)), head=(0.35, 0, 0), yaw=-0.2); shoot('k_phone')
    if go('k_drop'):     # 手が開いてスマホが落ちる。まわりを見上げる
        st(); p.pose(arms=((-0.7, 0, -0.5), (-0.4, 0, 0.4)), head=(-0.3, 0.3, 0), yaw=-0.2, mouth=True); shoot('k_drop')
    for i in range(2):   # ベンチに座って力が抜ける
        nm = 'k_sit%d' % (i + 1)
        if go(nm):
            st(eyes=not i); p.pose(arms=((-0.3, 0, -0.35), (-0.3, 0, 0.35)), legs=((-1.45, 0, 0.05), (-1.45, 0, -0.05)), head=(-0.25 if not i else 0.05, 0, 0.1 if i else 0), yaw=-0.15, mouth=bool(i)); shoot(nm)
    if go('k_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.5, 0, 0.6)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('k_think')
    if go('k_happy'):
        st(); p.pose(arms=((-2.7, 0, -0.4), (-2.7, 0, 0.4)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot('k_happy')
    for i in range(4):
        nm = 'k_walk%d' % (i + 1)
        if go(nm):
            st(); a, l = walk(i * PI / 2); p.pose(arms=a, legs=l, yaw=PI * 0.88 + 0.25); shoot(nm)
if go('prop_phone'):     # 芝生に落ちたスマホ（大きく撮る）
    stage()
    for ob in [x for x in bpy.data.objects if x.name == 'floor']:
        bpy.data.objects.remove(ob)
    root = blocky.empty('ph'); root.rotation_euler = (R(90), 0, 0)
    g = blocky.empty('g', root); g.rotation_euler = (R(-75), R(20), 0)
    blocky.box(0.6, 1.0, 0.12, blocky.M('shoe', '#18181c'), g, (0, 0.5, 0), 0.05)
    blocky.box(0.52, 0.9, 0.02, blocky.M('emit' if False else 'eye', '#2a3a5a'), g, (0, 0.5, 0.065), 0.01)
    shoot('prop_phone')

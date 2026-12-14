"""0825 の人物（課長・係長・20代・32歳）と書類の山。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

GLASS = [(0.08, 0.13, 0.08, 'plain:#f0b030', (0, 0.07, 0.08)), (0.082, 0.03, 0.082, 'plain:#fbf6e8', (0, 0.15, 0.08))]
B = dict(skin='#eec3a0', hair='#5a5a5a', shirt='#e8e8ec', pants='#3b3f4a', tie=True, belly=True)              # 課長（50歳くらい）
G = dict(skin='#f5d3b5', hair='#3a2620', long=True, shirt='#7a6a8a', pants='#3a3a44', skirt=True, scale=0.95)   # 係長（40代後半の女性）
Y = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#f2f2ee', pants='#2b3346', tie=True, scale=0.98)                # 20代の社員
T = dict(skin='#f1c9a5', hair='#2a2220', shirt='#5a6a7a', pants='#2b3346', tie=True)                            # 32歳
if go('b_stand', 'b_nod'):
    stage(); p = Person('b', **B)
    if go('b_stand'):
        p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), yaw=0.25, head=(0.1, 0, 0)); shoot('b_stand')
    if go('b_nod'):
        p.pose(arms=((-0.8, 0, -0.2), (0, 0, 0.1)), yaw=0.25, head=(0.25, 0, 0), mouth=True); shoot('b_nod')
if go('g_stand'):
    stage(); p = Person('g', **G); p.pose(arms=((-0.9, 0, -0.3), (0, 0, 0.1)), yaw=-0.3, head=(0.2, 0, 0)); shoot('g_stand')
if go('y_stand', 'y_shock', 'y_busy1', 'y_busy2', 'y_look'):
    stage(); p = Person('y', **Y); p.add_sweat()
    if go('y_stand'):
        p.show('sweat', False); p.pose(yaw=-0.2); shoot('y_stand')
    if go('y_shock'):    # 顔を上げて固まる
        p.show('sweat', True); p.pose(arms=((-0.5, 0, -0.5), (-0.5, 0, 0.5)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True); shoot('y_shock')
    for i, a in enumerate(((-2.6, -1.2), (-1.2, -2.6))):   # 質問が集まって手がいっぱい
        nm = 'y_busy%d' % (i + 1)
        if go(nm):
            p.show('sweat', True); p.pose(arms=((a[0], 0, -0.3), (a[1], 0, 0.3)), head=(0, 0.3 if i else -0.3, 0), yaw=-0.2, mouth=True); shoot(nm)
    if go('y_look'):
        p.show('sweat', False); p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), head=(0, 0.6, 0), yaw=-0.2); shoot('y_look')
if go('t_stand', 't_stress', 't_toast1', 't_toast2'):
    stage(); p = Person('t', **T); p.add_sweat(); gl = p.add_item('glass', GLASS, arm=0)
    if go('t_stand'):
        p.show('sweat', False); p.show('glass', False); p.pose(yaw=-0.2); shoot('t_stand')
    if go('t_stress'):   # いきなり部長の仕事（頭をかかえる）
        p.show('sweat', True); p.show('glass', False); p.pose(arms=((-2.7, 0, -0.6), (-2.7, 0, 0.6)), head=(0.2, 0, 0), yaw=-0.2, mouth=True); shoot('t_stress')
    for i, a in enumerate((-1.4, -2.6)):   # 乾杯のあいさつ
        nm = 't_toast%d' % (i + 1)
        if go(nm):
            p.show('sweat', not i); p.show('glass', True); p.pose(arms=((a, 0, -0.2), (0, 0, 0.1)), head=(-0.1, 0, 0), yaw=-0.1, mouth=True); shoot(nm)

def papers(name, fallen):
    stage()
    for ob in [x for x in bpy.data.objects if x.name == 'floor']:
        bpy.data.objects.remove(ob)
    import random
    random.seed(4)
    root = blocky.empty('pp'); root.rotation_euler = (R(90), 0, 0)
    W = blocky.M('plain', '#f6f6f2'); Y2 = blocky.M('plain', '#e8dca0')
    for i in range(22):
        if fallen:
            x, y, z, r = random.uniform(-0.9, 0.9), 0.01 * (i % 4), random.uniform(-0.4, 0.4), random.uniform(-1, 1)
        else:
            x, y, z, r = random.uniform(-0.03, 0.03), 0.045 * i, 0, random.uniform(-0.12, 0.12)
        o = blocky.box(0.42, 0.035, 0.3, W if i % 5 else Y2, root, (x, y, z), 0.004); o.rotation_euler = (0, r, 0)
    shoot(name)
if go('prop_papers'):
    papers('prop_papers', False)
if go('prop_papers2'):
    papers('prop_papers2', True)

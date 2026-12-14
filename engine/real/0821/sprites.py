"""0821 の人物と小物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

# 会社員（30代の男・白シャツにネクタイ・紺のズボン）
K = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#f2f2ee', pants='#2b3346', tie=True, scale=1.0)
BREAD = [(0.2, 0.09, 0.14, '#d9a456', (0, -0.02, 0.1)), (0.18, 0.03, 0.12, '#f3e2b8', (0, 0.03, 0.1))]
CHOP = [(0.02, 0.02, 0.3, '#7a4a2a', (-0.02, 0.0, 0.18)), (0.02, 0.02, 0.3, '#7a4a2a', (0.02, 0.0, 0.18))]
BOWL = [(0.2, 0.1, 0.2, '#e8e2d6', (0, 0.0, 0.08)), (0.17, 0.04, 0.17, '#fbfaf5', (0, 0.06, 0.08))]
NAMES = ['k_stand', 'k_bread', 'k_frozen1', 'k_frozen2', 'k_putback', 'k_shut', 'k_eat1', 'k_eat2', 'k_mix1', 'k_mix2', 'k_think', 'k_stretch1', 'k_stretch2',
         'k_happy', 'k_fridge', 'k_nod1', 'k_nod2', 'k_walk1', 'k_walk2', 'k_walk3', 'k_walk4']
if go(*NAMES):
    stage()
    k = Person('k', **K)
    bread = k.add_item('bread', BREAD, arm=0)
    chop = k.add_item('chop', CHOP, arm=0)
    bowl = k.add_item('bowl', BOWL, arm=1)
    sw = k.add_sweat()
    def st(b=False, c=False, w=False, s=False, eyes=False):
        k.show('bread', b); k.show('chop', c); k.show('bowl', w); k.show('sweat', s); k.eyes_closed(eyes)
    if go('k_stand'):
        st(); k.pose(yaw=-0.2); shoot('k_stand')
    if go('k_bread'):    # 菓子パンをかじる
        st(b=True); k.pose(arms=((-1.85, 0, -0.45), (0, 0, 0)), head=(0.05, 0, 0), yaw=-0.2, mouth=True); shoot('k_bread')
    for i, a in enumerate((-1.6, -1.45)):   # 手が止まる（口が開いたまま）
        nm = 'k_frozen%d' % (i + 1)
        if go(nm):
            st(b=True, s=True); k.pose(arms=((a, 0, -0.25), (-0.2, 0, 0.2)), head=(0.15, 0, 0), yaw=-0.2, mouth=True); shoot(nm)
    if go('k_putback'):  # パンを皿に戻す
        st(b=True); k.pose(arms=((-0.7, 0, -0.1), (0, 0, 0)), head=(0.3, 0, 0), yaw=-0.2); shoot('k_putback')
    if go('k_shut'):     # 目をつぶってひと口
        st(c=True, w=True, eyes=True); k.pose(arms=((-1.85, 0, -0.45), (-1.1, 0, 0.35)), head=(-0.12, 0, 0.05), yaw=-0.2, mouth=True); shoot('k_shut')
    for i, a in enumerate((-1.85, -1.55)):    # ごはんをかきこむ
        nm = 'k_eat%d' % (i + 1)
        if go(nm):
            st(c=True, w=True); k.pose(arms=((a, 0, -0.4), (-1.2, 0, 0.35)), head=(0.05 if i else -0.05, 0, 0), yaw=-0.2, mouth=bool(i)); shoot(nm)
    for i, z in enumerate((-0.15, -0.45)):  # パックをかき混ぜる
        nm = 'k_mix%d' % (i + 1)
        if go(nm):
            st(c=True, w=True); k.pose(arms=((-1.25, 0, z), (-1.1, 0, 0.35)), head=(0.3, 0, 0), yaw=-0.2); shoot(nm)
    if go('k_think'):
        st(); k.pose(arms=((-2.2, 0, -0.75), (-0.5, 0, 0.6)), head=(0.05, 0, 0.12), yaw=-0.25); shoot('k_think')
    for i, a in enumerate((-2.9, -3.1)):    # 寒い朝に、のびをして起きる
        nm = 'k_stretch%d' % (i + 1)
        if go(nm):
            st(eyes=not i); k.pose(arms=((a, 0, -0.15), (a, 0, 0.15)), head=(-0.15, 0, 0), yaw=-0.1, mouth=not i); shoot(nm)
    if go('k_happy'):
        st(w=True, c=True); k.pose(arms=((-1.3, 0, -0.5), (-1.1, 0, 0.35)), head=(-0.08, 0, 0), yaw=-0.2, mouth=True); shoot('k_happy')
    if go('k_fridge'):   # 冷蔵庫の中を見る（横向き）
        st(); k.pose(arms=((-1.3, 0, 0), (0, 0, 0)), head=(0.1, 0, 0), yaw=1.2, mouth=True); shoot('k_fridge')
    for i, h in enumerate((0.0, 0.25)):    # うなずく
        nm = 'k_nod%d' % (i + 1)
        if go(nm):
            st(); k.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), head=(h, 0, 0), yaw=-0.2, mouth=not i); shoot(nm)
    for i in range(4):
        nm = 'k_walk%d' % (i + 1)
        if go(nm):
            st(); a, l = walk(i * PI / 2); k.pose(arms=a, legs=l, yaw=1.35); shoot(nm)

# ---------------- 小物：納豆のパック（大きく撮って、エンジンで小さく出す） ----------------
def natto(open_k, name):
    sc = stage()
    for ob in [x for x in bpy.data.objects if x.name == 'floor']:
        bpy.data.objects.remove(ob)
    S = 12.0   # 実物の12倍の大きさで撮る
    W = blocky.M('plain', '#f6f5f0'); IN = blocky.M('plain', '#efeee8')
    bean = blocky.M('hair', '#9a6a2a'); lab = blocky.M('plain', '#d9442e')
    root = blocky.empty('pack'); root.rotation_euler = (R(90), 0, 0)
    blocky.box(0.13 * S, 0.035 * S, 0.11 * S, W, root, (0, 0.0175 * S, 0), 0.008 * S)
    blocky.box(0.12 * S, 0.004 * S, 0.1 * S, IN, root, (0, 0.036 * S, 0), 0.002 * S)
    if open_k > 0:
        import random
        random.seed(2)
        for i in range(42):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.008 * S)
            b = bpy.context.object; b.data.materials.append(bean); b.parent = root
            b.location = (random.uniform(-0.05, 0.05) * S, (0.04 + random.uniform(0, 0.012)) * S, random.uniform(-0.04, 0.04) * S); b.scale = (1.3, 1, 1)
            for p in b.data.polygons:
                p.use_smooth = True
        # ふた（後ろの辺で開く）
        lid = blocky.empty('lid', root, (0, 0.035 * S, -0.055 * S)); lid.rotation_euler = (-R(100) * open_k, 0, 0)
        blocky.box(0.13 * S, 0.006 * S, 0.11 * S, W, lid, (0, 0, 0.055 * S), 0.003 * S)
        blocky.box(0.05 * S, 0.002 * S, 0.03 * S, lab, lid, (0, 0.004 * S, 0.055 * S), 0.001 * S)
        # 糸
        silk = blocky.M('eye', '#f4efe2')
        for i in range(5):
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0008 * S, depth=0.06 * S * open_k)
            c = bpy.context.object; c.data.materials.append(silk); c.parent = root
            c.location = ((-0.03 + i * 0.015) * S, (0.05 + 0.03 * open_k) * S, (-0.02 + 0.01 * i) * S); c.rotation_euler = (R(15 * i - 30), 0, R(10))
    else:
        blocky.box(0.13 * S, 0.006 * S, 0.11 * S, W, root, (0, 0.038 * S, 0), 0.003 * S)
        blocky.box(0.05 * S, 0.002 * S, 0.03 * S, lab, root, (0, 0.042 * S, 0), 0.001 * S)
    root.location = (0, 0, 0.0)
    shoot(name)
if go('prop_natto0'):
    natto(0, 'prop_natto0')
if go('prop_natto1'):
    natto(1, 'prop_natto1')

"""0851（S265 もしも日本中の年賀状が、一斉に消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)


def mailbox(full):
    """元日の朝の玄関わき：外壁に付けた郵便受け（ふたが開いて、full なら年賀状の束がぎっしり）。門松などのブランドは出さない"""
    world((0.75, 0.8, 0.9), 0.5)
    plane((0, 0, 0), (12, 12), noisy(mat('tile', (0.55, 0.52, 0.48), 0.8), 30, 0.08, 0.05))
    wm = noisy(mat('siding', (0.86, 0.84, 0.8), 0.7), 18, 0.05, 0.03)
    cube((0, 1.2, 1.5), (6, 0.2, 3.0), wm)
    for z in range(12):    # 外壁の横の線
        cube((0, 1.09, 0.2 + z * 0.24), (6, 0.01, 0.012), mat('sl', (0.76, 0.74, 0.7), 0.7))
    # 玄関のドア（右）
    cube((1.6, 1.08, 1.05), (0.95, 0.04, 2.1), wood('door', (0.42, 0.28, 0.16), 0.4))
    cube((1.25, 1.04, 1.05), (0.04, 0.05, 0.3), mat('knob', (0.75, 0.7, 0.6), 0.25, 0.9))
    # 郵便受け（左・胸の高さ）
    bm = mat('box', (0.2, 0.22, 0.25), 0.35, 0.5)
    bx, by, bz = -0.2, 0.92, 1.15
    cube((bx, by, bz - 0.17), (0.4, 0.34, 0.02), bm)     # 底
    cube((bx, by + 0.16, bz), (0.4, 0.02, 0.36), bm)     # 背
    for sx in (-1, 1):
        cube((bx + sx * 0.2, by, bz), (0.02, 0.34, 0.36), bm)
    cube((bx, by, bz + 0.18), (0.42, 0.36, 0.02), bm)    # 天板
    lid = cube((bx, by - 0.3, bz - 0.17), (0.4, 0.02, 0.3), bm, rot=(R(80), 0, 0))   # 手前に開いたふた
    if full:
        random.seed(3)
        card = mat('card', (0.98, 0.97, 0.94), 0.6)
        red = mat('stamp', (0.82, 0.18, 0.15), 0.5)
        for col in (-0.11, 0.0, 0.11):
            for i in range(24):
                y = by - 0.14 + i * 0.012
                cube((bx + col + random.uniform(-0.01, 0.01), y, bz - 0.06 + random.uniform(-0.01, 0.04)), (0.1, 0.004, 0.148), card, rot=(random.uniform(-0.15, 0.05), random.uniform(-0.12, 0.12), 0))
                if i % 4 == 0:
                    cube((bx + col + 0.028, y - 0.003, bz + 0.02), (0.022, 0.002, 0.028), red)
        for i in range(7):   # ふたの上にこぼれた年賀状
            cube((bx - 0.12 + i * 0.04, by - 0.3 + random.uniform(-0.04, 0.04), bz - 0.15 + i * 0.004), (0.1, 0.148, 0.004), card, rot=(0, 0, random.uniform(-0.5, 0.5)))
    # 植木鉢
    cyl((-1.6, 0.6, 0.2), 0.22, 0.4, mat('pot', (0.6, 0.35, 0.22), 0.7), 32)
    sphere((-1.6, 0.6, 0.6), 0.32, noisy(mat('plant', (0.2, 0.42, 0.18), 0.7), 40, 0.3, 0.3), 16)
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.color = (1, 0.92, 0.8); sun.angle = R(2)
    so = bpy.data.objects.new('sun', sun); bpy.context.scene.collection.objects.link(so); so.rotation_euler = (R(55), 0, R(-35))
    area((0, -2.5, 2.0), 3, 60, (0.95, 0.97, 1.0), rot=(R(-80), 0, 0))
    camera((0.05, -1.0, 1.4), (-0.15, 1.0, 1.0), lens=32, fstop=3.2, focus=1.15)


reset()
if which in ('mail1', 'mail0'):    # 元日の朝の郵便受け（年賀状の束 → 空っぽ）
    mailbox(which == 'mail1')
elif which == 'kotatsu':           # 夜のこたつ（年賀状を書く）
    jikka('plain')
render(OUT + which + '.png', samples, scale)

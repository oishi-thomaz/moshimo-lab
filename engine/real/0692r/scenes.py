"""0692r のリアル背景（Blender Cycles）。usage: scenes.py -- <scene> <samples> <scale>。出力先は環境変数 REAL_BG"""
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *

R = math.radians
T = os.environ.get('REAL_TEX', 'tex') + '/'
which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)



def store(view):
    world((0.75, 0.78, 0.82), 0.6)
    floor = noisy(mat('tile', (0.86, 0.85, 0.82), 0.25, coat=0.3), 6, 0.04, 0.02)
    plane((0, 0, 0), (14, 14), floor)
    # 床のタイル目地
    for i in range(-7, 8):
        cube((i * 0.6, 0, 0.0008), (0.008, 14, 0.001), mat('grout', (0.7, 0.7, 0.68), 0.6))
        cube((0, i * 0.6, 0.0008), (14, 0.008, 0.001), mat('grout', (0.7, 0.7, 0.68), 0.6))
    wallm = noisy(mat('wall', (0.95, 0.94, 0.91), 0.7), 25, 0.03, 0.02)
    cube((0, 4.0, 1.7), (12, 0.15, 3.4), wallm)           # 奥の壁（店員の後ろ）
    cube((-5.0, 0, 1.7), (0.15, 9, 3.4), wallm)
    cube((5.0, 0, 1.7), (0.15, 9, 3.4), wallm)
    plane((0, 0, 3.4), (12, 10), mat('ceil', (0.93, 0.93, 0.92), 0.8), rot=(math.pi, 0, 0))
    # 天井の照明（細長い光）
    for x in (-2.4, 0, 2.4):
        for y in (-2.5, 0, 2.5):
            cube((x, y, 3.38), (1.2, 0.18, 0.03), emit('lamp', (1, 0.98, 0.94), 8))
    # 店員の後ろ：商品棚・たばこ棚・看板
    products_shelf(-1.6, 3.9, 2.4, 2.0, 0.4, 0, 3)
    products_shelf(1.6, 3.9, 2.4, 2.0, 0.4, 0, 5)
    sgn = imgmat('sign', T + 'sign_mart.png', 0.5)
    plane((0, 3.86, 2.75), (2.6, 0.5), sgn, rot=(R(90), 0, 0))
    cube((0, 3.92, 2.75), (2.75, 0.04, 0.6), mat('signframe', (0.3, 0.22, 0.4), 0.4))
    # レジカウンター（客側から見て手前、店員はその奥 y=2.6 あたり）
    ctr = mat('ctr', (0.55, 0.5, 0.46), 0.5)
    cube((0, 1.9, 0.5), (3.4, 0.8, 1.0), ctr, bev=0.01)
    cube((0, 1.9, 1.03), (3.5, 0.9, 0.05), noisy(mat('ctop', (0.62, 0.58, 0.52), 0.35, coat=0.2), 40, 0.05, 0.02), bev=0.008)
    cube((0, 1.48, 0.5), (3.4, 0.02, 0.96), mat('ctrfront', (0.48, 0.38, 0.62), 0.45))  # 前面に紫の帯
    reg = mat('reg', (0.18, 0.2, 0.24), 0.3, coat=0.5)
    cube((-0.9, 1.95, 1.22), (0.5, 0.42, 0.32), reg, bev=0.02)
    cube((-0.9, 1.78, 1.45), (0.36, 0.04, 0.24), emit('scr', (0.55, 0.75, 0.95), 2.0), rot=(R(-15), 0, 0))
    cube((0.9, 1.9, 1.08), (0.32, 0.22, 0.05), mat('tray', (0.2, 0.2, 0.22), 0.4))  # カルトン
    cube((1.4, 1.75, 1.2), (0.25, 0.25, 0.3), mat('stand', (0.95, 0.85, 0.3), 0.4), bev=0.01)  # ホットスナック什器
    cube((1.4, 1.75, 1.2), (0.23, 0.26, 0.26), glass('g2'), bev=0.01)
    # 客側：入口のガラス面（外は明るい通り）
    cube((0, -3.9, 1.7), (10, 0.06, 3.4), glass('front', (0.9, 0.95, 1.0), 0.05))
    out = emit('outside', (0.85, 0.9, 0.95), 1.6)
    cube((0, -6.5, 1.7), (14, 0.1, 4), out)
    for x in (-3, -1, 1, 3):
        cube((x, -3.88, 1.7), (0.08, 0.1, 3.4), mat('mullion', (0.3, 0.3, 0.32), 0.3, 1.0))
    # 客側の通路の棚（左右）と真ん中の島の棚
    products_shelf(-1.2, -1.8, 1.8, 1.4, 0.45, math.pi, 11)
    products_shelf(1.6, -1.8, 1.8, 1.4, 0.45, math.pi, 13)
    products_shelf(-3.8, -0.5, 2.6, 1.6, 0.45, R(90), 7)
    products_shelf(3.8, -0.5, 2.6, 1.6, 0.45, R(-90), 9)
    plane((0, -3.85, 2.95), (2.4, 0.42), imgmat('sign2', T + 'sign_open.png', 0.5), rot=(R(90), 0, R(180)))
    area((0, 0, 3.2), 6, 160, (1, 0.97, 0.92), rot=(0, 0, 0), size_y=6)
    area((0, -3.5, 1.8), 6, 60, (0.85, 0.9, 1.0), rot=(R(-90), 0, 0))
    if view == 'F':   # 店員側（カウンターの奥）から客を見る
        camera((0.5, 2.75, 1.55), (0.05, 0.0, 1.12), lens=28, fstop=2.8, focus=2.4)
    else:             # 客側から店員を見る
        camera((0.15, -0.9, 1.6), (0.0, 2.6, 1.45), lens=32, fstop=2.8, focus=3.2)


def storefront(kind):
    world((0.7, 0.78, 0.9), 0.3, sky=True, elev=35, rot=40)
    road = noisy(mat('road', (0.32, 0.32, 0.33), 0.85), 30, 0.08, 0.05)
    plane((0, -6, 0), (30, 10), road)
    walk = noisy(mat('walk', (0.72, 0.7, 0.66), 0.75), 12, 0.06, 0.04)
    plane((0, 1.0, 0.12), (30, 4.6), walk)
    cube((0, -1.3, 0.06), (30, 0.2, 0.14), mat('curb', (0.8, 0.79, 0.76), 0.7))
    for i in range(-12, 13):
        cube((i * 0.8, 1.0, 0.121), (0.01, 4.6, 0.002), mat('seam', (0.6, 0.58, 0.55), 0.8))
    cfg = {'mart': ('sign_mart.png', (0.94, 0.92, 0.96), (0.48, 0.35, 0.69)), 'super': ('sign_super.png', (0.96, 0.93, 0.88), (0.86, 0.47, 0.16)),
           'kippu': ('sign_kippu.png', (0.9, 0.93, 0.96), (0.16, 0.43, 0.7))}[kind]
    wallm = noisy(mat('fw', cfg[1], 0.6), 30, 0.04, 0.03)
    cube((0, 3.4, 2.0), (9, 0.3, 4.0), wallm)
    cube((0, 3.24, 3.05), (6.2, 0.1, 0.7), mat('band', cfg[2], 0.4))
    plane((0, 3.18, 3.05), (3.2, 0.6), imgmat('sg_' + kind, T + cfg[0], 0.5), rot=(R(90), 0, 0))
    if kind in ('mart', 'super'):
        # ガラスの自動ドアと窓
        cube((0, 3.22, 1.2), (2.2, 0.04, 2.3), window_glass('door'))
        frame(0, 1.2, 2.3, 2.4); cube((0, 3.19, 1.2), (0.05, 0.05, 2.4), mat('fr', (0.25, 0.25, 0.27), 0.3, 1.0))
        plane((0, 3.245, 1.25), (8.5, 2.45), emit_img('insideimg', T + 'products.png', 0.45), rot=(R(90), 0, 0))
        for x in (-2.6, 2.6):
            cube((x, 3.22, 1.3), (2.2, 0.04, 2.0), window_glass('win'))
            frame(x, 1.3, 2.3, 2.1)
        if kind == 'super':
            # 店先の野菜の台
            for j, x in enumerate((-2.6, 2.6)):
                cube((x, 2.6, 0.55), (1.8, 0.7, 0.08), wood('stand', (0.5, 0.33, 0.18)))
                for k in range(3):
                    cube((x - 0.6 + k * 0.6, 2.6, 0.65), (0.5, 0.55, 0.14), mat('crate', (0.75, 0.6, 0.35), 0.7), bev=0.01)
                    col = [(0.85, 0.15, 0.1), (0.95, 0.6, 0.1), (0.3, 0.6, 0.2)][(k + j) % 3]
                    for q in range(6):
                        sphere((x - 0.6 + k * 0.6 + (q % 3 - 1) * 0.14, 2.6 + (q // 3 - 0.5) * 0.18, 0.78), 0.07, mat('veg%d' % k, col, 0.4, coat=0.3), 16)
                cube((x, 2.6, 0.27), (0.08, 0.08, 0.54), wood('leg', (0.4, 0.27, 0.15)))
        else:
            cube((-2.4, 3.22, 1.3), (2.0, 0.04, 2.0), window_glass('win'))
            plane((-2.4, 3.245, 1.3), (2.0, 2.0), emit_img('insideimg', T + 'products.png', 0.45), rot=(R(90), 0, 0))
    else:
        # 駅のきっぷ窓口：小窓が並ぶ
        for x in (-1.4, 0.0, 1.4):
            cube((x, 3.2, 1.35), (1.1, 0.06, 0.8), window_glass('tw'))
            frame(x, 1.35, 1.2, 0.9)
            cube((x, 3.0, 0.92), (1.2, 0.4, 0.06), mat('sill', (0.75, 0.75, 0.74), 0.4))
            plane((x, 3.245, 1.35), (1.1, 0.8), emit_img('insideimg', T + 'products.png', 0.4), rot=(R(90), 0, 0))
        cube((0, 3.25, 2.2), (4.4, 0.05, 0.25), mat('stripe', (0.16, 0.43, 0.7), 0.4))
    # 植木と自販機風の箱で通りに奥行き
    cyl((-4.0, 2.8, 0.4), 0.3, 0.55, mat('pot', (0.6, 0.6, 0.58), 0.6))
    flowers(-4.0, 2.8, 0.66, 0.3, 26, seed=4, cols=[(0.2, 0.45, 0.15), (0.15, 0.4, 0.12)])
    area((4, -4, 6), 3, 350, (1, 0.95, 0.85), rot=(R(40), 0, R(40)))
    camera((0.6, -3.4, 1.45), (0.0, 3.0, 1.55), lens=30, fstop=4.0, focus=4.0)


def home():
    world((0.08, 0.08, 0.1), 0.8)
    floor = noisy(mat('tatami', (0.62, 0.56, 0.36), 0.8), 80, 0.06, 0.05)
    plane((0, 0, 0), (10, 10), floor)
    for i in range(-5, 6):
        cube((i * 0.9, 0, 0.002), (0.02, 10, 0.003), mat('tatamiedge', (0.25, 0.22, 0.15), 0.8))
    wallm = noisy(mat('hw', (0.86, 0.8, 0.7), 0.8), 25, 0.04, 0.03)
    cube((0, 2.6, 1.3), (8, 0.12, 2.6), wallm)
    cube((-3.2, 0, 1.3), (0.12, 8, 2.6), wallm)
    plane((0, 0, 2.6), (8, 8), mat('hc', (0.9, 0.88, 0.84), 0.8), rot=(math.pi, 0, 0))
    # こたつ
    fut = fabric('futon', (0.65, 0.22, 0.2), 0.9, 300)
    k = cube((0.3, 0.6, 0.25), (1.3, 1.0, 0.42), fut, bev=0.08)
    sub = k.modifiers.new('s', 'SUBSURF'); sub.levels = 2; sub.render_levels = 2
    cube((0.3, 0.6, 0.47), (1.0, 0.75, 0.04), wood('ktop', (0.45, 0.3, 0.17), 0.3))
    sphere((0.15, 0.55, 0.53), 0.06, mat('mikan', (0.95, 0.5, 0.08), 0.5), 20)
    sphere((0.3, 0.62, 0.53), 0.06, mat('mikan', (0.95, 0.5, 0.08), 0.5), 20)
    cyl((0.55, 0.5, 0.52), 0.05, 0.08, mat('cup', (0.85, 0.85, 0.82), 0.3), 24)
    # テレビ台とテレビ（つけっぱなし）
    cube((1.8, 2.3, 0.25), (1.6, 0.4, 0.5), wood('tvst', (0.3, 0.2, 0.12)))
    cube((1.8, 2.3, 0.85), (1.3, 0.06, 0.75), mat('tv', (0.03, 0.03, 0.04), 0.2, coat=1))
    cube((1.8, 2.26, 0.85), (1.22, 0.01, 0.68), emit('tvscr', (0.4, 0.55, 0.8), 1.5))
    # 窓（夕方）
    cube((-1.2, 2.55, 1.5), (1.6, 0.02, 1.1), emit('dusk', (0.95, 0.6, 0.4), 2.5))
    cube((-1.2, 2.52, 1.5), (1.7, 0.06, 1.2), mat('wf', (0.85, 0.83, 0.8), 0.5))
    cube((-1.2, 2.5, 1.5), (0.04, 0.06, 1.1), mat('wf', (0.85, 0.83, 0.8), 0.5))
    # 天井の丸い照明
    cyl((0, 0.6, 2.55), 0.35, 0.08, emit('ceilamp', (1, 0.92, 0.8), 25), 48)
    point((0, 0.6, 2.3), 120, (1, 0.85, 0.65), 0.4)
    area((-1.2, 1.8, 1.5), 1.5, 60, (1, 0.7, 0.5), rot=(R(-90), 0, 0))
    camera((0.9, -2.6, 1.55), (0.0, 1.2, 1.0), lens=30, fstop=4.0, focus=3.0)


reset()
if which in ('storeF', 'storeC'):
    store(which[-1])
elif which.startswith('shop_'):
    storefront(which.split('_')[1])
elif which == 'home':
    home()
render(OUT + which + '.png', samples, scale)

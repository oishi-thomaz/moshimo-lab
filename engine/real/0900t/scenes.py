"""0900t（テスト：もしも新大阪→品川ののぞみが満席だったら、1本でいくら儲かる？）のリアル背景。
usage: scenes.py -- <scene> <samples> <scale>
platform＝新幹線のホーム（白い車体に青い帯の架空の車両。ロゴなし）、cabin＝満席の普通車の車内"""
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
import blocky
from blocky import Person

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
R = math.radians
rnd = random.Random(900)

SHIRTS = ['#3a4a5e', '#2b3346', '#6a7a8a', '#8a5a4a', '#c8c0b0', '#4a6a5a', '#7a4a6a', '#d0a060', '#5a6a9a', '#e8e4dc', '#9a3a3a', '#3a3a3a']
HAIRS = ['#1d1a19', '#2a1a10', '#3a2a20', '#1a1a1a', '#5a4030', '#9a9a9a']
SKINS = ['#f1c9a5', '#eec29c', '#f5d3b5', '#e8b890']


def seated(x, y, z_seat, s=0.82, face=-1):
    """座った人（いつもの箱の人形）。face=-1 で -Y（カメラ側）を向く"""
    long = rnd.random() < 0.4
    p = Person('p', skin=rnd.choice(SKINS), shirt=rnd.choice(SHIRTS), pants=rnd.choice(['#2b3346', '#3a3a3a', '#4a4a5a', '#5a4a3a']),
               hair=rnd.choice(HAIRS), long=long, tie=(not long and rnd.random() < 0.35), bald=(not long and rnd.random() < 0.06), scale=s)
    p.root.location = (x, y, z_seat - 0.86 * s)
    p.root.rotation_euler = (R(90), 0, 0 if face < 0 else math.pi)
    a = rnd.choice([(-0.5, 0, -0.05), (-0.7, 0, -0.1), (-0.3, 0, 0)])
    p.pose(arms=(a, (a[0], 0, -a[2])), legs=((-math.pi / 2, 0, 0), (-math.pi / 2, 0, 0)), head=(rnd.uniform(-0.1, 0.15), rnd.uniform(-0.25, 0.25), 0))
    return p


def train(y0=6.0, n_cars=4, side=-1, x=3.3, heads=True):
    """架空の新幹線（白い車体・青い帯・ロゴなし）。ホームは -x 側。y0 から +y へ車体、y0 の手前に長い鼻"""
    white = mat('body', (0.92, 0.93, 0.94), 0.25, coat=0.6)
    blue = mat('stripe', (0.05, 0.2, 0.62), 0.3, coat=0.4)
    dark = mat('winglass', (0.03, 0.04, 0.05), 0.08, coat=1.0)
    zc = 0.75                      # 車体の中心の高さ（ホーム面が 0）
    L = 25.0 * n_cars
    cube((x, y0 + L / 2, zc), (3.36, L, 3.2), white, bev=0.75)
    cube((x, y0 + L / 2, zc - 1.75), (3.0, L, 0.4), mat('under', (0.25, 0.26, 0.28), 0.6))   # 床下
    # 鼻（長くて平たい）
    prof = [(0.0, 0.0)] + [(1.7 * math.sqrt(t / 12.0) ** 1.15, t) for t in [0.3, 0.8, 1.6, 2.7, 4.0, 5.5, 7.2, 9.0, 10.6, 12.0]]
    prof = [(r, z * 0.75) for r, z in prof]
    nose = lathe(prof, (x, y0 - 9.0 + 0.3, zc - 0.35), white, 64)
    nose.rotation_euler = (R(-90), 0, 0); nose.scale = (0.99, 0.62, 1.0)
    # 運転席の窓（鼻の上）
    cw = sphere((x, y0 - 3.6, zc + 0.42), 0.9, dark, 32); cw.scale = (0.78, 2.4, 0.3)
    # 側面：窓の帯・青い帯・ドア
    sx = x + side * 1.681
    for c in range(n_cars):
        cy = y0 + c * 25.0
        cube((sx, cy + 12.5, zc - 0.55), (0.01, 24.2, 0.22), blue)
        cube((sx, cy + 12.5, zc - 0.38), (0.01, 24.2, 0.04), blue)
        for d in (1.3, 23.7):      # ドア
            cube((sx + side * 0.002, cy + d, zc - 0.05), (0.01, 1.0, 1.9), mat('door', (0.86, 0.87, 0.88), 0.3, coat=0.5))
            cube((sx + side * 0.004, cy + d, zc + 0.35), (0.01, 0.35, 0.55), dark)
        for k in range(20):
            wy = cy + 3.2 + k * 1.0
            cube((sx + side * 0.002, wy, zc + 0.35), (0.012, 0.74, 0.6), dark)
            cube((sx + side * 0.004, wy, zc + 0.35), (0.012, 0.64, 0.5), emit('wlight', (0.95, 0.9, 0.8), 0.7))
            if heads:              # 窓ごとに乗客の頭（満席）。窓の内側に貼った影絵
                for hy in (-0.15, 0.15):
                    hcol = rnd.choice(HAIRS)
                    yy = wy + hy + rnd.uniform(-0.03, 0.03)
                    cube((sx + side * 0.007, yy, zc + 0.27), (0.006, 0.24, 0.24), mat('sk', (0.62, 0.46, 0.36), 0.7))
                    cube((sx + side * 0.008, yy, zc + 0.43), (0.006, 0.25, 0.08), mat('h' + hcol, blocky.hexcol(hcol), 0.7))
                    cube((sx + side * 0.007, yy, zc + 0.12), (0.006, 0.26, 0.12), mat('sh', (0.25, 0.27, 0.32), 0.7))
    return zc


reset()
blocky.clear_cache()
if which == 'platform':
    world(sky=True, elev=35, rot=200, strength=0.2)
    tile = noisy(mat('pftile', (0.62, 0.62, 0.6), 0.4, coat=0.15), 8, 0.06, 0.03)
    cube((-2.0, 30, -0.6), (7.2, 120, 1.2), tile)
    for i in range(-11, 3):
        cube((i * 0.5 + 0.25, 30, 0.0006), (0.008, 120, 0.001), mat('grout', (0.5, 0.5, 0.48), 0.6))
    cube((1.1, 30, 0.002), (0.32, 120, 0.004), mat('tenji', (0.95, 0.78, 0.08), 0.6))
    cube((1.55, 30, 0.003), (0.08, 120, 0.004), mat('wline', (0.95, 0.95, 0.95), 0.5))
    plane((5, 30, -1.25), (8, 140), noisy(mat('ballast', (0.42, 0.4, 0.38), 0.95), 200, 0.3, 0.5))
    for xr in (2.6, 4.0):
        cube((xr, 30, -1.15), (0.08, 140, 0.15), mat('rail', (0.55, 0.53, 0.5), 0.3, 1.0))
    zc = train(6.0, 4)
    # 屋根と柱
    roof = mat('roof', (0.8, 0.81, 0.82), 0.5)
    cube((-1.0, 30, 4.4), (9.0, 120, 0.25), roof)
    for k in range(14):
        cyl((-2.6, -6 + k * 9, 2.2), 0.16, 4.4, mat('pillar', (0.86, 0.86, 0.85), 0.4), 24)
        cube((-0.8, -6 + k * 9, 4.2), (0.9, 0.12, 0.08), emit('pflamp', (1, 0.98, 0.94), 6))
    # 奥の壁と案内板（文字なし）
    cube((-5.7, 30, 1.8), (0.2, 120, 3.6), mat('pfwall', (0.8, 0.8, 0.78), 0.6))
    for k in range(5):
        cube((-0.8, 2 + k * 14, 3.5), (1.8, 0.1, 0.45), mat('board', (0.1, 0.12, 0.16), 0.3))
        cube((-0.8, 1.94 + k * 14, 3.5), (1.6, 0.01, 0.3), emit('bd', (0.3, 0.8, 1.0) if k % 2 else (0.95, 0.8, 0.3), 1.6))
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 1.8; sun.color = (1, 0.97, 0.92); sun.angle = R(2)
    so = bpy.data.objects.new('sun', sun); bpy.context.scene.collection.objects.link(so); so.rotation_euler = (R(50), 0, R(-115))
    area((-1.0, 8, 4.1), 6, 110, (1, 0.98, 0.95), size_y=40)
    camera((-1.2, 36.0, 1.55), (2.4, 0.0, 0.7), lens=28, fstop=8, focus=8.0)
elif which == 'cabin':
    world((0.85, 0.9, 1.0), 0.5)
    plane((0, 8, 0), (3.4, 28), noisy(mat('cfloor', (0.45, 0.42, 0.4), 0.8), 30, 0.08, 0.05))
    plane((0.1, 9, 0.001), (0.55, 26), fabric('carpet', (0.38, 0.33, 0.3), 0.9, 200))
    wallm = mat('cwall', (0.92, 0.91, 0.88), 0.45, coat=0.2)
    seatm = fabric('seat', (0.12, 0.25, 0.55), 0.85, 300)
    cover = fabric('cover', (0.95, 0.95, 0.93), 0.8, 300)
    frame_m = mat('sframe', (0.7, 0.71, 0.73), 0.35, 0.5)
    for s in (-1, 1):
        cube((s * 1.68, 9, 1.25), (0.08, 26, 2.5), wallm)
        cube((s * 1.45, 9, 1.95), (0.42, 26, 0.03), mat('rack', (0.78, 0.79, 0.8), 0.3, 0.7))
        for k in range(22):
            wy = 0.8 + k * 1.04
            cube((s * 1.635, wy, 1.15), (0.02, 0.7, 0.55), emit('cwin', (0.9, 0.95, 1.0), 2.4))
    plane((0, 9, 2.35), (3.4, 26), mat('cceil', (0.95, 0.95, 0.93), 0.6), rot=(math.pi, 0, 0))
    for k in range(12):
        cube((0.1, 0.5 + k * 2.0, 2.33), (0.5, 1.5, 0.03), emit('clamp', (1, 0.99, 0.96), 2.5))
    cube((0, -3.2, 1.25), (3.4, 0.1, 2.5), wallm)
    XS = [-1.22, -0.77, -0.32, 0.6, 1.08]
    for r in range(20):
        y = 1.2 + r * 1.04
        for i, x in enumerate(XS):
            w = 0.46 if i == 1 else 0.44
            cube((x, y + 0.05, 0.42), (w, 0.5, 0.12), seatm, bev=0.03)
            cube((x, y + 0.33, 0.85), (w, 0.12, 0.85), seatm, bev=0.03)
            cube((x, y + 0.27, 1.18), (w * 0.9, 0.02, 0.22), cover)
            seated(x, y, 0.5)
        for xa, xb in ((-1.45, 0.0), (0.37, 1.3)):
            cube(((xa + xb) / 2 - 0.0, y + 0.1, 0.2), ((xb - xa), 0.06, 0.4), frame_m)
    area((0.1, 10, 2.25), 1.6, 280, (1, 0.99, 0.96), size_y=22)
    area((0, -2.5, 1.7), 2.5, 70, (0.95, 0.97, 1.0), rot=(R(-85), 0, 0))
    camera((0.1, -2.4, 1.85), (0.1, 12.0, 0.9), lens=26, fstop=6.3, focus=5.0)
render(OUT + which + '.png', samples, scale)

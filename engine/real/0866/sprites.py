"""0866（S293 もしも日本中の食べ残しが、ゼロになったら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
import rooms5
from rooms import donabe
from kit import mat, cube, sphere, noisy, cyl

HA = dict(arms=((-1.35, 0, -0.1), (-0.75, 0, -0.55)), item='hashi')      # 箸を持ったまま お腹をさする
def poses(y): return {'hara': dict(**HA, head=(0.08, 0, 0.05), yaw=y, eyes=True), 'pokan': dict(**HA, head=(0.1, 0, 0), yaw=y, mouth=True, sweat=True)}
A = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#4a7a9a', pants='#3a3a44', belly=True)
B = dict(skin='#f5d3b5', hair='#6a3c22', shirt='#e8b8a0', pants='#5a5a6a', long=True, scale=0.95)
C = dict(skin='#eec29c', hair='#2a211c', shirt='#5a7a4a', pants='#3a4452')
D = dict(skin='#f3cfae', hair='#241a18', shirt='#c8a03a', pants='#4a4a54', long=True, scale=0.95)
IT = {'hashi': HASHI, 'meg': (MEGANE, 'head')}
cast('a', A, {'stand': 'stand', **poses(0.25), 'chumon': dict(arms=((-0.6, 0, 0), (-2.9, 0, 0.1)), head=(-0.1, 0, 0), yaw=0.2, mouth=True), 'think': 'think'}, items=IT, warm=True)
cast('b', B, {**poses(0.1), 'warai': dict(base='smile', yaw=0.1, eyes=True)}, items=IT, warm=True)
cast('c', C, {k: dict(v, item=['hashi', 'meg']) for k, v in poses(-0.1).items()}, items=IT, warm=True)
cast('d', D, poses(-0.25), items=IT, warm=True)
BAN = dict(arms=((0, 0, -2.85), (0, 0, 2.85)), head=(-0.12, 0, 0), mouth=True, eyes=True)      # 家族（カニでばんざい）
cast('p', dict(skin='#eec29c', hair='#2a211c', shirt='#6a5a8a', pants='#3a3a44'), {'ban': dict(**BAN, yaw=0.2)}, warm=True)
cast('m', dict(skin='#f5d3b5', hair='#3a241a', shirt='#d88a7a', pants='#5a5a6a', long=True, scale=0.94), {'ban': dict(**BAN, yaw=-0.2)}, warm=True)
cast('k', dict(skin='#f5d3b5', hair='#2a1c16', shirt='#e8c84a', pants='#4a6a8a', scale=0.72), {'ban': dict(**BAN, yaw=0.0)}, warm=True)
cast('t', dict(skin='#f3cfae', hair='#4a2c1c', shirt='#e88aa0', pants='#6a5a7a', long=True, scale=0.68), {'ban': dict(**BAN, yaw=0.0)}, warm=True)


def mono(name, f, s, shadow=False, rot=0.0):
    if go(name):
        stage(warm=True); rooms5.tsukamu(f, s, rot=rot); kage(shadow); shoot(name)


def kani():      # ゆでガニの大皿
    cyl((0, 0, 0.01), 0.24, 0.02, mat('ozara', (0.9, 0.9, 0.88), 0.25, coat=0.5), 48, bev=0.005)
    r = noisy(mat('kani', (0.85, 0.16, 0.05), 0.4, coat=0.4), 90, 0.25, 0.3); w = mat('kanis', (0.95, 0.72, 0.55), 0.5); k = mat('kanim', (0.01, 0.01, 0.01), 0.2)
    b = cube((0, 0.02, 0.075), (0.2, 0.14, 0.075), r, bev=0.028); cube((0, -0.045, 0.06), (0.13, 0.03, 0.03), w, bev=0.01)
    for sx in (-1, 1):
        cube((sx * 0.035, -0.045, 0.128), (0.012, 0.012, 0.035), r, bev=0.003); sphere((sx * 0.035, -0.045, 0.15), 0.013, k, 16)
        for i in range(4):
            cube((sx * 0.15, 0.075 - i * 0.04, 0.085), (0.12, 0.022, 0.024), r, bev=0.006, rot=(0, sx * -0.5, sx * (0.35 - i * 0.22))); cube((sx * 0.225, 0.095 - i * 0.055, 0.075), (0.085, 0.018, 0.02), r, bev=0.005, rot=(0, sx * 0.9, sx * (0.35 - i * 0.22)))
        cube((sx * 0.13, -0.09, 0.075), (0.035, 0.1, 0.035), r, bev=0.01, rot=(0, 0, sx * 0.6)); cube((sx * 0.125, -0.155, 0.085), (0.06, 0.075, 0.045), r, bev=0.015, rot=(0, 0, sx * -0.3)); cube((sx * 0.105, -0.2, 0.095), (0.018, 0.05, 0.018), w, bev=0.005, rot=(0, 0, sx * -0.5))


def gomibako():  # 台所のゴミ箱（フタが開いている）
    g = mat('gomi', (0.1, 0.2, 0.17), 0.4, coat=0.3); d = mat('gomid', (0.05, 0.05, 0.055), 0.8)
    cube((0, 0, 0.3), (0.42, 0.34, 0.6), g, bev=0.03); cube((0, 0, 0.602), (0.35, 0.27, 0.006), d); cube((0, 0.22, 0.71), (0.42, 0.03, 0.22), g, bev=0.012, rot=(-0.35, 0, 0)); cube((0, -0.18, 0.06), (0.16, 0.06, 0.03), d, bev=0.008)


mono('prop_mori', lambda: rooms5.niku_plate(0, 0, 0, 0.16, True, 1), 3.6)
mono('prop_kara', lambda: rooms5.niku_plate(0, 0, 0, 0.16, False, 1), 3.6)
mono('prop_kani', kani, 2.6)
mono('prop_nabe', lambda: donabe(0, 0, 0, 0.2), 3.0)
mono('prop_gomi', gomibako, 1.6, True, 0.25)

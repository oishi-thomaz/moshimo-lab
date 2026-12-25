"""0864（S292 もしも宝くじの10億円を、家族で山分けしたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
import rooms5
from kit import cyl, sphere, noisy, mat

C = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#8a4a3a', pants='#3a3a44')                             # 当たった長男
A = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#5a8a7a', pants='#5a5a6a', long=True, scale=0.95)      # 妹
B = dict(skin='#eec29c', hair='#2a211c', shirt='#c8b88a', pants='#3a4452')                             # メガネの弟
D = dict(skin='#f1c9a5', hair='#6a4426', shirt='#4a5a8a', pants='#4a4a54', scale=0.97)                 # 末っ子
W0 = dict(arms=((-0.9, 0, -0.3), (-0.9, 0, 0.3)), head=(0.12, 0, 0), mouth=True)
YORO = dict(arms=((0, 0, -2.85), (0, 0, 2.85)), head=(-0.15, 0, 0), mouth=True)
GAKU = dict(arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.35, 0, 0), eyes=True)
cast('c', C, {'stand': 'stand', 'odoroki': dict(**W0, yaw=0.0), 'talk': dict(arms=((-1.5, 0, -0.5), (-0.6, 0, 0.3)), head=(-0.05, 0, 0), yaw=0.0, mouth=True), 'talk2': dict(arms=((-1.5, 0, -0.5), (-0.6, 0, 0.3)), head=(-0.02, 0, 0.05), yaw=0.0),
    'dakko': dict(arms=((-1.2, 0, 0.35), (-1.2, 0, -0.35)), head=(-0.1, 0, 0.08), yaw=0.0, eyes=True, mouth=True), 'dasu': dict(arms=((-1.5, 0, 0.1), (-1.5, 0, -0.1)), head=(0, 0, 0), yaw=0.7, mouth=True),
    'gaku': dict(**GAKU, yaw=0.0), 'think': 'think'}, warm=True)
cast('g', dict(C, hair='#dcd8d2', bald=True, mustache=True), {'dasu': dict(arms=((-1.4, 0, 0.1), (-1.4, 0, -0.1)), head=(0.12, 0, 0), yaw=0.35, mouth=True)}, warm=True)      # 91年後の長男
cast('a', A, {'odoroki': dict(**W0, yaw=0.25), 'yoro': dict(**YORO, yaw=0.1), 'morau': dict(arms=((-1.5, 0, 0.1), (-1.5, 0, -0.1)), head=(0, 0, 0), yaw=-0.7, mouth=True, eyes=True), 'ase': dict(arms=((-2.4, 0, 0.35), (-2.4, 0, -0.35)), head=(0.05, 0, 0), yaw=-0.1, mouth=True, sweat=True), 'gaku': dict(**GAKU, yaw=0.1)}, warm=True)
cast('b', B, {'odoroki': dict(**W0, yaw=-0.2, item='meg'), 'yoro': dict(**YORO, yaw=-0.1, item='meg'), 'gaku': dict(**GAKU, yaw=0.0, item='meg')}, items={'meg': (MEGANE, 'head')}, warm=True)
cast('d', D, {'odoroki': dict(**W0, yaw=-0.3), 'yoro': dict(**YORO, yaw=-0.2), 'gaku': dict(**GAKU, yaw=-0.1)}, warm=True)


def satsu(name, nx, ny, lay, s):       # 札束の山（部屋の部品のまま撮る）
    if go(name):
        stage(warm=True); rooms5.tsukamu(lambda: rooms5.satsuyama(0, 0, 0, nx, ny, lay), s); kage(False); shoot(name)


satsu('prop_yama', 7, 8, 9, 1.35)      # 10億円
satsu('prop_oku', 4, 4, 4, 2.0)        # 1億円
satsu('prop_han', 4, 4, 2, 2.0)        # 税金を引いた残り
satsu('prop_taba', 1, 1, 1, 7.0)       # 110万円
if go('prop_mikan'):
    stage(warm=True); sphere((0, 0, 0.5), 0.5, noisy(mat('mikan', (0.95, 0.42, 0.04), 0.42, coat=0.3), 25, 0.12, 0.25), 40).scale = (1, 1, 0.85); cyl((0, 0, 0.93), 0.07, 0.03, mat('heta', (0.25, 0.4, 0.12), 0.7), 8); kage(False); shoot('prop_mikan')

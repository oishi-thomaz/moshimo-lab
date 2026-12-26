"""0880（S303 もしも預けたお年玉が、全額返ってきたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
from rooms5 import tsukamu, satsutaba

PO = lambda c='#d8392e': [(0.13, 0.19, 0.012, 'plain:' + c, (0.02, 0.05, 0.12)), (0.09, 0.06, 0.016, 'plain:#fbfaf2', (0.02, 0.07, 0.12)), (0.13, 0.02, 0.016, 'gold:#e8c040', (0.02, 0.0, 0.12))]
C = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a8a6a', pants='#3a3f4a')                             # 18歳
M = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#c87a7a', pants='#6a5a5a', long=True, scale=0.97)      # 母
MW = dict(M, shirt='#e8a87a', hair='#3a2014')                                                          # 12年前の母
EPR = dict(apron='#e8dcc0')
cast('c', C, {'stand': 'stand', 'odo': dict(arms=((-0.5, 0, -0.85), (-0.5, 0, 0.85)), head=(-0.12, 0, 0), yaw=0.35, mouth=True), 'te': dict(arms=((-1.4, 0, -0.1), (-0.3, 0, 0.1)), head=(0.02, 0, 0), yaw=0.55, mouth=True), 'miru': dict(arms=((-1.4, 0, 0.2), (-1.4, 0, -0.2)), head=(0.3, 0, 0), yaw=0.0, item='po'), 'think': dict(base='think', yaw=0.0), 'gaku': dict(arms=((-0.2, 0, 0.05), (-0.2, 0, -0.05)), head=(0.4, 0, 0), yaw=0.35, eyes=True), 'ban': dict(base='happy', yaw=0.0, eyes=True)}, items={'po': PO()})
cast('m', {**M, **EPR}, {'ase': dict(arms=((-0.5, 0, -0.1), (-2.2, 0, -0.35)), head=(0.0, -0.55, 0.05), yaw=-0.25, mouth=True, sweat=True), 'ase2': dict(arms=((-0.5, 0, -0.1), (-2.2, 0, -0.35)), head=(0.0, 0.55, -0.05), yaw=-0.25, mouth=True, sweat=True), 'iu': dict(arms=((-1.2, 0, -0.4), (-1.2, 0, 0.4)), head=(0, 0, 0.05), yaw=-0.3, mouth=True), 'iu2': dict(arms=((-1.2, 0, -0.4), (-1.2, 0, 0.4)), head=(0.05, 0, 0.08), yaw=-0.3, eyes=True, mouth=True), 'kakusu': dict(arms=((-0.2, 0, -0.55), (-0.2, 0, 0.55)), head=(0, 0, 0), yaw=-0.1, sweat=True)})
cast('w', MW, {'azuka': dict(arms=((-1.4, 0, 0.1), (-0.4, 0, 0.1)), head=(0.15, 0, 0), yaw=-0.45, item='po', eyes=True, mouth=True)}, items={'po': PO()})
cast('k', dict(skin='#f1c9a5', hair='#1d1a19', shirt='#e8b83a', pants='#4a6a8a', scale=0.64), {'watasu': dict(arms=((-0.4, 0, 0), (-1.7, 0, -0.1)), head=(-0.25, 0, 0), yaw=0.6, mouth=True), 'morau': dict(arms=((0, 0, -2.3), (-1.8, 0, 0.1)), head=(-0.1, 0, 0), yaw=0.0, mouth=True, item='po')}, items={'po': (PO(), 1)})
cast('j', dict(skin='#f1c9a5', hair='#1d1a19', shirt='#26262e', pants='#26262e', scale=0.86), {'morau': dict(arms=((-0.3, 0, -0.1), (-1.8, 0, 0.1)), yaw=0.0, mouth=True, item='po')}, items={'po': (PO('#3a6ac8'), 1)})
cast('h', dict(skin='#f1c9a5', hair='#1d1a19', shirt='#6a7a8a', pants='#3a3a44', scale=0.98), {'morau': dict(arms=((-0.3, 0, -0.1), (-1.8, 0, 0.1)), yaw=0.0, item='po', eyes=True)}, items={'po': (PO('#e8c040'), 1)})
KIN = [(1.3, 1.3, 0.08, 'shoe:#4a5058', (0, 0.72, -0.5)), (0.1, 1.3, 1.0, 'shoe:#5a6068', (-0.6, 0.72, 0)), (0.1, 1.3, 1.0, 'shoe:#5a6068', (0.6, 0.72, 0)), (1.3, 0.1, 1.0, 'shoe:#6a7078', (0, 1.33, 0)), (1.3, 0.1, 1.0, 'shoe:#5a6068', (0, 0.11, 0)), (1.12, 0.04, 0.9, 'shoe:#7a8088', (0, 0.7, 0)),
       (0.09, 1.26, 1.1, 'shoe:#6a7078', (0.72, 0.72, 1.0)), (0.05, 0.26, 0.26, 'gold:#d8b040', (0.79, 0.75, 1.1)), (0.2, 0.06, 0.2, 'plain:#24262b', (-0.5, 0.03, 0.35)), (0.2, 0.06, 0.2, 'plain:#24262b', (0.5, 0.03, 0.35))]
FUDE = []
import random
random.seed(6)
for i in range(34):
    c = ['#d8392e', '#f2ece0', '#e8c040', '#3a6ac8', '#e87a9a'][i % 5]; FUDE.append((0.2, 0.28, 0.03, 'plain:' + c, (random.uniform(-0.42, 0.42), (0.3 if i % 2 else 0.88) + random.uniform(-0.04, 0.24), random.uniform(-0.3, 0.42))))
prop('prop_kinko', KIN + FUDE, rot=-6)
prop('prop_pochi', [(0.62, 0.95, 0.05, 'plain:#d8392e', (0, 0.9, 0)), (0.4, 0.3, 0.06, 'plain:#fbfaf2', (0, 1.02, 0)), (0.62, 0.07, 0.06, 'gold:#e8c040', (0, 0.66, 0)), (0.62, 0.05, 0.07, 'plain:#a82a22', (0, 1.33, 0))], rot=-14, shadow=False)
prop('prop_pochi2', [(0.62, 0.95, 0.05, 'plain:#f4eee2', (0, 0.9, 0)), (0.26, 0.26, 0.06, 'plain:#d8392e', (0, 1.04, 0)), (0.62, 0.07, 0.06, 'plain:#3a6ac8', (0, 0.66, 0)), (0.62, 0.05, 0.07, 'plain:#d8d0c0', (0, 1.33, 0))], rot=12, shadow=False)
if go('prop_yama'):          # ポチ袋の山
    stage(); random.seed(9); from blocky import M as BM, empty, box
    for i in range(110):
        q = i / 110; r = 1.15 * math.sqrt(random.random()) * (1 - q * 0.75); a = random.uniform(0, 6.28); g = empty('p%d' % i); g.location = (math.cos(a) * r, math.sin(a) * r * 0.6, 0.02 + q * 0.62 * (1 - 0.3 * r)); g.rotation_euler = (random.uniform(-0.4, 0.4), random.uniform(-0.4, 0.4), random.uniform(0, 6.28))
        c = ['#d8392e', '#f2ece0', '#e8c040', '#3a6ac8', '#e87a9a', '#d8392e'][i % 6]; box(0.24, 0.36, 0.02, BM('plain', c), g, (0, 0, 0), 0.006); box(0.15, 0.11, 0.024, BM('plain', '#fbfaf2' if i % 6 != 1 else '#d8392e'), g, (0, 0.04, 0), 0.004); box(0.24, 0.025, 0.024, BM('gold', '#e8c040'), g, (0, -0.09, 0), 0.004)
    shoot('prop_yama')

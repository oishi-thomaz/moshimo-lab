"""0877（S302 宝くじを毎年3万円、30年買い続けたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
import rooms6
from rooms5 import tsukamu

KEN = [(0.2, 0.1, 0.004, 'plain:#f2ead0', (0.02, 0.05, 0.12)), (0.17, 0.022, 0.006, 'plain:#c85a48', (0.02, 0.075, 0.12)), (0.12, 0.01, 0.006, 'plain:#6a6a70', (0.0, 0.04, 0.12))]
H = dict(skin='#e8bc94', hair='#8a857e', shirt='#7a5a4a', pants='#4a4a54', mustache=True)              # 毎年買うお父さん
HW = dict(skin='#e8bc94', hair='#3a302a', shirt='#4a7a9a', pants='#4a4a54', mustache=True)             # 30年前
W = dict(skin='#f5d3b5', hair='#6a5a50', shirt='#c88a9a', pants='#6a5a5a', long=True, scale=0.95)      # 家族
K = dict(skin='#f5d3b5', hair='#2a1c16', shirt='#e8c84a', pants='#4a6a8a', scale=0.7)
cast('h', H, {'stand': 'stand', 'odo': dict(arms=((-0.6, 0, -0.8), (-0.6, 0, 0.8)), head=(-0.2, 0, 0), yaw=0.0, mouth=True, sweat=True), 'miru': dict(arms=((-1.5, 0, -0.2), (-0.6, 0, 0.0)), head=(0.2, 0, 0), yaw=0.0, item='ken'), 'gaku': dict(arms=((-0.5, 0, 0.1), (-0.5, 0, -0.1)), head=(0.42, 0, 0), yaw=0.0, eyes=True), 'think': dict(base='think', yaw=0.0), 'inoru': dict(arms=((-1.75, 0, -0.5), (-1.75, 0, 0.5)), head=(0.15, 0, 0), yaw=0.0, eyes=True, item='ken'), 'suwaru': dict(arms=((-0.7, 0, 0.1), (-0.7, 0, -0.1)), legs=SIT, yaw=0.0, eyes=True, mouth=True), 'iu': dict(arms=((-1.35, 0, -0.45), (-1.35, 0, 0.45)), yaw=0.0, mouth=True)}, items={'ken': KEN}, warm=True)
cast('j', HW, {'niko': dict(arms=((-1.5, 0, -0.35), (-0.6, 0, 0.1)), head=(-0.05, 0, 0), yaw=0.0, item='ken', mouth=True)}, items={'ken': KEN}, warm=True)
cast('w', W, {'miru': dict(arms=((-0.6, 0, 0.15), (-2.1, 0, -0.55)), head=(0.05, 0.3, 0.1), yaw=0.2)}, warm=True)
cast('v', W, {'sanpo': dict(arms=((-0.4, 0, -0.1), (-0.4, 0, 0.1)), yaw=0.2, eyes=True, mouth=True)})
cast('k', K, {'ban': dict(base='happy', yaw=0.0, eyes=True)})
for nm, n, r, h in (('prop_yama', 620, 0.56, 0.44), ('prop_koyama', 160, 0.4, 0.12)):
    if go(nm):
        stage(warm=True); tsukamu(lambda: rooms6.kenyama(n, r, h), 2.2); kage(False); shoot(nm)
prop('prop_ken', [(1.3, 0.62, 0.02, 'plain:#f2ead0', (0, 0.9, 0)), (1.1, 0.13, 0.03, 'plain:#c85a48', (0, 1.06, 0)), (0.8, 0.05, 0.03, 'plain:#6a6a70', (-0.15, 0.86, 0)), (0.6, 0.05, 0.03, 'plain:#6a6a70', (-0.25, 0.75, 0)), (0.2, 0.2, 0.03, 'plain:#e8b83a', (0.42, 0.8, 0))], rot=-14, warm=True, shadow=False)

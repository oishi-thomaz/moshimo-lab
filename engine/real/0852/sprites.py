"""0852 の人物（ひとりでチキンを持っていた会社員・その恋人・ベンチの若い人たち）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

TORI = [(0.05, 0.05, 0.22, 'plain:#f4ecdc', (0, 0.0, 0.1)), (0.09, 0.07, 0.06, 'plain:#f4ecdc', (0, 0.0, 0.0)), (0.19, 0.17, 0.2, 'plain:#a85a20', (0, 0.0, 0.3)), (0.15, 0.14, 0.1, 'plain:#c47a34', (0, 0.0, 0.42))]
A = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#3a4660', pants='#2b3346', tie=True)                   # 会社員
B = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#e8dcc8', pants='#8a4a4a', long=True, scale=0.94)      # 会社員の横に現れた恋人
C = dict(skin='#f5d3b5', hair='#241a16', shirt='#6a4a7a', pants='#3a3a4a', long=True, scale=0.93)      # ひとりの女性
D = dict(skin='#e8bf98', hair='#3a2a20', shirt='#5a7a5a', pants='#4a4238')                             # その恋人
E = dict(skin='#eec29c', hair='#5a4030', shirt='#c8a040', pants='#3a4a6a')                             # 大学生の男
F = dict(skin='#f5d3b5', hair='#1d1a19', shirt='#d88a9a', pants='#4a4a5a', long=True, scale=0.92)      # その恋人
cast('a', A, {
    'stand': 'stand',
    'chi': dict(arms=((-1.35, 0, 0.12), (-0.5, 0, 0.1)), legs=SIT, head=(0.12, 0, 0), yaw=0.1, item='tori'),                    # ひとりでチキン
    'bikkuri': dict(arms=((-1.1, 0, -0.35), (-0.7, 0, 0.7)), legs=SIT, head=(-0.08, 0.75, 0), yaw=0.15, mouth=True, item='tori'),  # となりを見る
    'drop': dict(arms=((-0.8, 0, -0.5), (-0.7, 0, 0.7)), legs=SIT, head=(-0.08, 0.75, 0), yaw=0.15, mouth=True),
    'sumashi': dict(arms=((-1.35, 0, 0.12), (-0.5, 0, 0.1)), legs=SIT, head=(-0.1, 0, 0), yaw=0.0, mouth=True, item='tori'),    # またひとりで ほっとする
    'nayami': dict(base='phone', sweat=True, arms=((-1.3, 0, -0.3), (-1.2, 0, 0.3))),
    'think': 'think',
}, items={'tori': TORI})
cast('b', B, {'sit': dict(arms=((-0.6, 0, 0.15), (-0.6, 0, -0.15)), legs=SIT, head=(0, -0.5, 0.05), yaw=-0.15, mouth=True), 'stand': 'smile'})
cast('c', C, {'sit': dict(arms=((-1.2, 0, 0.1), (-0.5, 0, 0.1)), legs=SIT, head=(0.3, 0, 0), yaw=0.1, item='ph'), 'odoroki': dict(arms=((-0.6, 0, -0.5), (-0.6, 0, 0.5)), legs=SIT, head=(-0.1, 0.6, 0), yaw=0.1, mouth=True)})
cast('d', D, {'sit': dict(arms=((-0.5, 0, -0.1), (-0.5, 0, 0.1)), legs=SIT, head=(0, -0.45, 0), yaw=-0.1, mouth=True)})
cast('e', E, {'sit': dict(arms=((-0.5, 0, 0.1), (-0.5, 0, -0.1)), legs=SIT, head=(0.3, 0.1, 0), yaw=0.05), 'odoroki': dict(arms=((-0.6, 0, -0.5), (-0.6, 0, 0.5)), legs=SIT, head=(-0.1, 0.6, 0), yaw=0.1, mouth=True)})
cast('f', F, {'sit': dict(arms=((-0.5, 0, -0.1), (-0.5, 0, 0.1)), legs=SIT, head=(0, -0.45, 0), yaw=-0.1, mouth=True)})
prop('prop_tori', [(0.12, 0.5, 0.12, '#f4ecdc', (0, 0.25, 0)), (0.2, 0.14, 0.16, '#f4ecdc', (0, 0.06, 0)), (0.5, 0.5, 0.44, '#a85a20', (0, 0.66, 0)), (0.38, 0.24, 0.34, '#c47a34', (0, 0.98, 0))], rot=-20, shadow=False)

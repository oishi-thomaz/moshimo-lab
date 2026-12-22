"""0859 の人物（メガネの高校生たち（メガネあり・なし）・先生）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

SQ = ((-0.9, 0, 0.1), (-0.9, 0, -0.1))
KIDS = {   # 高校生（ブレザー）
    'a': dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2f3a56', pants='#4a4e5a', tie=True),
    'b': dict(skin='#f5d3b5', hair='#3a2418', shirt='#2f3a56', pants='#5a4a4a', long=True, tie=True, scale=0.94),
    'c': dict(skin='#e8bf98', hair='#2a1a10', shirt='#2f3a56', pants='#4a4e5a', tie=True, scale=1.02),
    'e': dict(skin='#f5d3b5', hair='#1a1a1a', shirt='#2f3a56', pants='#5a4a4a', long=True, tie=True, scale=0.95),
}
for k, o in KIDS.items():
    ps = {
        'megane': dict(arms=SQ, head=(0.0, 0, 0), yaw=0.0, item='megane'),                         # メガネあり
        'nashi': dict(arms=SQ, head=(-0.12, 0, 0), yaw=0.0, mouth=True),                           # 消えて びっくり
        'hosome': dict(arms=SQ, head=(0.22, 0, 0.06 if k in 'ac' else -0.06), yaw=0.0, eyes=True),   # 目を細めて のぞきこむ
    }
    if k == 'a':
        ps.update({'stand': 'stand', 'furu': dict(arms=((-0.2, 0, -0.1), (0.0, 0, 2.6)), head=(-0.05, 0, 0), yaw=0.1, mouth=True), 'think': 'think',
                   'hazukashi': dict(arms=((-2.4, 0, -0.35), (-0.2, 0, 0.1)), head=(0.25, 0, 0), yaw=0.0, eyes=True, sweat=True)})
    if k == 'c':
        ps['hatena'] = dict(arms=((-0.4, 0, -0.5), (-0.4, 0, 0.5)), head=(0.0, 0, 0.18), yaw=-0.45)
    cast(k, o, ps, items={'megane': (MEGANE, 'head')})
cast('t', dict(skin='#eec29c', hair='#6a625a', shirt='#8a8270', pants='#4a4640', belly=True, tie=True), {'yubi': dict(arms=((-0.4, 0, -0.1), (-2.0, 0, -0.35)), yaw=-0.2, mouth=True), 'komaru': dict(base='odoroki', sweat=True)})   # 先生

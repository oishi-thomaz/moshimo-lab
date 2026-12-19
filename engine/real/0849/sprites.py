"""0849 の人物（30代の娘：ベージュのセーター・白髪の父：茶色のカーディガン）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

MIKAN = [(0.1, 0.09, 0.1, 'plain:#f08a1a', (0, -0.02, 0.1))]
PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
MEMO = [(0.22, 0.3, 0.01, 'plain:#fbfaf2', (0, -0.04, 0.12)), (0.16, 0.02, 0.012, 'plain:#4a6a9a', (0, 0.06, 0.125)), (0.16, 0.02, 0.012, 'plain:#9a9a9a', (0, 0.0, 0.125)), (0.16, 0.02, 0.012, 'plain:#9a9a9a', (0, -0.06, 0.125))]
D = dict(skin='#f5d3b5', hair='#3a2418', shirt='#d8c2a0', pants='#4a4a5a', long=True)    # 娘
F = dict(skin='#e8bf98', hair='#c8c4be', shirt='#7a5a3e', pants='#4a4840', belly=True)   # 父
def person(key, opt, poses):
    if not go(*poses):
        return
    stage(warm=True); p = Person(key, **opt)
    for k, it in (('mikan', MIKAN), ('ph', PH), ('memo', MEMO)):
        p.add_item(k, it, arm=0)
    for nm, (item, eyes, kw) in poses.items():
        if go(nm):
            for k in ('mikan', 'ph', 'memo'):
                p.show(k, k == item)
            p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
person('d', D, {
    'd_stand': (None, False, dict(yaw=-0.2)),
    'd_mikan': ('mikan', False, dict(arms=((-1.4, 0, -0.1), (-0.2, 0, 0.2)), head=(-0.05, 0.25, 0), yaw=0.5, mouth=True)),     # みかんを持ったまま固まる
    'd_phone': ('ph', False, dict(arms=((-1.3, 0, -0.3), (-0.5, 0, 0.3)), head=(0.3, 0, 0), yaw=0.4)),                       # 家族のグループに共有
    'd_think': (None, False, dict(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)),
    'd_memo': ('memo', False, dict(arms=((-1.35, 0, -0.3), (-1.2, 0, 0.3)), head=(0.3, 0, 0), yaw=-0.2)),                    # 話し合いメモを読み返す
    'd_smile': (None, False, dict(arms=((-0.4, 0, -0.1), (-0.4, 0, 0.1)), head=(-0.1, 0.2, 0), yaw=0.5, mouth=True)),
})
person('f', F, {
    'f_open': (None, False, dict(arms=((-1.5, 0, -0.2), (-0.2, 0, 0.2)), head=(0, -0.2, 0), yaw=-0.5, mouth=True)),            # 縁起でもない と言いかけて
    'f_close': (None, True, dict(arms=((-0.6, 0, -0.2), (-0.2, 0, 0.2)), head=(0.2, -0.2, 0), yaw=-0.5)),                    # 口を閉じる
    'f_smile': (None, False, dict(arms=((-0.6, 0, -0.2), (-0.2, 0, 0.2)), head=(-0.05, -0.2, 0), yaw=-0.5, mouth=True)),
})

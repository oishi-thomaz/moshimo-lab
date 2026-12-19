"""0843 の人物（会社員の男・会社員の女・白髪の部長・家のパパ・高校生の娘）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

JUG = [(0.13, 0.17, 0.13, 'plain:#e8a820', (0, -0.02, 0.12)), (0.135, 0.04, 0.135, 'plain:#f6f2e6', (0, 0.085, 0.12)), (0.03, 0.12, 0.05, 'plain:#d8d8d0', (0.085, -0.02, 0.12))]
PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
A = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#eef0f2', pants='#2b3346', tie=True)            # 会社員の男（ワイシャツ）
B = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#d8c2a0', pants='#3a3a44', long=True)            # 会社員の女（ベージュのニット）
C = dict(skin='#e8bf98', hair='#b8b4ae', shirt='#5a6070', pants='#3a3a40', belly=True, tie=True)  # 白髪の部長
D = dict(skin='#f1c9a5', hair='#2a211c', shirt='#7a5a44', pants='#4a4a52')                       # 家のパパ（カーディガン）
K = dict(skin='#f5d3b5', hair='#1d1a19', shirt='#6a8ab0', pants='#3a3a4a', long=True, scale=0.9) # 高校生の娘（パーカー）
FREEZE = ((-1.3, 0, -0.3), (-0.2, 0, 0.15))
def one(key, opt, names, extra):
    if not go(*names):
        return
    stage(warm=True); p = Person(key, **opt); p.add_item('jug', JUG, arm=0); p.add_item('ph', PH, arm=0)
    for nm, (jug, ph, kw, eyes) in extra.items():
        if go(nm):
            p.show('jug', jug); p.show('ph', ph); p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
one('a', A, ['a_stand', 'a_jug', 'a_one', 'a_think', 'a_happy', 'a_calc'], {
    'a_stand': (False, False, dict(yaw=-0.2), False),
    'a_jug': (True, False, dict(arms=FREEZE, head=(-0.1, 0, 0), yaw=-0.2), False),               # ジョッキを持ったまま固まる
    'a_one': (False, False, dict(arms=((-2.9, 0, -0.1), (-0.3, 0, 0.2)), head=(-0.1, 0, 0), yaw=-0.3, mouth=True), False),  # 1！
    'a_think': (False, False, dict(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25), False),
    'a_happy': (True, False, dict(arms=((-2.4, 0, -0.2), (-0.3, 0, 0.3)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True), False),   # かんぱい
    'a_calc': (False, False, dict(arms=((-1.4, 0, -0.5), (-1.4, 0, 0.5)), head=(0.1, 0, 0), yaw=-0.2, mouth=True), False),    # 指で一瞬で計算
})
one('b', B, ['b_jug', 'b_16', 'b_happy'], {
    'b_jug': (True, False, dict(arms=FREEZE, head=(-0.1, 0, 0.1), yaw=0.3), False),
    'b_16': (False, False, dict(arms=((-2.9, 0, -0.1), (-0.3, 0, 0.2)), head=(-0.1, 0, 0), yaw=0.3, mouth=True), False),   # 16！
    'b_happy': (True, False, dict(arms=((-2.4, 0, -0.2), (-0.3, 0, 0.3)), head=(-0.15, 0, 0), yaw=0.3, mouth=True), False),
})
one('c', C, ['c_jug', 'c_confused'], {
    'c_jug': (True, False, dict(arms=FREEZE, head=(0.1, 0, 0), yaw=0.1), False),
    'c_confused': (False, False, dict(arms=((-2.2, 0, -0.75), (-0.2, 0, 0.2)), head=(0.0, 0, -0.2), yaw=0.1, mouth=True), False),
})
one('d', D, ['d_point'], {
    'd_point': (False, True, dict(arms=((-1.3, 0, -0.3), (-1.4, 0, 0.6)), head=(0.0, 0, 0), yaw=0.6, mouth=True), False),  # スマホを見せて言い張る
})
one('k', K, ['k_point'], {
    'k_point': (False, True, dict(arms=((-1.5, 0, -0.6), (-1.3, 0, 0.3)), head=(-0.05, 0, 0), yaw=-0.6, mouth=True), False),
})

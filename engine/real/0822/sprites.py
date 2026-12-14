"""0822 の人物（スマホを持った人たち）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = lambda scr: [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, scr, (0, 0.02, 0.095))]
PEOPLE = {
    'a': dict(skin='#f1c9a5', hair='#1d1a19', shirt='#3a4a6a', pants='#2b3346', tie=True),                              # 会社員の男
    'b': dict(skin='#f5d3b5', hair='#4a3022', long=True, shirt='#d88a9a', pants='#3a3a4a', skirt=True, scale=0.95),       # 若い女
    'c': dict(skin='#f1c9a5', hair='#2a2220', shirt='#7a8088', pants='#2a3a5a', scale=0.93),                              # 学生
    'd': dict(skin='#eec3a0', hair='#9a9a9a', shirt='#6a5a48', pants='#3b3f4a', belly=True, mustache=True),               # 中年の男
}
ALL = [p + s for p in PEOPLE for s in ('_stand', '_off', '_tap', '_on', '_look')] + ['c_pocket1', 'c_pocket2', 'a_think', 'a_sweat']
for key, opt in PEOPLE.items():
    names = [key + s for s in ('_stand', '_off', '_tap', '_on', '_look')] + (['c_pocket1', 'c_pocket2'] if key == 'c' else []) + (['a_think', 'a_sweat'] if key == 'a' else [])
    if not go(*names):
        continue
    stage()
    p = Person(key, **opt)
    on = p.add_item('phon', PH('emit:#9cc8ff'), arm=0)
    off = p.add_item('phoff', PH('eye:#050507'), arm=0)
    p.add_sweat()
    def st(ph=None, sw=False):
        p.show('phon', ph == 'on'); p.show('phoff', ph == 'off'); p.show('sweat', sw)
    HOLD = ((-1.25, 0, -0.35), (-0.3, 0, 0.15))
    if go(key + '_stand'):
        st(); p.pose(yaw=-0.15); shoot(key + '_stand')
    if go(key + '_off'):     # 真っ暗な画面を見て固まる
        st('off', True); p.pose(arms=HOLD, head=(0.3, 0, 0), yaw=-0.15, mouth=True); shoot(key + '_off')
    if go(key + '_tap'):     # 改札にスマホをかざす
        st('off'); p.pose(arms=((-1.45, 0, 0.1), (0, 0, 0.1)), head=(0.15, 0, 0), yaw=-0.15); shoot(key + '_tap')
    if go(key + '_on'):      # 画面がついて喜ぶ
        st('on'); p.pose(arms=((-1.5, 0, -0.35), (-2.6, 0, 0.3)), head=(0.15, 0, 0), yaw=-0.15, mouth=True); shoot(key + '_on')
    if go(key + '_look'):    # きょろきょろ
        st('off', True); p.pose(arms=((-0.6, 0, -0.1), (0, 0, 0.1)), head=(0, 0.7, 0), yaw=-0.15); shoot(key + '_look')
    if key == 'c':
        for i, z in enumerate((0.35, 0.55)):   # ポケットをたたく（財布がない）
            nm = 'c_pocket%d' % (i + 1)
            if go(nm):
                st(sw=True); p.pose(arms=((-0.15, 0, -z), (-0.15, 0, z)), head=(0.25, 0, 0), yaw=-0.1, mouth=bool(i)); shoot(nm)
    if key == 'a':
        if go('a_think'):    # 番号を思い出そうとする
            st('off'); p.pose(arms=((-1.25, 0, -0.35), (-2.3, 0, 0.75)), head=(-0.1, 0, 0.15), yaw=-0.2); shoot('a_think')
        if go('a_sweat'):
            st('off', True); p.pose(arms=((-1.25, 0, -0.35), (-0.3, 0, 0.15)), head=(0.1, 0, -0.1), yaw=-0.2, mouth=True); shoot('a_sweat')

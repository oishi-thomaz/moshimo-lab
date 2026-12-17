"""0834 の人物（20代の女性・40代の会社員の男）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = lambda scr: [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, scr, (0, 0.02, 0.095))]
PEOPLE = {
    'o': dict(skin='#eec3a0', hair='#3a3634', shirt='#f0f0ec', pants='#2b3346', belly=True, tie=True),   # 40代の会社員（ワイシャツ）
    'f': dict(skin='#f5d3b5', hair='#4a3022', long=True, shirt='#c8a0c8', pants='#4a4a5a', scale=0.95),   # 20代の女性（部屋着）
}
for key, opt in PEOPLE.items():
    names = [key + s for s in ('_stand', '_phone', '_type', '_sleep', '_happy', '_strap', '_think')]
    if not go(*names):
        continue
    stage(warm=(key == 'f')); p = Person(key, **opt); p.add_item('ph', PH('emit:#9cc8ff'), arm=0); p.add_sweat()
    def st(ph=False, sw=False):
        p.show('ph', ph); p.show('sweat', sw)
    if go(key + '_stand'):
        st(); p.pose(yaw=-0.2); shoot(key + '_stand')
    if go(key + '_phone'):   # スマホを見る
        st(True); p.pose(arms=((-1.3, 0, -0.3), (-0.3, 0, 0.15)), head=(0.3, 0, 0), yaw=-0.2); shoot(key + '_phone')
    if go(key + '_type'):    # 残業でキーボードを打つ
        st(sw=True); p.pose(arms=((-1.1, 0, -0.1), (-1.1, 0, 0.1)), head=(0.25, 0, 0), yaw=-0.1); shoot(key + '_type')
    if go(key + '_sleep'):   # まぶたが落ちる
        st(); p.eyes_closed(True); p.pose(arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.35, 0, 0.3), yaw=-0.2); shoot(key + '_sleep'); p.eyes_closed(False)
    if go(key + '_happy'):
        st(); p.pose(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_happy')
    if go(key + '_strap'):   # つり革を持って、ぱっちり起きている
        st(); p.pose(arms=((-2.9, 0, -0.1), (0, 0, 0.1)), head=(-0.05, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_strap')
    if go(key + '_think'):
        st(); p.pose(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25); shoot(key + '_think')

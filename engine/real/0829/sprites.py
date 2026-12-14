"""0829 の人物（ワイシャツの会社員の男・元事務職の女性）とヘルメット。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

HELM_HAND = [(0.34, 0.16, 0.34, 'shoe:#f2f2f0', (0, 0.12, 0.12)), (0.4, 0.03, 0.4, 'shoe:#f2f2f0', (0, 0.04, 0.12))]
BELT = [(0.54, 0.08, 0.32, 'plain:#6a4a2a', (0, 0.86, 0.0)), (0.1, 0.16, 0.08, 'plain:#3a3a3a', (0.2, 0.78, 0.17)), (0.08, 0.2, 0.06, 'plain:#c8a030', (-0.2, 0.76, 0.17))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#f2f2ee', pants='#2b3346', tie=True)                       # ワイシャツの会社員
MW = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a6a7a', pants='#4a4a3a', apron='#f0a030')              # 作業着＋安全ベスト
FW = dict(skin='#f5d3b5', hair='#3a2620', long=True, shirt='#5a6a7a', pants='#4a4a3a', apron='#f0a030', scale=0.95)
if go('m_stand', 'm_frozen1', 'm_frozen2'):
    stage(); p = Person('m', **M); p.add_sweat()
    hh = p.add_helmet(); hh.parent = p.arms[0]; hh.location = (0, -0.82, 0.05); hh.rotation_euler = (-1.45, 0, 0)   # 手に持ったヘルメット
    p.extra['hh'] = hh
    if go('m_stand'):
        p.show('hh', False); p.show('sweat', False); p.pose(yaw=-0.2); shoot('m_stand')
    for i, a in enumerate((-1.5, -1.4)):   # ヘルメットを持ち上げたまま固まる
        nm = 'm_frozen%d' % (i + 1)
        if go(nm):
            p.show('hh', True); p.show('sweat', True); p.pose(arms=((a, 0, -0.15), (-0.2, 0, 0.2)), head=(0.05, 0, 0), yaw=-0.2, mouth=True); shoot(nm)
def worker(key, opt, names):
    if not go(*names):
        return
    stage(); p = Person(key, **opt); p.add_helmet(); p.add_item('belt', BELT, body=True); p.add_sweat()
    if go(key + '_wstand'):
        p.show('sweat', False); p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), yaw=-0.2); shoot(key + '_wstand')
    if go(key + '_tired'):   # 指の皮がむけて、手を見る
        p.show('sweat', True); p.pose(arms=((-1.3, 0, -0.3), (-1.3, 0, 0.3)), head=(0.4, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_tired')
    if go(key + '_sleep'):   # ぐっすり（目をつぶって首がかくん）
        p.show('sweat', False); p.eyes_closed(True); p.pose(arms=((0, 0, -0.05), (0, 0, 0.05)), head=(0.35, 0, 0.25), yaw=-0.2); shoot(key + '_sleep'); p.eyes_closed(False)
    if go(key + '_switch'):  # 壁のスイッチを押す
        p.show('sweat', False); p.pose(arms=((-1.4, 0, -0.9), (0, 0, 0.1)), head=(0, -0.6, 0), yaw=0.6); shoot(key + '_switch')
    if go(key + '_happy'):
        p.show('sweat', False); p.pose(arms=((-2.7, 0, -0.35), (-2.7, 0, 0.35)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_happy')
    if go(key + '_look'):    # 天井の明かりを見上げる
        p.show('sweat', False); p.pose(arms=((0, 0, -0.15), (0, 0, 0.15)), head=(-0.45, 0, 0), yaw=-0.2, mouth=True); shoot(key + '_look')
worker('m', MW, ['m_wstand', 'm_tired', 'm_sleep', 'm_switch', 'm_happy', 'm_look'])
worker('f', FW, ['f_wstand', 'f_tired', 'f_happy'])

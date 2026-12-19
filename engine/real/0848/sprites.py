"""0848 の人物（会社員の男：グレーのスーツ・同僚の女・白髪の課長）と、ボーナス払いで買う予定だったテレビ。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

ENV = [(0.26, 0.15, 0.015, 'plain:#f4f0e2', (0, -0.02, 0.12)), (0.26, 0.04, 0.016, 'plain:#c84a4a', (0, 0.045, 0.121))]
ENVC = [(0.12, 0.1, 0.06, 'plain:#e8e2d0', (0, -0.02, 0.12)), (0.08, 0.06, 0.07, 'plain:#d8d0bc', (0.03, 0.02, 0.12))]
TAG = [(0.2, 0.12, 0.01, 'plain:#ffd84a', (0, -0.04, 0.12))]
MUG = [(0.11, 0.13, 0.11, 'plain:#f2f0ea', (0, 0.0, 0.13)), (0.095, 0.01, 0.095, 'plain:#2a170c', (0, 0.066, 0.13))]
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#5a5e68', pants='#4a4e58', tie=True)   # グレーのスーツ
F = dict(skin='#f5d3b5', hair='#3a2418', shirt='#8a6a8a', pants='#3a3a44', long=True)
O = dict(skin='#e8bf98', hair='#b8b4ae', shirt='#3a4050', pants='#33363e', belly=True, tie=True)
NAMES = ['m_stand', 'm_env', 'm_crush', 'm_tag', 'm_think', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_mug', 'm_sigh']
if go(*NAMES):
    stage(); p = Person('m', **M)
    for k, it in (('env', ENV), ('envc', ENVC), ('tag', TAG), ('mug', MUG)):
        p.add_item(k, it, arm=0)
    p.add_sweat()
    def P(nm, item=None, sw=False, eyes=False, **kw):
        if go(nm):
            for k in ('env', 'envc', 'tag', 'mug'):
                p.show(k, k == item)
            p.show('sweat', sw); p.eyes_closed(eyes); p.pose(**kw); shoot(nm); p.eyes_closed(False)
    P('m_stand', yaw=-0.2)
    P('m_env', 'env', arms=((-1.5, 0, -0.2), (-0.3, 0, 0.2)), head=(0.25, 0, 0), yaw=-0.2, mouth=True)           # 封筒を見る
    P('m_crush', 'envc', True, arms=((-1.3, 0, 0.1), (-0.4, 0, 0.4)), head=(0.15, 0, 0), yaw=-0.2, mouth=True)   # くしゃっ
    P('m_tag', 'tag', True, arms=((-1.4, 0, -0.1), (-0.2, 0, 0.3)), head=(-0.1, 0.3, 0), yaw=0.5, mouth=True)   # 値札を持って固まる
    P('m_think', arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25)
    for i in range(4):
        a, l = walk(i * PI / 2, 0.7)
        P('m_walk%d' % (i + 1), arms=a, legs=l, head=(0.2, 0, 0), yaw=-0.6)
    P('m_mug', 'mug', arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0.1, 0, 0), yaw=-0.2)                     # いつもどおり
    P('m_sigh', eyes=True, arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.35, 0, 0), yaw=-0.2, mouth=True)
FN = ['f_sigh', 'o_sigh', 'f_mug']
if go(*FN):
    for key, opt in (('f', F), ('o', O)):
        nms = [key + '_sigh'] + (['f_mug'] if key == 'f' else [])
        if not go(*nms):
            continue
        stage(); q = Person(key, **opt); q.add_item('mug', MUG, arm=0)
        if go(key + '_sigh'):
            q.show('mug', False); q.eyes_closed(True); q.pose(arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.35, 0, 0), yaw=0.3, mouth=True); shoot(key + '_sigh'); q.eyes_closed(False)
        if key == 'f' and go('f_mug'):
            q.show('mug', True); q.pose(arms=((-1.3, 0, -0.1), (-0.3, 0, 0.15)), head=(0.05, 0.2, 0), yaw=0.4, mouth=True); shoot('f_mug')
if go('prop_tv'):          # 大きなテレビ（台つき・画面は青く光る）
    from blocky import M as BM, empty, box
    stage()
    g = empty('tv'); g.rotation_euler = (R(90), 0, R(-15))
    box(1.6, 0.95, 0.06, BM('shoe', '#121216'), g, (0, 0.75, 0), 0.02)
    box(1.52, 0.87, 0.01, BM('emit', '#6a9ad8') if False else BM('eye', '#1a2a44'), g, (0, 0.75, 0.035), 0.005)
    box(0.5, 0.05, 0.25, BM('shoe', '#2a2a30'), g, (0, 0.02, 0), 0.01)
    box(0.08, 0.28, 0.05, BM('shoe', '#2a2a30'), g, (0, 0.17, 0), 0.01)
    shoot('prop_tv')

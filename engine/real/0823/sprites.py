"""0823 の人物（タトゥーのある若い女性・おじさん・ママと子ども）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *
TAT = TEX + 'tattoo.png'
TOWEL = [(0.34, 0.07, 0.26, 'cloth:#f4f2ec', (0, 0.585, 0.0))]
MILK = [(0.07, 0.16, 0.07, 'eye:#f6f6f2', (0, 0.06, 0.08)), (0.075, 0.03, 0.075, 'plain:#3a7ad0', (0, 0.15, 0.08))]

def person(key, opt, bath=False):
    o = dict(opt)
    if bath:   # お湯につかっている（肩から下はお湯の線で隠す）
        o['shirt'] = o['skin']
    p = Person(key, **o)
    if bath:
        p.add_item('towel', TOWEL, head=True)
    return p

# 若い女性（腕に小さな花のタトゥー・Tシャツ）
W = dict(skin='#f5d3b5', hair='#3a2620', long=True, shirt='#e8e4da', pants='#5a6a8a', scale=0.95)
if go('w_stand', 'w_wow1', 'w_wow2', 'w_walk1', 'w_walk2', 'w_walk3', 'w_walk4'):
    stage(warm=True); p = person('w', W); p.add_tattoo(TAT, arm=0)
    if go('w_stand'):
        p.pose(arms=((0, 0, -0.25), (0, 0, 0.1)), yaw=-0.2); shoot('w_stand')
    for i, a in enumerate((-0.4, -0.6)):     # 目を丸くする
        nm = 'w_wow%d' % (i + 1)
        if go(nm):
            p.pose(arms=((a, 0, -0.5), (-1.6 - i * 0.2, 0, 0.6)), head=(-0.1, 0, 0), yaw=-0.2, mouth=True); shoot(nm)
    for i in range(4):
        nm = 'w_walk%d' % (i + 1)
        if go(nm):
            a, l = walk(i * PI / 2); p.pose(arms=a, legs=l, yaw=PI * 0.85); shoot(nm)
if go('w_bath', 'w_bath2'):
    stage(warm=True); p = person('w', W, bath=True); p.add_tattoo(TAT, arm=0)
    if go('w_bath'):
        p.pose(arms=((-0.3, 0, -0.5), (0, 0, 0.2)), head=(0.05, 0, 0), yaw=-0.15); shoot('w_bath')
    if go('w_bath2'):
        p.pose(arms=((-0.3, 0, -0.5), (0, 0, 0.2)), head=(-0.15, 0, 0.08), yaw=-0.15, mouth=True); shoot('w_bath2')
if go('w_milk'):
    stage(warm=True); p = person('w', W); p.add_tattoo(TAT, arm=0); p.add_item('milk', MILK, arm=1)
    p.pose(arms=((0, 0, -0.2), (-2.2, 0, 0.5)), head=(-0.25, 0, 0), yaw=-0.2); shoot('w_milk')
# 湯船のおじさん（ちらっと見て、目をそらす）
O = dict(skin='#eec3a0', hair='#9a9a9a', bald=True, shirt='#6a5a48', pants='#3b3f4a', belly=True, mustache=True)
if go('o_bath', 'o_away'):
    stage(warm=True); p = person('o', O, bath=True)
    if go('o_bath'):
        p.pose(yaw=0.7, head=(0.05, 0.25, 0)); shoot('o_bath')
    if go('o_away'):
        p.pose(yaw=0.7, head=(0.05, -0.9, 0)); shoot('o_away')
if go('o_milk'):
    stage(warm=True); p = person('o', dict(O, shirt='#3a5a8a')); p.add_item('milk', MILK, arm=1)
    p.pose(arms=((0, 0, -0.1), (-2.2, 0, 0.5)), head=(-0.25, 0, 0), yaw=0.3); shoot('o_milk')
# 肩に小さな花のタトゥーのママと子ども
M = dict(skin='#f5d3b5', hair='#5a3a22', long=True, shirt='#c88a5a', pants='#5a4a6a', scale=0.95)
if go('m_bath', 'm_bath2'):
    stage(warm=True); p = person('m', M, bath=True)
    t = p.add_tattoo(TAT, arm=1, size=0.1); t.location = (0, -0.1, 0.088)
    if go('m_bath'):
        p.pose(arms=((0, 0, -0.2), (-0.2, 0, 0.35)), yaw=-0.3, head=(0.05, 0.2, 0)); shoot('m_bath')
    if go('m_bath2'):
        p.pose(arms=((0, 0, -0.2), (-0.2, 0, 0.35)), yaw=-0.3, head=(-0.1, 0.3, 0), mouth=True); shoot('m_bath2')
if go('kid_bath', 'kid_bath2'):
    stage(warm=True); p = person('kid', dict(skin='#f5d3b5', hair='#2a2220', shirt='#7ab0e0', pants='#2a3a5a', scale=0.68), bath=True)
    if go('kid_bath'):
        p.pose(arms=((-2.6, 0, -0.3), (-2.6, 0, 0.3)), yaw=0.4, mouth=True); shoot('kid_bath')
    if go('kid_bath2'):
        p.pose(arms=((-1.0, 0, -0.3), (-1.0, 0, 0.3)), yaw=0.4, head=(0, -0.3, 0)); shoot('kid_bath2')

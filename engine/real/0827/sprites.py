"""0827 の人物（28歳の女性・30歳の男・親せきのおばさん）。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from spr import *

PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
GLASS = [(0.08, 0.13, 0.08, 'plain:#f0b030', (0, 0.07, 0.08)), (0.082, 0.03, 0.082, 'plain:#fbf6e8', (0, 0.15, 0.08))]
PAPER = [(0.24, 0.32, 0.01, 'plain:#f6f4ec', (0, 0.1, 0.1)), (0.2, 0.03, 0.012, 'plain:#c0503a', (0, 0.22, 0.106))]
F = dict(skin='#f5d3b5', hair='#4a2c1e', long=True, shirt='#e6c8a8', pants='#4a4a5a', skirt=True, scale=0.95)   # 28歳の女性（ベージュのコート）
M = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#4a5a4a', pants='#2b2f3a', scale=1.0)                             # 30歳の男（緑のジャケット）
A = dict(skin='#eec3a0', hair='#6a6a6a', shirt='#8a4a5a', pants='#3b3f4a', belly=True, scale=0.92)              # 親せきのおばさん
WANT = {'f': ['_stand', '_phone', '_smile', '_toast', '_walk1', '_walk2', '_walk3', '_walk4'],
        'm': ['_stand', '_relax', '_toast', '_walk1', '_walk2', '_walk3', '_walk4'], 'a': ['_stand', '_talk1', '_talk2']}
def ppl(key, opt):
    want = [key + s for s in WANT[key]]
    _go = go
    def go2(*n):
        return any(x in want for x in n) and _go(*n)
    globals()['go'] = go2
    try:
        _ppl(key, opt)
    finally:
        globals()['go'] = _go
def _ppl(key, opt):
    if not go(*[key + s for s in ('_stand', '_phone', '_smile', '_relax', '_toast', '_talk1', '_talk2', '_walk1', '_walk2', '_walk3', '_walk4')]):
        return
    stage(warm=(key == 'a')); p = Person(key, **opt)
    p.add_item('ph', PH, arm=0); p.add_item('gl', GLASS, arm=0); p.add_item('pp', PAPER, arm=0)
    def st(ph=False, gl=False, pp=False):
        p.show('ph', ph); p.show('gl', gl); p.show('pp', pp)
    if go(key + '_stand'):
        st(); p.pose(arms=((0, 0, -0.1), (0, 0, 0.1)), yaw=-0.2 if key != 'm' else 0.25); shoot(key + '_stand')
    if go(key + '_phone'):
        st(ph=True); p.pose(arms=((-1.25, 0, -0.35), (-0.2, 0, 0.1)), head=(0.3, 0, 0), yaw=-0.2 if key != 'm' else 0.25); shoot(key + '_phone')
    if go(key + '_smile'):   # スマホを見たまま、ふっと笑う
        st(ph=True); p.eyes_closed(True); p.pose(arms=((-1.25, 0, -0.35), (-0.2, 0, 0.1)), head=(0.15, 0, 0.1), yaw=-0.2 if key != 'm' else 0.25, mouth=True); shoot(key + '_smile'); p.eyes_closed(False)
    if go(key + '_relax'):   # 肩の力が抜ける
        st(); p.pose(arms=((0.05, 0, -0.35), (0.05, 0, 0.35)), head=(-0.2, 0, -0.1), yaw=0.25, mouth=True); shoot(key + '_relax')
    if go(key + '_toast'):
        st(gl=True); p.pose(arms=((-2.3, 0, -0.2), (0, 0, 0.1)), head=(-0.1, 0, 0), yaw=-0.2 if key != 'm' else 0.25, mouth=True); shoot(key + '_toast')
    for i in range(2):
        nm = key + '_talk%d' % (i + 1)
        if go(nm):
            st(); p.pose(arms=((-0.9 - i * 0.3, 0, -0.3), (0, 0, 0.1)), head=(0.05, 0.2, 0), yaw=0.5, mouth=not i); shoot(nm)
    for i in range(4):       # 並んで歩く（後ろ姿・手をつなぐ側の手は下ろしたまま）
        nm = key + '_walk%d' % (i + 1)
        if go(nm):
            st(pp=(key == 'f')); a, l = walk(i * PI / 2)
            arms = ((-0.6, 0, -0.1), (0.05, 0, 0.12)) if key == 'f' else ((0.05, 0, -0.12), a[1])
            p.pose(arms=arms, legs=l, yaw=PI * 0.92); shoot(nm)
ppl('f', F); ppl('m', M); ppl('a', A)

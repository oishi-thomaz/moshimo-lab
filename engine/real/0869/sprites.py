"""0869（S288 もしも日本中のおならに、色がついたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

A = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#3a4a6a', pants='#2b3346', tie=True)
B = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#e8e2d8', pants='#5a5a6a', long=True, scale=0.95)
C = dict(skin='#eec29c', hair='#b8b2aa', shirt='#6a6a72', pants='#3a3a44', tie=True, belly=True)
D = dict(skin='#f3cfae', hair='#2a1c16', shirt='#7a9a8a', pants='#4a4a54', long=False, scale=0.97)
F = dict(skin='#f5d3b5', hair='#6a4426', shirt='#c88a9a', pants='#5a4a5a', long=True, scale=0.93)
U = dict(skin='#f1c9a5', hair='#2a211c', shirt='#8a8f98', pants='#3a4452')                                # 顔を見せない人（うしろ姿だけ）
TE = ((-0.9, 0, 0.15), (-0.9, 0, -0.15))
def mina(y=0.0, meg=False):
    m = ['meg'] if meg else []
    return {'mae': dict(arms=TE, head=(0.1, 0, 0), yaw=y, item=m), 'miru': dict(arms=TE, head=(0.05, 0.75, 0), yaw=y + 0.25, item=m, mouth=True), 'heiki': dict(arms=TE, head=(0.12, 0, 0.03), yaw=y, item=m, eyes=True)}
IT = {'meg': (MEGANE, 'head')}
cast('a', A, {'stand': 'stand', **mina(), 'think': dict(base='think', yaw=0.0), 'sasu': dict(arms=((-0.9, 0, 0.15), (0, 0, 1.65)), head=(0, 0.7, 0), yaw=0.2, mouth=True)}, items=IT)
cast('b', B, {**mina(), 'tachi': dict(arms=((-0.1, 0, -0.05), (-0.1, 0, 0.05)), head=(-0.15, 0, 0), yaw=0.1, mouth=True, sweat=True), 'sasu': dict(arms=((0, 0, -1.65), (-0.9, 0, -0.15)), head=(0, -0.7, 0), yaw=-0.2, mouth=True)}, items=IT)
cast('c', C, {**mina(), 'tachi': dict(arms=((-0.1, 0, -0.05), (-0.1, 0, 0.05)), head=(-0.15, 0, 0.08), yaw=-0.15, eyes=True), 'hazu': dict(arms=((-2.4, 0, 0.35), (-0.9, 0, -0.2)), head=(0.15, 0, 0.1), yaw=0.0, mouth=True, sweat=True)}, items=IT)
cast('d', D, {**mina(0.0, True), 'tachi': dict(arms=((-0.1, 0, -0.05), (-2.35, 0, -0.35)), head=(0.05, 0, 0), yaw=0.0, item='meg', sweat=True)}, items=IT)
cast('f', F, {'tachi': dict(arms=((-2.35, 0, 0.35), (-0.1, 0, 0.05)), head=(0.05, 0, 0), yaw=-0.1, eyes=True), 'neru': dict(arms=((-0.2, 0, -0.05), (-0.2, 0, 0.05)), head=(0.0, 0, 0.12), yaw=0.0, eyes=True, mouth=True), 'warai': dict(arms=((-2.3, 0, -0.75), (-0.2, 0, 0.1)), head=(-0.05, 0, 0.08), yaw=0.0, eyes=True, mouth=True)})
cast('u', U, {'ushiro': dict(arms=((-0.05, 0, -0.08), (-0.05, 0, 0.08)), yaw=PI * 0.95)})

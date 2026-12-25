"""0868（S290 もしも子どもが、高校までずっと私立だったら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *

BO = lambda c: [(0.47, 0.2, 0.45, 'cloth:' + c, (0, 0.52, 0.0)), (0.6, 0.03, 0.58, 'cloth:' + c, (0, 0.43, 0.02))]      # 園児の帽子
KABAN = [(0.26, 0.2, 0.08, 'shoe:#e8b83a', (0.16, 0.9, 0.2)), (0.045, 0.62, 0.02, 'shoe:#e8b83a', (-0.02, 1.2, 0.155))]
RAN = [(0.36, 0.4, 0.18, 'shoe:#a83232', (0, 1.2, -0.24)), (0.05, 0.42, 0.03, 'shoe:#8a2828', (-0.16, 1.27, 0.155)), (0.05, 0.42, 0.03, 'shoe:#8a2828', (0.16, 1.27, 0.155))]
P = dict(skin='#f1c9a5', hair='#1d1a19', shirt='#2c3a5a', pants='#26324c', tie=True)                    # スーツのパパ
Q = dict(skin='#f5d3b5', hair='#4a2c1c', shirt='#e8d8c8', pants='#c8b0a0', long=True, skirt=True, scale=0.95)   # ママ
K = dict(skin='#f5d3b5', hair='#2a1c16', shirt='#7a9ac8', pants='#3a4a6a', scale=0.6)                   # 園児
MOTSU = lambda s: dict(arms=((-0.15, 0, -0.35), (-0.5, 0, 0.75)) if s > 0 else ((-0.5, 0, -0.75), (-0.15, 0, 0.35)))
cast('p', P, {'stand': 'stand', 'niko': dict(**MOTSU(-1), yaw=0.15, mouth=True, eyes=True), 'katamaru': dict(**MOTSU(-1), head=(0.12, 0.35, 0), yaw=0.15, mouth=True, sweat=True), 'atama': dict(arms=((-2.4, 0, 0.35), (-2.4, 0, -0.35)), head=(0.2, 0, 0), yaw=0.1, sweat=True, mouth=True), 'think': 'think', 'warai': dict(base='smile', yaw=0.2)})
cast('q', Q, {'niko': dict(**MOTSU(1), yaw=-0.15, mouth=True, eyes=True), 'katamaru': dict(**MOTSU(1), head=(0.12, -0.35, 0), yaw=-0.15, mouth=True, sweat=True), 'dentaku': dict(arms=((-1.3, 0, 0.2), (-1.5, 0, -0.35)), head=(0.3, 0, 0), yaw=-0.1, item='den', mouth=True), 'warai': dict(base='smile', yaw=-0.2)}, items={'den': [(0.17, 0.24, 0.03, 'shoe:#3a3f48', (0.06, 0.05, 0.1)), (0.13, 0.05, 0.01, 'emit:#b8d8a8', (0.06, 0.12, 0.12))]})
cast('k', K, {'niko': dict(arms=((-0.1, 0, -0.5), (-0.1, 0, 0.5)), yaw=0.0, item=['bo', 'kab'], mouth=True), 'odoroki': dict(arms=((-0.6, 0, -0.9), (-0.6, 0, 0.9)), head=(-0.05, 0.4, 0), yaw=0.1, item=['bo', 'kab'], mouth=True), 'ban': dict(arms=((0, 0, -2.4), (0, 0, 2.4)), head=(-0.12, 0, 0), yaw=0.0, item=['bo', 'kab'], mouth=True, eyes=True)}, items={'bo': (BO('#e8c84a'), 'head'), 'kab': (KABAN, 'body')})
cast('s', dict(K, shirt='#e8e4da', pants='#3a4a6a', scale=0.72), {'ran': dict(arms=((-0.9, 0, -0.1), (-0.9, 0, 0.1)), yaw=0.35, item='ran', mouth=True)}, items={'ran': (RAN, 'body')})      # 小学生
cast('c', dict(K, shirt='#26262e', pants='#26262e', scale=0.88), {'chu': dict(arms=((-0.2, 0, -0.1), (-1.0, 0, -0.2)), yaw=0.0)})      # 中学生
cast('h', dict(K, shirt='#6a7a6a', pants='#3a3a44', scale=0.98), {'kou': dict(base='smile', yaw=-0.2)})      # 高校生

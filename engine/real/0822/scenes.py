"""0822（S240 もしも日本中のスマホが、24時間止まったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *

T = os.environ.get('REAL_TEX', 'tex') + '/'
which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which == 'gate':      # 朝の駅の改札
    station('gate')
elif which == 'street':  # 待ち合わせの歩道
    street(False)
elif which == 'storeF':  # コンビニのレジ（店員側から客を見る）
    store('F', T)
elif which == 'dinN':    # 夜の家（12時間後）
    dining('night', 'none', 'wide')
render(OUT + which + '.png', samples, scale)

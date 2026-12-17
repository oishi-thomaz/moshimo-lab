"""0839（S250 もしも1か月、1日3回 1分だけ本気で動いたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which == 'stairs':     # 駅の階段（横にエスカレーター）
    stairs()
elif which == 'street':   # 昼のビルの谷間の歩道
    street(False)
elif which == 'park':     # 夕方の公園（冬）
    park('winter', 'path')
render(OUT + which + '.png', samples, scale)

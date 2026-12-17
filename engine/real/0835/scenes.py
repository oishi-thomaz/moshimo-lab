"""0835（S255 もしも日本中の家から、マイカーが消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'house1':     # 郊外の家の駐車場（ミニバンあり）
    carport(True)
elif which == 'house0':   # ミニバンが消えた
    carport(False)
elif which == 'city':     # 東京のビルの谷間の歩道
    street(False)
elif which == 'bus':      # 地方の駅前のバス停
    carport(False, 'busstop')
render(OUT + which + '.png', samples, scale)

"""0833（S248 もしも1か月、毎朝 同じ時間に起きたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'noon':        # 土曜の昼12時（日が差す寝室）
    yoshitsu('noon')
elif which == 'morning':   # 朝7時の寝室
    yoshitsu('morning')
elif which == 'night':     # 日曜の夜（枕もとのスタンドだけ）
    yoshitsu('read')
elif which == 'gate':      # 月曜の朝の駅の改札
    station('gate')
render(OUT + which + '.png', samples, scale)

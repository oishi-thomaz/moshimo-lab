"""0847（S260 もしも1か月、週末にバドミントンをしたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which == 'gym':         # 土曜の朝の市民体育館
    gym('morning')
elif which == 'gymE':      # 夕方の体育館
    gym('evening')
elif which == 'living':    # 夜のリビング（ソファ）
    living('clean')
render(OUT + which + '.png', samples, scale)

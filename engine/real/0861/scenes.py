"""0861（S280 もしも日本中の銭湯が、一斉に消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *
from rooms4 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
SCENES = {
    'aru': lambda: sento(True),         # 冬の夕方の商店街の銭湯
    'nai': lambda: sento(False),        # 空き地
    'heya': lambda: oneroom('night'),   # だれとも話さない夜
    'yasumi': lambda: onsen('lounge'),  # 湯上がりの休けい所（毎日だれかと会う場所）
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

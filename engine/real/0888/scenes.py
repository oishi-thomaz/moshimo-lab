"""0888（S313 毎日1回のコンビニを、43年続けたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *
from rooms4 import *
from rooms5 import *
from rooms6 import *
from rooms7 import *

T = os.environ.get('REAL_TEX', 'tex') + '/'
which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
SCENES = {
    'reji': lambda: store('C', T),  # コンビニのレジ
    'tana': lambda: store('F', T),  # コンビニの店内
    'kuruma': lambda: carport(True),  # 車のある家
    'heya': lambda: oneroom('night'),  # 家
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

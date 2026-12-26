"""0878（S299 もしも会社の飲み会に、残業代が出たら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
SCENES = {
    'za': lambda: party(),  # 座敷の飲み会
    'michi': lambda: nomiya(),  # 夜の飲み屋の通り
    'kai': lambda: office('floor'),  # 次の日の会社
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

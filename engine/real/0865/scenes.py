"""0865（S282 もしも映画館の300席が全部満席だったら、1回の上映でいくら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *
from rooms4 import *
from rooms5 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
SCENES = {
    'man': lambda: eigakan('full', 'on'),  # 300席ぜんぶに人
    'suki': lambda: eigakan('few', 'on'),  # ふだんの客席
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

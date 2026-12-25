"""0864（S292 もしも宝くじの10億円を、家族で山分けしたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'kara': lambda: kotatsu_kane(0),  # こたつの上に何もない（札束の山は prop で重ねる）
    'heya': lambda: oneroom('night'),  # きょうだいの部屋
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

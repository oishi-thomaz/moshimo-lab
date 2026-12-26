"""0876（S296 3週間、ベッドから出なかったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'heya': lambda: yoshitsu('noon'),  # 昼の寝室
    'ken': lambda: hospital('room'),  # 研究の病室
    'michi': lambda: park('spring', 'path'),  # 公園の道
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

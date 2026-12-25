"""0869（S288 もしも日本中のおならに、色がついたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'kaigi': lambda: kaigi(),  # しーんとした会議室
    'ere': lambda: elevator(),  # 満員のエレベーター
    'tosho': lambda: toshokan(),  # 静かな図書館
    'neru': lambda: yoshitsu('dark'),  # 寝ている間
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

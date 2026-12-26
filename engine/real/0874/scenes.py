"""0874（S295 毎日タバコ1箱を、30年吸ったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'kitsu': lambda: kitsuen(),  # 会社の裏の喫煙所
    'kai': lambda: office('dim'),  # オフィス
    'kuruma': lambda: carport(True),  # 新車のミニバン
    'nashi': lambda: carport(False),  # 灰になったあと
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

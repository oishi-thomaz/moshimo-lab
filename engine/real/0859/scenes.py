"""0859（S275 もしも日本中のメガネが、一瞬で消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'seki': lambda: classroom('seats'),                  # 教室（黒板の側から席を見る）
    'ita': lambda: classroom('board', TEX + 'ita.png'),  # 席から見た黒板
    'roka': lambda: gakko_roka(),                        # 学校の廊下
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

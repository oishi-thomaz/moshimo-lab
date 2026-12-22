"""0858（S281 もしも日本中の恋人が、3か月で結婚したら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'cafe': lambda: cafe(),               # 窓ぎわのカフェ
    'neru': lambda: yoshitsu('morning'),  # 朝の寝室（寝相）
    'living': lambda: living('clean'),    # 夜のリビング（トイレットペーパーの向き）
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

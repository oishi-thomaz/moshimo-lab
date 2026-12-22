"""0857（S273 もしも1か月、毎日 果物をひとつ食べたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'kara': lambda: kotatsu_room(None, 0, 'day', 'close'),   # こたつの上の空っぽのカゴ
    'yama': lambda: kotatsu_room(None, 20, 'day', 'close'),  # みかんが山盛り
    'wide': lambda: kotatsu_room(None, 9, 'night', 'wide'),  # 夜のこたつ
    'office': lambda: office('floor'),                       # 会社のフロア
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

"""0862（S276 もしも日本中のパパが、半年 育休を取ったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'office': lambda: office('floor'),                 # 空っぽになったフロア
    'yoake': lambda: dining('night', 'none', 'wide'),  # 朝5時のミルク
    'park': lambda: park('winter', 'bench'),           # 平日の昼の公園
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

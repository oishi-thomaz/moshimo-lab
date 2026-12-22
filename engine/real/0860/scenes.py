"""0860（S271 もしも1か月、毎朝 朝ごはんを食べたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'asa0': lambda: asagohan(0),                       # 空っぽのお皿
    'asa1': lambda: asagohan(1),                       # おにぎり
    'asa2': lambda: asagohan(2),                       # ＋卵焼き
    'asa3': lambda: asagohan(3),                       # ＋お茶
    'dai': lambda: dining('morning', 'none', 'wide'),  # 冬の朝の台所
    'office': lambda: office('floor'),                 # 昼前の会議
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

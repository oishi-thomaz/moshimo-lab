"""0879（S297 2週間、加工食品だけで暮らしたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'rei': lambda: reizo_kashi(),  # 加工食品だらけの冷蔵庫
    'byo': lambda: hospital('room'),  # 泊まりの部屋
    'te': lambda: yushoku('fish'),  # 手作りの食卓
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

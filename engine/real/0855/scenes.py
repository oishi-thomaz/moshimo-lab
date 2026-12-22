"""0855（S278 もしも日本中の荷物が、全部置き配になったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'roka': lambda: roka(),          # マンションの廊下の玄関ドア
    'heya': lambda: oneroom('day'),  # 部屋の中（昼）
    'full': lambda: truck(True),     # 荷物でいっぱいのトラック
    'kara': lambda: truck(False),    # 夕方には空っぽのトラック
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

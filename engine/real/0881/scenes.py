"""0881（S305 もしもランチ代が、全部会社持ちだったら？ ／0870 の作り直し）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'regi': lambda: teishoku('regi'),  # 定食屋のレジ
    'zen': lambda: teishoku('zen'),  # から揚げ定食
    'koen': lambda: park('winter', 'bench'),  # 昼休みの公園
    'sha': lambda: shacho(),  # 社長室（2026/12/26 作り直しで足した）
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

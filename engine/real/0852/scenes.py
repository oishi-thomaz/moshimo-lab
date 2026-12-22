"""0852（S279 もしも日本中の独身に、一斉に恋人ができたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'eki': lambda: ekimae_xmas(),      # クリスマス前の夕方の駅前のベンチ
    'heya': lambda: oneroom('night'),  # 夜のワンルーム（メッセージの返し方に悩む）
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

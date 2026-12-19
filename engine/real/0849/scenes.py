"""0849（S268 もしも日本中の親が、元気なうちに終活したら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which in ('mess', 'neat'):   # お正月の実家のこたつ（押し入れの荷物 → 段ボール）
    jikka(which)
elif which == 'house':          # 郊外の一戸建て（車のない実家）
    carport(False, 'house')
elif which == 'train':          # 帰りの電車
    train_car()
render(OUT + which + '.png', samples, scale)

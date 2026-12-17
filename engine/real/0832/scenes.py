"""0832（S254 もしも日本中の中学受験が、一斉に消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which == 'juku1':      # 夜10時の塾の前（迎えの車の列）
    juku_night(True)
elif which == 'juku0':    # 車の列が消えた
    juku_night(False)
elif which == 'dining':   # 夜9時の家のダイニング
    dining('night', 'none', 'wide')
elif which == 'park':     # 公園（冬）
    park('winter', 'path')
render(OUT + which + '.png', samples, scale)

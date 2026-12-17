"""0830（S247 もしも1か月、真っ暗な部屋で寝たら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'tv':          # 夜の寝室：テレビと豆電球がつけっぱなし
    yoshitsu('tv')
elif which == 'dark':      # 真っ暗（カーテンのすき間の月明かりだけ）
    yoshitsu('dark')
elif which == 'morning':   # 2週間後の朝
    yoshitsu('morning')
elif which == 'unplug':    # 1か月後：テレビのコンセントが抜いてある
    yoshitsu('unplug')
render(OUT + which + '.png', samples, scale)

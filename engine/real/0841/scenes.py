"""0841（S258 もしも1か月、毎晩 夜10時台に寝たら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'tv':          # 夜0時半の寝室（テレビと豆電球がつけっぱなし）
    yoshitsu('tv')
elif which == 'dark':      # 明かりが落ちた寝室
    yoshitsu('dark')
elif which == 'morning':   # 朝の寝室
    yoshitsu('morning')
elif which == 'dining':    # 夜のダイニング（スマホの充電はここ）
    dining('night', 'none', 'wide')
render(OUT + which + '.png', samples, scale)

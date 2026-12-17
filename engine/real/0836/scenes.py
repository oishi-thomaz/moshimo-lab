"""0836（S249 もしも1か月、寝る前に30分 本を読んだら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'dark':        # 夜の寝室（明かりを消して、スマホだけ）
    yoshitsu('dark')
elif which == 'read':      # 枕もとのスタンドで本を読む
    yoshitsu('read')
elif which == 'morning':   # 朝の寝室
    yoshitsu('morning')
elif which == 'dining':    # 夜のダイニング（充電器の引っ越し先）
    dining('night', 'none', 'wide')
render(OUT + which + '.png', samples, scale)

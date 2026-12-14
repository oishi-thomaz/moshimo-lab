"""0828（S237 もしも1か月、毎晩 野菜たっぷりの鍋にしたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *

T = os.environ.get('REAL_TEX', 'tex') + '/'
which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which == 'low0':      # 冬の夜の食卓（何もない。弁当はスプライトで置く）
    dining('night', 'none', 'low')
elif which == 'low1':    # 食卓の真ん中に土鍋
    dining('night', 'nabe', 'low')
elif which == 'wide':    # ダイニング全体（土鍋）
    dining('night', 'nabe', 'wide')
elif which == 'fridge':  # 空になった冷蔵庫
    open_fridge(0)
elif which == 'store':   # スーパー（もしもマート）のレジ前
    store('F', T)
render(OUT + which + '.png', samples, scale)

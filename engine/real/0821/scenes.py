"""0821（S234 もしも1か月、毎朝 納豆を1パック食べたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>。出力先は環境変数 REAL_BG"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)

reset()
if which == 'dinT':      # 冬の朝の食卓に寄る（0秒目：ごはんの上で納豆が開く）
    dining('morning', 'rice', 'low')
elif which == 'dinM':    # ダイニング全体
    dining('morning', 'rice', 'wide')
elif which == 'bed':     # 和室の布団（寒い朝）
    bedroom('morning')
elif which == 'fridge':  # 1か月後の冷蔵庫（白いパックが並ぶ）
    open_fridge(6)
render(OUT + which + '.png', samples, scale)

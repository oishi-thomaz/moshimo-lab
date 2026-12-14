"""0826（S236 もしも1か月、毎日20分 緑の中で過ごしたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'street0':   # ビルの谷間（緑なし）
    street(False)
elif which == 'street1': # 一瞬で木と芝生が生えた
    street(True)
elif which == 'bench':   # 近所の公園のベンチ
    park('summer', 'bench')
elif which == 'path':    # 帰り道の並木道
    park('summer', 'path')
render(OUT + which + '.png', samples, scale)

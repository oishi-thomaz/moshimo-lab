"""0854（S270 もしも1か月、毎日だれかと5分しゃべったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'dark': lambda: oneroom('dark'),                   # 夜のワンルーム（スマホは黙ったまま）
    'ring': lambda: oneroom('ring'),                   # 着信で部屋が明るくなる
    'night': lambda: oneroom('night'),                 # 明かりのついた夜のワンルーム
    'kyuto': lambda: kyutoshitsu(),                    # 昼休みの給湯室
    'jikka': lambda: dining('night', 'none', 'wide'),  # 実家の台所の夜（母との電話）
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

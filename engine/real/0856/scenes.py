"""0856（S274 もしも日本中の女性から、生理痛が消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
    'train': lambda: train_car(),       # 朝の電車
    'office': lambda: office('floor'),  # 会社のフロア
    'hiki1': lambda: hikidashi(True),   # 机の引き出し（痛み止めの箱）
    'hiki0': lambda: hikidashi(False),  # 箱が消えた引き出し
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

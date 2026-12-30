"""0882（S306 朝6時に起きて、深夜1時まで起きてたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *
from rooms4 import *
from rooms5 import *
from rooms6 import *
from rooms7 import *

T = os.environ.get('REAL_TEX', 'tex') + '/'
which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
SCENES = {
    'yo': lambda: yoshitsu('read'),  # 深夜の寝室（枕もとの明かりだけ）
    'ken': lambda: hospital('room'),  # 研究の部屋
    'nidai': lambda: truck(True),  # 運送の仕事
    'asa': lambda: yoshitsu('morning'),  # 朝まで起きていた
}
reset()
SCENES[which]()
render(OUT + which + '.png', samples, scale)

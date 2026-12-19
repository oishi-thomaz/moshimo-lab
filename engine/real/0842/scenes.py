"""0842（S262 もしも日本中のパパに、陣痛が来たら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *
from rooms2 import *
from rooms3 import *

which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which == 'hall':        # 産科の廊下（ベンチ・引き戸）
    hospital('hall')
elif which == 'room':      # 陣痛室のベッド
    hospital('room')
elif which == 'dining':    # 夜のダイニング（パパたちのグループ）
    dining('night', 'none', 'wide')
render(OUT + which + '.png', samples, scale)

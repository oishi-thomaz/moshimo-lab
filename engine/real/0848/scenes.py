"""0848（S264 もしも日本中の冬のボーナスが、一斉に消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'office':      # 12月の給料日のオフィス（窓ぎわ）
    office('window')
elif which == 'living':    # 家のリビング（買う予定だったテレビの前）
    living('clean')
elif which == 'party':     # 忘年会の座敷
    party()
elif which == 'town':      # 2次会のない 夜の帰り道
    night_town(-99)
render(OUT + which + '.png', samples, scale)

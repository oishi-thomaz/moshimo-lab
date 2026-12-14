"""0825（S243 もしも会社から、氷河期世代が一斉に消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'officeF':    # 朝のオフィス（机の島）
    office('floor')
elif which == 'officeD':  # 夕方のオフィス（少し暗い）
    office('dim')
elif which == 'party':    # 会社の忘年会（座敷）
    party()
render(OUT + which + '.png', samples, scale)

"""0829（S245 もしも日本中の事務職が、一斉に職人になったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'officeF':   # オフィス（机の島）
    office('floor')
elif which == 'site':    # 朝の工事現場
    site()
elif which == 'room0':   # 新しいマンションの部屋（明かりがつく前）
    new_room(False)
elif which == 'room1':   # 初めて明かりがついた
    new_room(True)
render(OUT + which + '.png', samples, scale)

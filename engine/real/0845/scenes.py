"""0845（S263 もしも日本中の会社が、週休3日になったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'office':      # オフィスの島（奥の壁にカレンダーを重ねる）
    office('floor')
elif which == 'morning':   # 水曜の朝の寝室
    yoshitsu('morning')
elif which == 'street':    # 平日の昼の歩道
    street(False)
elif which == 'park':      # 水曜の公園
    park('winter', 'path')
render(OUT + which + '.png', samples, scale)

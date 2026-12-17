"""0834（S246 もしも日本中の人が、毎晩7時間寝られるようになったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'town1':       # 夜中1時の街（窓の明かりがついている）
    night_town(-99)
elif which == 'town0':     # 明かりが一斉に消えた
    night_town(99)
elif which == 'bed':       # 夜の寝室（テレビと豆電球）
    yoshitsu('tv')
elif which == 'overtime':  # 残業中のオフィス（暗め）
    office('dim')
elif which == 'meeting':   # 午後のオフィス（窓ぎわ）
    office('window')
elif which == 'car':       # 朝の電車の車内
    train_car()
render(OUT + which + '.png', samples, scale)

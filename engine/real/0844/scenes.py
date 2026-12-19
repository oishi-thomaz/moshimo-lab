"""0844（S259 もしも1か月、毎日コーヒーを3杯飲んだら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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


def mugs(full):
    """食卓の上に マグカップ3つ（full でコーヒーが入る）"""
    cols = [(0.92, 0.92, 0.9), (0.85, 0.42, 0.32), (0.32, 0.5, 0.72)]
    for i, x in enumerate((-0.26, 0.0, 0.26)):
        y = 0.55 + (0.06 if i == 1 else 0)
        m = mat('mug%d' % i, cols[i], 0.3, coat=0.6)
        cyl((x, y, 0.79), 0.06, 0.12, m, 40)
        cyl((x, y, 0.849), 0.052, 0.004, mat('inside', (0.95, 0.94, 0.9), 0.3) if not full else mat('coffee', (0.12, 0.06, 0.03), 0.08, coat=1.0), 40)
        tor = cyl((x + 0.07, y, 0.79), 0.03, 0.015, m, 24, rot=(R(90), 0, 0))


reset()
if which in ('mugs0', 'mugs1'):   # 冬の朝の台所の食卓と、マグカップ3つ
    dining('morning', 'none', 'table')
    mugs(which == 'mugs1')
elif which == 'kyuto':            # 会社の給湯室（3時のひと休み）
    kyutoshitsu()
elif which == 'office':           # オフィスの島
    office('floor')
render(OUT + which + '.png', samples, scale)

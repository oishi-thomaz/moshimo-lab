"""0850（S261 もしも1か月、バターをオリーブオイルに変えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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


def bottle(x, y, z, s=1.0):
    """ラベルなしのオリーブオイルの瓶（濃い緑のガラス・金色の中身がのぞく首）"""
    g = mat('bottle', (0.08, 0.2, 0.08), 0.1, coat=1.0)
    cyl((x, y, z + 0.11 * s), 0.045 * s, 0.22 * s, g, 32)
    cyl((x, y, z + 0.25 * s), 0.016 * s, 0.07 * s, g, 24)
    cyl((x, y, z + 0.295 * s), 0.019 * s, 0.025 * s, mat('cap', (0.75, 0.62, 0.3), 0.3, 0.8), 24)
    cyl((x, y - 0.001, z + 0.12 * s), 0.0455 * s, 0.07 * s, mat('lab', (0.93, 0.9, 0.8), 0.6), 32)


def toast(x, y, z, top):
    """皿の上の食パン。top＝butter（四角いバター）/ oil（金色のオイルと塩）"""
    cyl((x, y, z + 0.006), 0.13, 0.012, mat('plate', (0.96, 0.96, 0.94), 0.2, coat=0.6), 48)
    cube((x, y, z + 0.03), (0.15, 0.15, 0.03), noisy(mat('bread', (0.82, 0.55, 0.26), 0.8), 200, 0.08, 0.1), bev=0.012)
    cube((x, y, z + 0.046), (0.135, 0.135, 0.002), mat('crumb', (0.98, 0.93, 0.78), 0.9))
    if top == 'butter':
        cube((x + 0.01, y, z + 0.06), (0.04, 0.04, 0.025), mat('butter', (0.98, 0.9, 0.55), 0.4), bev=0.004)
    else:
        sphere((x, y, z + 0.047), 0.066, mat('oil', (0.92, 0.62, 0.04), 0.05, coat=1.0), 32).scale = (1, 1, 0.05)
        for i in range(12):
            cube((x - 0.04 + (i * 7 % 9) * 0.01, y - 0.04 + (i * 5 % 9) * 0.01, z + 0.05), (0.004, 0.004, 0.004), mat('salt', (1, 1, 1), 0.3))


reset()
if which in ('butter', 'oil'):     # 朝の食卓の食パン（バター → オリーブオイル）
    dining('morning', 'none', 'table')
    toast(0.0, 0.45, 0.73, which)
    if which == 'oil':
        bottle(0.3, 0.75, 0.73)
elif which == 'salad':             # サラダとオイル
    dining('morning', 'none', 'table')
    cyl((0.0, 0.45, 0.76), 0.13, 0.06, mat('bowl', (0.96, 0.96, 0.94), 0.2, coat=0.6), 48)
    for i in range(18):
        sphere((-0.07 + (i * 7 % 13) * 0.012, 0.38 + (i * 5 % 13) * 0.011, 0.8 + (i % 3) * 0.01), 0.03, mat('leaf%d' % (i % 3), [(0.3, 0.6, 0.2), (0.45, 0.7, 0.25), (0.8, 0.2, 0.15)][i % 3], 0.5), 12).scale = (1, 1, 0.5)
    sphere((0.2, 0.35, 0.76), 0.035, mat('lemon', (0.98, 0.85, 0.2), 0.4), 16)
    bottle(0.3, 0.75, 0.73)
elif which == 'kitchen':           # 台所（カウンターにオリーブオイルの瓶が1本）
    dining('morning', 'none', 'fridge')
    bottle(1.9, 2.75, 0.905, 1.6)
render(OUT + which + '.png', samples, scale)

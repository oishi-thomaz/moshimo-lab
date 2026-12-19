"""0846（S267 もしも日本中の子どもが、ひとりっ子になったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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


def sheets():
    """運動会の芝生に レジャーシート3枚（青・赤・黄）と、白いトラックの線"""
    for i, (x, col) in enumerate(((-1.25, (0.2, 0.45, 0.8)), (0.0, (0.82, 0.25, 0.22)), (1.25, (0.92, 0.75, 0.2)))):
        plane((x, 0.1, 0.012), (1.1, 1.0), fabric('sheet%d' % i, col, 0.6, 300))
        for k in range(3):     # 格子の線
            plane((x - 0.35 + k * 0.35, 0.1, 0.014), (0.025, 1.0), mat('sl%d' % i, (0.95, 0.95, 0.92), 0.6))
    line = mat('chalk', (0.95, 0.95, 0.92), 0.9)
    plane((0, 3.0, 0.008), (40, 0.08), line)
    # 遠くの万国旗のロープ
    for i in range(30):
        x = -9 + i * 0.6
        cube((x, 6.0, 3.2 - abs(math.sin(i * 0.35)) * 0.3), (0.25, 0.01, 0.3), mat('flag%d' % (i % 5), [(0.85, 0.2, 0.2), (0.2, 0.45, 0.8), (0.95, 0.8, 0.2), (0.2, 0.65, 0.35), (0.95, 0.95, 0.95)][i % 5], 0.6))


reset()
if which == 'undokai':     # 運動会の芝生とレジャーシート
    park('autumn', 'path')
    sheets()
    camera((0.0, -3.0, 1.55), (0.0, 3.0, -0.6), lens=28, fstop=5.6, focus=3.0)   # シートが画面のまん中に来るよう 少し見下ろす
elif which == 'living':    # 片づいたリビング（おもちゃで ひとり遊び）
    living('clean')
elif which == 'bench':     # 公園（ひとりっ子どうしで遊ぶ）
    park('winter', 'bench')
render(OUT + which + '.png', samples, scale)

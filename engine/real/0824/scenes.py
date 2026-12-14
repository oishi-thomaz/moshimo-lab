"""0824（S235 もしも1か月、冬の昼に20分 日なたぼっこしたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'officeW':    # 冬の昼休み、窓ぎわ（光の帯）
    office('window')
elif which == 'officeD':  # 机の島（夕方・少し暗い）
    office('dim')
elif which == 'park':     # 会社の前の公園のベンチ
    park('winter', 'bench')
elif which == 'dinM':     # 休みの日の家
    dining('morning', 'none', 'wide')
render(OUT + which + '.png', samples, scale)

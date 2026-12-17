"""0837（S251 もしも日本中の夫婦の家事が、ぴったり半分になったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'mess':       # 年末の夕方のリビング（洗い物の山・洗濯かご）
    living('mess')
elif which == 'clean':    # 半分ずつで片づいた
    living('clean')
elif which == 'bath':     # 奥の廊下にお風呂の明かり
    living('bath')
elif which == 'kitchen':  # 夜のダイニング（連絡帳を書く）
    dining('night', 'none', 'wide')
render(OUT + which + '.png', samples, scale)

"""0827（S244 もしも日本から、結婚しなきゃ の空気が消えたら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
from props import *
from rooms import *

T = os.environ.get('REAL_TEX', 'tex') + '/'
which = sys.argv[sys.argv.index('--') + 1]
samples = int(sys.argv[sys.argv.index('--') + 2])
scale = float(sys.argv[sys.argv.index('--') + 3])
OUT = os.environ.get('REAL_BG', 'bg') + '/'
os.makedirs(OUT, exist_ok=True)
reset()
if which in ('platAd', 'plat'):    # 駅のホームと、壁の大きな広告
    station('platform')
    img = 'ad_konkatsu.png' if which == 'platAd' else 'ad_other.png'
    plane((-2.88, 7.0, 1.75), (3.2, 1.8), emit_img('ad', T + img, 1.2, rep=(1, 1)), rot=(R(90), 0, R(90)))
    cube((-2.9, 7.0, 1.75), (0.04, 3.4, 2.0), mat('adframe', (0.3, 0.3, 0.32), 0.3, 1.0))
    camera((-0.7, 2.6, 1.55), (-2.9, 7.3, 1.5), lens=28, fstop=5.6, focus=5.0)
elif which == 'party':             # 同窓会（座敷）
    party()
elif which == 'dinN':              # 親せきの集まり（夜の家）
    dining('night', 'nabe', 'wide')
elif which == 'street':            # 婚姻届を出しに行く道
    street(False)
render(OUT + which + '.png', samples, scale)

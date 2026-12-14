"""0823（S242 もしも日本中の温泉宿が、タトゥーOKになったら？）のリアル背景。usage: scenes.py -- <scene> <samples> <scale>"""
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
if which == 'norenNo':    # 大浴場ののれんと 入れ墨お断り の札
    onsen('noren', sign_tex=T + 'fuda_no.png')
elif which == 'norenOk':  # 札が裏返って ようこそ
    onsen('noren', sign_tex=T + 'fuda_ok.png')
elif which == 'bath':     # 内湯
    onsen('bath')
elif which == 'lounge':   # 湯上がりの休憩所（牛乳のケース）
    onsen('lounge')
render(OUT + which + '.png', samples, scale)

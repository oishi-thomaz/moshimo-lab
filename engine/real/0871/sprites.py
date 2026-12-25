"""0871（S284 もしも1か月、毎日10分 犬や猫をなでたら？） の人物。usage: sprites.py -- <samples> <scale> [only...]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from cast import *
from animals import *

BAG = [(0.3, 0.22, 0.1, 'shoe:#6a4028', (0.0, -0.16, 0.0)), (0.03, 0.14, 0.03, 'shoe:#4a2a1a', (-0.08, 0.0, 0)), (0.03, 0.14, 0.03, 'shoe:#4a2a1a', (0.08, 0.0, 0))]
W = dict(skin='#f5d3b5', hair='#3a241a', shirt='#4a6a8a', pants='#2e3648', long=True, scale=0.97)       # 会社員
NADE = ((-0.8, 0, 0.3), (-0.95, 0, -0.3))
cast('w', W, {
    'stand': 'stand', 'tadaima': dict(arms=((-0.05, 0, -0.08), (-0.3, 0, 0.35)), yaw=0.0, item='bag', mouth=True), 'odoroki': dict(arms=((-0.1, 0, -0.2), (-0.5, 0, 0.8)), head=(0.25, 0, 0), yaw=0.0, item='bag', mouth=True),
    'shagamu': dict(arms=((-0.35, 0, -0.35), (-0.95, 0, 0.35)), legs=SIT, head=(0.25, 0.15, 0), yaw=0.0, item='bag', mouth=True, eyes=True),
    'naderu': dict(arms=NADE, legs=SIT, head=(0.25, 0, 0.06), yaw=0.1, eyes=True, mouth=True), 'naderu2': dict(arms=((-0.95, 0, 0.45), (-0.8, 0, -0.15)), legs=SIT, head=(0.25, 0, -0.04), yaw=0.1, eyes=True, mouth=True),
    'sumaho': dict(arms=((-1.3, 0, 0.05), (-0.8, 0, 0.45)), legs=SIT, head=(0.25, 0.2, 0), yaw=0.1, item='ph'), 'think': dict(base='think', yaw=0.0),
    **aruki(yaw=0.35, amp=1.1, item='bag', mouth=True),
}, items={'bag': BAG}, warm=True)
dobutsu('inu', 'inu', SHIBA, {'tatsu': dict(pose='tatsu', yaw=0.55, mouth=True), 'osu': dict(pose='osuwari', yaw=0.25, mouth=True), 'nade': dict(pose='osuwari', yaw=0.15, mouth=True, eyes=True, tilt=0.15), 'tobi': dict(pose='tobi', yaw=0.5, mouth=True, eyes=True)}, warm=True)
dobutsu('shiro', 'inu', SHIRO, {'osu': dict(pose='osuwari', yaw=-0.3, mouth=True), 'nade': dict(pose='osuwari', yaw=-0.3, eyes=True, mouth=True, tilt=-0.12), 'kou': dict(pose='kou', eyes=True)}, warm=True)
dobutsu('neko', 'neko', CHATORA, {'tatsu': dict(pose='tatsu', yaw=-0.55), 'osu': dict(pose='osuwari', yaw=-0.2), 'nade': dict(pose='osuwari', yaw=-0.1, eyes=True, tilt=-0.16), 'kou': dict(pose='kou', eyes=True)}, warm=True)
dobutsu('hai', 'neko', HAIIRO, {'osu': dict(pose='osuwari', yaw=0.2), 'nade': dict(pose='osuwari', yaw=0.2, eyes=True, tilt=0.12)}, warm=True)

# 見守りカメラ 第4話「よるのママ」— クレイ風3Dのショット（台本 ep04.script.js、2Dの重ね ep04.shots.js）
import math
from stage import Shot, Cam, Act, ss
from sets import home as SETS
from cast import CAST, SPEAK
from common3d import *

def build():
    SETS.build_all(('living', 'kid', 'genkan', 'entry', 'bedroom', 'park'))

def lie(who, head, eyes=0.0):
    return Act(who, 'bed_lie', head=head, rot=0, eyes=(eyes, (0, 0)), blink=eyes > 0.3, sway=0.3)

A_BSIT = (-0.9, 0.95, -0.2)
A_BSITF = (-0.9, 0.81, 1.15)
T_BSIT = (0.3, 0.95, -0.2)
T_BSITF = (0.3, 0.78, 1.25)
A_ENT = (0.0, 0.2, 0.0)       # 玄関の内側で、ドアを向くアカリ（rot 0）
A_ENTF = (0.0, 0.06, 1.33)
T_ENT = (0.25, -0.55, 0.0)
T_ENTF = (0.25, -0.38, 1.43)
KIDON = lambda st, lt, D: (door_shut(st, lt, D), leds('kidcam', True))
KIDOFF = lambda st, lt, D: (door_shut(st, lt, D), leds('kidcam', False))
PK_S = (0.45, 0.3, 0.0)       # 公園：白いパーカー（奥へ歩く rot 180）
PK_H = (0.15, 0.3, 0.0)

SHOTS = {
    'cold': Shot('genkan', Cam(GKCAM, fstop=16), [Act('ryo', 'stand', (-0.72, 0.1, 0), rot=60, look=(4, 0, 0), fn=walk(-1.6, -0.2, (-0.72, 0.1, 0)))], fn=gk_door(0)),
    'k2': Shot('living', fc((0.24, 1.27, 1.12), 8, 0.9, 55, fstop=1.8, push=0.12), [Act('akari', 'sit_ear', A_SOFA, rot=0, look=(4, 0, 0), eyes=(1.0, (0, 0)))], lights=dict(lamp=20, moon=50, fill=6), exposure=-0.1),
    'k3': Shot('genkan', Cam(((-2.2, -0.55, 1.5), (0.0, 0.5, 0.8), 28), ((-2.0, -0.5, 1.48), (0.0, 0.5, 0.8), 31), fstop=3.2), [], fn=gk_door(0)),
    'title': Shot('entry', Cam(((0.35, 0.8, 1.45), (-0.05, -1.25, 1.0), 26), fstop=4), [], fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, math.radians(-14)))),
    # 1. 電池
    'a1': Shot('living', Cam(((-1.1, -1.25, 1.45), (0.25, 1.1, 0.78), 26), fstop=4), [akari_sofa(look=(20, 0, 0), glow=1.2)], lights=dict(lamp=34, moon=70, fill=14)),
    'a2': Shot('entry', Cam(((-0.3, 0.9, 1.4), (0.15, -0.8, 1.2), 30), ((-0.25, 0.8, 1.38), (0.15, -0.7, 1.25), 33), fstop=2.8),
               [Act('takumi', 'stand', T_ENT, rot=180, look=(0, 0, 0), eyes=(0.85, (0, 0)))], lights=dict(out=0, **{'in': 20}),
               fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, 0))),
    'a3': Shot('entry', fc(T_ENTF, 180 + 10, 1.0, 50, fstop=1.8), [Act('takumi', 'stand', T_ENT, rot=180, look=(6, 0, 0), eyes=(0.9, (0, 0)))], lights=dict(out=0, **{'in': 20}),
               fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, 0))),
    'a4': Shot('kid', Cam(((-1.0, 0.0, 1.55), CAMDEV, 72), ((-1.1, -0.15, 1.62), CAMDEV, 80), fstop=2.4), [], lights=dict(NIGHT_KID, door=40),
               fn=lambda st, lt, D: (door_wide(st, lt, D), leds('kidcam', lt < D * 0.45))),
    'a5': Shot('bedroom', Cam(((1.2, -1.2, 1.7), (-0.3, 0.8, 0.5), 28), fstop=4), [lie('akari', BED_A, 0.3), lie('hinata', BED_H), lie('takumi', BED_T, 0.0)]),
    'a6': Shot('bedroom', Cam(((-0.3, 0.1, 2.15), (-0.3, 1.05, 0.6), 30), ((-0.3, 0.2, 2.1), (-0.3, 1.1, 0.6), 34), fstop=4), [lie('akari', BED_A), lie('hinata', BED_H), lie('takumi', BED_T)]),
    'a7': Shot('bedroom', Cam(((-0.9, 0.65, 1.05), BED_A, 50), ((-0.9, 0.72, 1.0), BED_A, 58), fstop=1.8), [lie('akari', BED_A, 1.0), lie('hinata', BED_H)]),
    'a8': Shot('kid', Cam(((-1.0, 0.0, 1.55), CAMDEV, 72), ((-1.15, -0.2, 1.65), CAMDEV, 85), fstop=2.4), [], lights=dict(star=2, moon=20, fill=2, door=0), fn=KIDON),
    'a9': Shot('kid', Cam(((-0.2, 0.3, 1.2), (-1.35, -0.55, 1.6), 30), ((-0.3, 0.15, 1.25), (-1.35, -0.55, 1.65), 36), fstop=2.8), [], lights=dict(star=2, moon=20, fill=2, door=0), fn=KIDON),
    'a10': Shot('bedroom', fc(A_BSITF, 10, 1.0, 50, fstop=1.8), [Act('akari', 'bed_sit', A_BSIT, rot=0, look=(-4, -20, 0), eyes=(1.0, (-0.4, 0)))]),
    'a11': Shot('kid', Cam(((-1.15, -0.15, 1.62), CAMDEV, 85), ((-1.25, -0.35, 1.72), CAMDEV, 100), fstop=2.4), [], lights=dict(star=2, moon=20, fill=2, door=0), fn=KIDON),
    # 2. いない
    'b0': Shot('bedroom', fc(A_BSITF, -10, 0.95, 50, fstop=1.8), [Act('akari', 'bed_sit', A_BSIT, rot=0, look=(0, -10, 0), eyes=(1.0, (-0.2, 0)))]),
    'b1': Shot('bedroom', fc(A_BSITF, 15, 0.9, 55, fstop=1.8), [Act('akari', 'bed_sit', A_BSIT, rot=0, look=(6, -20, 0), eyes=(0.9, (-0.4, -0.2)))]),
    'b2': Shot('bedroom', fc(T_BSITF, -15, 0.95, 50, fstop=1.8), [Act('takumi', 'bed_sit', T_BSIT, rot=0, look=(0, -30, 0), eyes=(1.0, (-0.6, 0)))]),
    'b3': Shot('kid', Cam(((-1.0, 0.0, 1.55), CAMDEV, 72), ((-1.1, -0.15, 1.62), CAMDEV, 82), fstop=2.4), [], lights=dict(star=2, moon=20, fill=2, door=0), fn=KIDON),
    'b4': Shot('bedroom', fc(A_BSITF, 0, 0.85, 55, fstop=1.8), [Act('akari', 'bed_sit', A_BSIT, rot=0, look=(10, 40, 0), eyes=(1.0, (0.7, -0.3)))]),
    'b5': Shot('bedroom', Cam(((-0.3, 0.1, 2.15), (-0.3, 1.05, 0.6), 30), ((-0.3, 0.3, 2.05), (-0.3, 1.1, 0.6), 36), fstop=4), [Act('akari', 'bed_sit', A_BSIT, rot=0, look=(20, 40, 0), eyes=(1.0, (0.5, -0.5))), Act('takumi', 'bed_sit', T_BSIT, rot=0, look=(20, -40, 0))]),
    'b6': Shot('bedroom', fc(A_BSITF, 8, 0.8, 60, drop=0.05, fstop=1.8, push=0.12), [Act('akari', 'bed_sit', A_BSIT, rot=0, look=(-6, 0, 0), eyes=(1.0, (0, 0)))]),
    'b7': Shot('kid', Cam(((0.7, -1.2, 1.5), (-0.4, 0.8, 0.5), 24), ((0.6, -1.05, 1.48), (-0.4, 0.8, 0.5), 27), fstop=3.2), [], lights=dict(star=6, moon=25, door=80, fill=4), fn=door_wide),
    'b8': Shot('entry', Cam(((0.3, 0.8, 1.45), (-0.05, -1.25, 1.0), 30), ((0.25, 0.5, 1.4), (-0.05, -1.25, 1.0), 36), fstop=3.2), [], fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, math.radians(-14)))),
    # 3. よるのママ
    'c0': Shot('entry', fc(A_ENTF, 10, 0.95, 45, fstop=1.8), [Act('akari', 'stand', A_ENT, rot=0, look=(4, 0, 0), eyes=(1.0, (0, 0)))],
               fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, math.radians(-14)))),
    'c1': Shot('entry', fc(A_ENTF, -15, 0.95, 45, fstop=1.8, push=0.1), [Act('akari', 'phone', A_ENT, rot=0, look=(22, 0, 0), eyes=(0.9, (0, -0.8)), glow=1.6)],
               fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, math.radians(-14)))),
    'c2': Shot('genkan', Cam(GKCAM, ((0.7, 0.58, 2.03), (-0.15, -0.05, 0.6), 19), fstop=16),
               [Act('hinata', 'stand', (0.0, 0.55, 0), rot=0, look=(-6, 0, 0), eyes=(0.9, (0, 0.2)), fn=walk(-0.5, -0.6, (0.0, 0.55, 0), 1.0))],
               fn=gk_door(lambda lt, D: -min(1.0, lt / 1.5) * 70 + 0 if False else min(1.0, lt / 1.5) * 70)),
    'c6': Shot('genkan', Cam(((-2.0, -0.5, 1.4), (0.0, 0.5, 0.9), 30), fstop=3.2), [], fn=gk_door(70)),
    'c7': Shot('entry', fc(T_ENTF, 180 - 10, 1.0, 50, fstop=1.8), [Act('takumi', 'stand', T_ENT, rot=180, look=(0, 0, 0), eyes=(1.0, (0, 0)))],
               fn=lambda st, lt, D: SETS.SETS['entry']['door'].__setattr__('rotation_euler', (0, 0, math.radians(-60)))),
    'c8': Shot('park', Cam(((-1.5, -3.5, 1.6), (0.6, 2.0, 1.0), 26), ((-1.3, -3.2, 1.55), (0.6, 2.0, 1.0), 28), fstop=4), []),
    'c9': Shot('park', Cam(((0.2, -2.4, 1.3), (0.35, 0.8, 0.9), 35), ((0.25, -2.1, 1.28), (0.35, 1.0, 0.9), 38), fstop=2.8),
               [Act('sakura', 'stand', PK_S, rot=180, look=(10, 20, 0), fn=walk(0.0, 0.8, PK_S, 1.0)), Act('hinata', 'stand', PK_H, rot=180, look=(-10, -20, 0), fn=walk(0.0, 0.8, PK_H, 1.0))]),
    'c10': Shot('park', Cam(((0.25, -1.2, 1.0), (0.3, 1.2, 0.8), 45), ((0.28, -0.9, 0.95), (0.3, 1.3, 0.8), 50), fstop=2.2),
                [Act('sakura', 'stand', (0.45, 1.1, 0), rot=180, look=(10, 25, 0), fn=walk(0.0, 0.5, (0.45, 1.1, 0), 1.0)), Act('hinata', 'stand', (0.15, 1.1, 0), rot=180, look=(-14, -25, 0), fn=walk(0.0, 0.5, (0.15, 1.1, 0), 1.0))]),
}

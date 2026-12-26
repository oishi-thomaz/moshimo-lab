# 見守りカメラ 第3話「もう1人」— クレイ風3Dのショット（台本 ep03.script.js、2Dの重ね ep03.shots.js）
import math
from stage import Shot, Cam, Act, ss
from sets import home as SETS
from cast import CAST, SPEAK
from common3d import *

def build():
    SETS.build_all(('living', 'apart', 'genkan'))

OPEN = gk_door(-95)
EVE = dict()
SAK = lambda **k: Act('sakura', k.get('pose', 'stand'), SAK_DOOR, rot=0, look=k.get('look', (4, 0, 0)), eyes=k.get('eyes', (0.75, (0, -0.1))), lean=k.get('lean', (0, 0)), glow=0.6)
AKA = lambda **k: Act('akari', k.get('pose', 'stand'), A_CORR, rot=180, look=k.get('look', (0, 0, 0)), eyes=k.get('eyes', (0.9, (0, 0))), lean=k.get('lean', (0, 0)))
SAK_EAR = (0.2, 0.15, 0.0)
SAK_EARF = (0.27, 0.03, 1.33)

def crouch(p, lt, D):  # 立ったまま、植木鉢の前で前かがみになる
    p.lean(38 * ss(lt / max(D * 0.6, 0.1)), 0)

SHOTS = {
    'cold': Shot('apart', fc(A_CORRF, 180 + 10, 1.0, 50, fstop=1.8, push=0.1), [AKA(look=(-2, 0, 0)), SAK()], fn=OPEN),
    'k2': Shot('apart', fc(SAK_DOORF, -12, 1.0, 50, fstop=1.8, push=0.1), [SAK(look=(2, -8, 0), eyes=(0.7, (-0.3, 0)))], fn=OPEN),
    'k3': Shot('apart', fc(A_CORRF, 180 - 12, 0.85, 55, fstop=1.8, push=0.12), [AKA(look=(0, 0, 0), eyes=(1.0, (0, 0)))], fn=OPEN),
    'title': Shot('apart', Cam(((1.6, -0.6, 1.35), (0.05, 0.3, 1.1), 30), fstop=4), [AKA(), SAK()], fn=OPEN),
    # 1. さくら
    'a1': Shot('apart', Cam(((-2.6, -0.55, 1.4), (0.2, 0.1, 1.0), 30), ((-2.3, -0.5, 1.38), (0.2, 0.1, 1.0), 33), fstop=3.2),
               [Act('akari', 'stand', (-1.6, -0.3, 0), rot=-90, look=(0, 0, 0), fn=walk(1.6, 0.0, (-1.6, -0.3, 0)))], fn=gk_door(0)),
    'a2': Shot('apart', Cam(((0.55, -0.85, 1.45), SAK_DOORF, 40), ((0.5, -0.75, 1.43), SAK_DOORF, 44), fstop=2.4), [AKA(), SAK(look=(0, 0, 0))], fn=gk_door(lambda lt, D: -95 * ss(lt / 0.8))),
    'a3': Shot('apart', fc(SAK_DOORF, 10, 0.95, 50, fstop=1.8), [SAK(look=(0, 6, 0), eyes=(0.95, (0.1, 0)))], fn=OPEN),
    'a4': Shot('apart', fc(A_CORRF, 180 + 15, 0.9, 55, fstop=1.8, push=0.1), [AKA(look=(0, 0, 0), eyes=(0.95, (0, 0)))], fn=OPEN),
    'a4b': Shot('apart', Cam(((0.12, 0.2, 1.35), (-0.3, 1.6, 1.0), 45), ((0.1, 0.3, 1.33), (-0.3, 1.6, 1.0), 50), fstop=2.0), [], fn=OPEN),
    'a5': Shot('apart', fc(SAK_DOORF, -8, 1.05, 50, fstop=1.8), [SAK(look=(28, 0, 0), eyes=(0.3, (0, -0.8)), lean=(26, 0))], fn=OPEN),
    'a6': Shot('apart', fc(A_CORRF, 180 - 10, 0.9, 55, fstop=1.8), [AKA(look=(0, 0, 0), eyes=(1.0, (0, 0)))], fn=OPEN),
    'a7': Shot('apart', fc(SAK_DOORF, 12, 0.9, 55, fstop=1.8), [SAK(look=(0, 4, -4), eyes=(1.0, (0, 0)))], fn=OPEN),
    'a8': Shot('apart', fc(SAK_DOORF, -15, 0.95, 50, fstop=1.8), [SAK(look=(10, -10, 0), eyes=(0.7, (-0.4, -0.3)))], fn=OPEN),
    'a9': Shot('apart', fc(A_CORRF, 180 + 8, 0.85, 60, fstop=1.8, push=0.12), [AKA(look=(4, 0, 0), eyes=(0.9, (0, -0.2)))], fn=OPEN),
    'a10': Shot('apart', fc(SAK_DOORF, 0, 0.8, 65, drop=0.05, fstop=1.8, push=0.14), [SAK(look=(6, 0, 0), eyes=(1.0, (0, -0.1)))], fn=OPEN),
    # 2. 半年
    'b0': Shot('living', fc(A_FACE, 6, 1.0, 50, fstop=1.8), [akari_sofa(glow=1.6)], lights=LIV_CLOSE, exposure=-0.2),
    'b1': Shot('living', Cam(((-0.55, -0.15, 1.05), (0.02, 1.30, 0.82), 35), ((-0.45, 0.0, 1.05), (0.05, 1.30, 0.84), 38), fstop=2.8), [akari_sofa(glow=1.4)], lights=dict(lamp=30, moon=70, fill=10)),
    'b2': Shot('living', fc(A_FACE, -15, 0.95, 50, fstop=1.8, push=0.1), [akari_sofa(look=(20, 0, 0), eyes=(0.95, (0, -0.8)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.25),
    'b3b': Shot('living', Cam(LIVCAM, ((1.72, 1.42, 1.2), (0.1, 1.05, 0.7), 24), fstop=16), [akari_sofa(glow=1.2)], lights=dict(lamp=0, moon=60, fill=8)),
    'b5': Shot('living', fc(A_FACE, 15, 0.9, 55, fstop=1.8, push=0.12), [akari_sofa(look=(16, 0, 0), eyes=(1.0, (0, -0.5)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
    'b6': Shot('genkan', Cam(GKCAM, ((0.68, 0.55, 2.0), (-0.6, 0.25, 0.4), 22), fstop=16),
               [Act('akari', 'stand', (-0.72, 0.18, 0), rot=180, look=(30, 0, 0), eyes=(0.6, (0, -0.8)), fn=crouch)], lights=dict(lamp=90, lamp2=60, sky=200), fn=gk_door(0)),
    'b8': Shot('living', fc(A_FACE, 0, 0.8, 60, drop=0.05, fstop=1.8, push=0.15), [akari_sofa(look=(10, 0, 0), eyes=(1.0, (0, 0)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
    'b9': Shot('living', Cam(((1.74, 1.42, 1.2), (0.1, 1.15, 0.85), 24), ((1.55, 1.38, 1.17), (0.2, 1.25, 0.95), 34), fstop=16), [akari_sofa(glow=1.2)], lights=dict(lamp=0, moon=60, fill=8)),
    # 3. 父親
    'c0': Shot('living', fc(A_FACE, -8, 1.0, 50, fstop=1.8), [akari_sofa(look=(14, 0, 0), eyes=(0.9, (0, -0.4)), glow=1.4)], lights=LIV_CLOSE, exposure=-0.2),
    'c1': Shot('living', Cam(((-0.5, 0.0, 1.1), (0.15, 1.3, 1.0), 38), ((-0.42, 0.1, 1.1), (0.15, 1.3, 1.0), 42), fstop=2.4),
               [Act('akari', 'sit_ear', A_SOFA, rot=0, look=(4, 0, 0), eyes=(0.9, (0, 0)))], lights=dict(lamp=26, moon=60, fill=8)),
    'c2': Shot('living', fc((0.24, 1.27, 1.12), 10, 0.9, 55, fstop=1.8), [Act('akari', 'sit_ear', A_SOFA, rot=0, look=(4, 0, 0), eyes=(1.0, (0, 0)))], lights=dict(lamp=20, moon=50, fill=6), exposure=-0.1),
    'c3': Shot('apart', fc(SAK_EARF, 200 - 10, 0.95, 50, fstop=1.8), [Act('sakura', 'ear', SAK_EAR, rot=200, look=(14, 0, 0), eyes=(0.5, (0, -0.6)))], lights=dict(sky=60), fn=gk_door(0)),
    'c5': Shot('living', fc((0.24, 1.27, 1.12), -12, 0.9, 55, fstop=1.8, push=0.1), [Act('akari', 'sit_ear', A_SOFA, rot=0, look=(6, 0, 0), eyes=(0.95, (0, -0.2)))], lights=dict(lamp=20, moon=50, fill=6), exposure=-0.1),
    'c5b': Shot('apart', fc(SAK_EARF, 200 + 15, 0.9, 55, fstop=1.8), [Act('sakura', 'ear', SAK_EAR, rot=200, look=(20, 0, 0), eyes=(0.4, (0, -0.7)))], lights=dict(sky=60), fn=gk_door(0)),
    'c7': Shot('apart', fc(SAK_EARF, 200, 0.8, 65, fstop=1.8, push=0.12), [Act('sakura', 'ear', SAK_EAR, rot=200, look=(0, 0, 0), eyes=(1.0, (0, 0)))], lights=dict(sky=60), fn=gk_door(0)),
    'c8': Shot('living', Cam(((0.2, 0.2, 1.5), (0.0, 1.85, 1.6), 40), ((0.15, 0.4, 1.5), (0.0, 1.85, 1.65), 50), fstop=2.4), [akari_sofa(glow=1.2)], lights=dict(lamp=20, moon=50, fill=6)),
    'c9': Shot('genkan', Cam(GKCAM, fstop=16), [], fn=gk_door(0)),
    'c10': Shot('genkan', Cam(((0.7, 0.6, 2.03), (-0.45, 0.05, 0.6), 20), ((0.66, 0.52, 1.98), (-0.6, 0.25, 0.45), 26), fstop=16),
                [Act('ryo', 'stand', (-0.72, 0.12, 0), rot=180, look=(24, 0, 0), eyes=(0.7, (0, -0.8)), fn=crouch)], fn=gk_door(0)),
    'c11': Shot('living', fc(A_FACE, 0, 0.75, 70, drop=0.04, fstop=2.0, push=0.16), [akari_sofa(look=(10, 0, 0), eyes=(1.0, (0, 0)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
}

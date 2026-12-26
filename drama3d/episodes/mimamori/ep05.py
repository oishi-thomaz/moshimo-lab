# 見守りカメラ 第5話「見守りカメラ」（最終話）— クレイ風3Dのショット（台本 ep05.script.js、2Dの重ね ep05.shots.js）
import math
from stage import Shot, Cam, Act, ss
from sets import home as SETS
from cast import CAST, SPEAK
from common3d import *

def build():
    SETS.build_all(('living', 'dining', 'kid', 'park', 'apart'))

# 公園：さくら（白いパーカー）とひなたは街灯の下で、手前（-y）を向く。リョウは奥の暗がり
P_S = (0.5, 1.2, 0.0); P_SF = (0.5, 1.06, 1.33)
P_H = (0.2, 1.15, 0.0); P_HF = (0.2, 1.06, 0.89)
P_A = (0.1, -0.6, 0.0); P_AF = (0.1, -0.46, 1.33)     # アカリ（奥を向く rot 180）
P_T = (-0.35, -0.3, 0.0); P_TF = (-0.35, -0.13, 1.43)  # タクミ（奥を向く rot 180）
P_R = (-1.4, 3.0, 0.0); P_RF = (-1.35, 2.83, 1.43)     # リョウ（手前を向く rot -15）
B_S = (-0.85, 1.3, 0.0); B_SF = (-0.85, 1.16, 1.11)    # ベンチのさくら
B_H = (-0.4, 1.28, 0.06); B_HF = (-0.42, 1.18, 0.75)   # ベンチのひなた（さくらにもたれる）
SAK = lambda pose='stand', **k: Act('sakura', pose, P_S, rot=0, look=k.get('look', (4, 0, 0)), eyes=k.get('eyes', (0.85, (0, 0))))
HIN = lambda **k: Act('hinata', 'stand', P_H, rot=-10, look=k.get('look', (-6, 0, 0)), eyes=k.get('eyes', (0.7, (0, 0.2))))
RYO = lambda pose='stand', **k: Act('ryo', pose, P_R, rot=-15, look=k.get('look', (2, 0, 0)), eyes=k.get('eyes', (0.8, (0, 0))))
BS = lambda **k: Act('sakura', 'sit', B_S, rot=0, look=k.get('look', (18, 30, 0)), eyes=k.get('eyes', (0.6, (0.5, -0.5))))
BH = lambda **k: Act('hinata', 'sit', B_H, rot=0, look=k.get('look', (10, -30, 12)), eyes=k.get('eyes', (0.25, (0, 0))), lean=(0, 18), blink=False)
POL = dict()
DAY_KID = dict(star=0, moon=200, fill=80, door=60)

def turn(p, lt, D):  # 後ろを向いていたさくらが振り返る
    p.root.rotation_euler = (0, 0, math.radians(180 - 180 * ss(lt / max(D * 0.5, 0.1))))

def run_in(p, lt, D):
    o = p.origin
    k = min(1.0, lt / max(D, 0.1))
    p.root.location = (o[0] + 0.1, o[1] - 2.4 + 1.8 * k, abs(math.sin(lt * 9)) * 0.03)

SHOTS = {
    'cold': Shot('park', Cam(((0.3, -1.0, 1.0), (0.35, 1.4, 0.85), 45), ((0.32, -0.7, 0.98), (0.35, 1.5, 0.85), 50), fstop=2.2),
                 [Act('sakura', 'stand', P_S, rot=180, look=(10, 25, 0)), Act('hinata', 'stand', P_H, rot=180, look=(-14, -25, 0))]),
    'k2': Shot('park', Cam(((0.15, 1.0, 1.4), (0.1, -1.0, 1.25), 40), ((0.15, 0.95, 1.4), (0.1, -0.4, 1.3), 44), fstop=2.2, shake=0.012),
               [Act('akari', 'stand', P_A, rot=180, look=(-2, 0, 0), eyes=(1.0, (0, 0)), lean=(10, 0), fn=run_in)]),
    'k3': Shot('park', fc(P_SF, 10, 1.0, 50, fstop=1.8), [Act('sakura', 'stand', P_S, rot=180, look=(4, 0, 0), eyes=(1.0, (0, 0)), fn=turn)]),
    'title': Shot('park', Cam(((-1.6, -2.6, 1.5), (0.4, 1.0, 1.0), 28), fstop=4), [SAK(), HIN(), Act('akari', 'stand', P_A, rot=180)]),
    # 1. 公園
    'a1': Shot('park', fc(P_SF, -10, 1.0, 50, fstop=1.8, push=0.1), [SAK(look=(0, 0, 0), eyes=(1.0, (0, 0))), HIN()]),
    'a2': Shot('park', fc(P_SF, 15, 1.1, 45, fstop=1.8), [SAK(look=(4, 10, 0)), HIN()]),
    'a3': Shot('park', Cam(((0.1, -0.5, 1.3), (0.35, 1.15, 1.0), 40), ((0.12, -0.4, 1.28), (0.35, 1.15, 1.0), 44), fstop=2.2), [SAK(look=(14, -20, 0), eyes=(0.8, (-0.5, -0.4))), HIN(look=(-20, 20, 0))]),
    'a4': Shot('park', fc(P_HF, -10, 0.9, 45, h=-0.1, drop=0.0, fstop=1.8), [HIN(look=(-24, 18, 0), eyes=(0.7, (0.5, 0.6))), SAK()]),
    'a5': Shot('park', Cam(((0.45, 0.35, 0.55), (0.35, 1.2, 0.6), 40), ((0.42, 0.42, 0.55), (0.35, 1.2, 0.62), 45), fstop=2.0), [SAK(), HIN()]),
    'a6': Shot('park', Cam(((0.3, 0.2, 1.4), P_RF, 50), ((0.25, 0.3, 1.4), P_RF, 60), fstop=2.4), [RYO(), SAK(look=(0, 150, 0))], lights=dict(street=200)),
    'a7': Shot('park', fc(P_RF, -15, 1.1, 50, fstop=2.0, push=0.1), [RYO(look=(6, 0, 0), eyes=(0.6, (0, -0.2)))], lights=dict(street=200), exposure=0.2),
    'a8': Shot('park', fc(P_RF, 10, 1.6, 40, drop=0.2, fstop=2.4), [RYO('reach', look=(4, 0, 0))], lights=dict(street=200), exposure=0.2),
    'a9': Shot('park', fc(P_TF, 180 + 10, 1.0, 50, fstop=1.8), [Act('takumi', 'stand', P_T, rot=180, look=(0, 0, 0), eyes=(1.0, (0, 0))), Act('akari', 'stand', P_A, rot=180)]),
    'a10': Shot('park', Cam(((-2.0, -1.8, 1.6), (-0.2, 1.4, 0.9), 26), ((-1.8, -1.6, 1.55), (-0.2, 1.4, 0.9), 28), fstop=4),
                [RYO(), SAK(), HIN(), Act('takumi', 'stand', P_T, rot=180), Act('akari', 'stand', P_A, rot=180)], fn=police),
    'a11': Shot('park', fc(P_RF, 0, 1.0, 55, fstop=2.0, push=0.12), [RYO(look=(20, 20, 0), eyes=(0.5, (0.5, -0.5)))], fn=police, exposure=0.2),
    # 2. 最後の1行
    'b0': Shot('park', Cam(((-2.4, -0.8, 1.5), (-0.8, 2.2, 1.0), 30), ((-2.2, -0.7, 1.48), (-0.8, 2.2, 1.0), 33), fstop=3.2), [RYO(look=(24, 0, 0), eyes=(0.3, (0, -0.8)))], fn=police),
    'b1': Shot('park', Cam(((-0.6, -0.7, 1.1), (-0.62, 1.25, 0.75), 38), ((-0.6, -0.55, 1.08), (-0.62, 1.25, 0.75), 42), fstop=2.2), [BS(), BH()], fn=police, lights=dict(police=0, police2=0)),
    'b2': Shot('park', fc(B_SF, 10, 0.95, 50, fstop=1.8), [BS(look=(4, -10, 0), eyes=(0.85, (-0.3, 0))), BH()]),
    'b3': Shot('park', fc(P_AF, 180 - 10, 0.9, 55, fstop=1.8), [Act('akari', 'stand', P_A, rot=180, look=(14, 0, 0), eyes=(0.6, (0, -0.5)))]),
    'b3b': Shot('park', fc(B_HF, -20, 0.8, 50, h=-0.05, drop=0.02, fstop=1.8), [BH(), BS()]),
    'b4': Shot('park', fc(B_SF, -12, 0.9, 55, fstop=1.8, push=0.15), [BS(), BH()]),
    'b7': Shot('park', fc(P_AF, 180 + 12, 0.85, 60, fstop=1.8, push=0.1), [Act('akari', 'stand', P_A, rot=180, look=(4, 0, 0), eyes=(1.0, (0, 0)))]),
    'b8': Shot('park', fc(B_SF, 15, 0.9, 55, fstop=1.8), [BS(look=(0, -20, 0), eyes=(0.9, (-0.5, 0))), BH()]),
    'b9': Shot('living', Cam(((1.2, 0.95, 1.25), (1.55, 1.62, 1.18), 50), ((1.25, 1.05, 1.23), (1.55, 1.62, 1.18), 58), fstop=2.0), [], lights=dict(lamp=60, moon=60, fill=80), exposure=0.8),
    'b10': Shot('park', fc(P_AF, 180, 0.8, 65, drop=0.05, fstop=1.8, push=0.14), [Act('akari', 'stand', P_A, rot=180, look=(6, 0, 0), eyes=(0.7, (0, -0.2)))]),
    # 3. 春
    'c0': Shot('dining', fc(A_DINF, 10, 1.0, 50, fstop=1.8), [akari_din(look=(4, 0, 0))], exposure=-0.4),
    'c1': Shot('kid', Cam(((-0.95, 0.25, 1.4), (-1.35, -0.55, 1.78), 50), ((-1.0, 0.15, 1.45), (-1.35, -0.55, 1.78), 56), fstop=2.4), [], lights=DAY_KID, exposure=0.2,
               fn=lambda st, lt, D: (door_wide(st, lt, D), hide('kidcam', True))),
    'c2': Shot('apart', Cam(((-2.6, -0.55, 1.4), (0.2, 0.1, 1.0), 30), ((-2.3, -0.5, 1.38), (0.2, 0.1, 1.0), 33), fstop=3.2),
               [Act('sakura', 'stand', (-1.6, -0.3, 0), rot=-90, look=(0, 0, 0), eyes=(0.9, (0, 0)), fn=walk(1.6, 0.0, (-1.6, -0.3, 0)))], fn=gk_door(0)),
    'c3': Shot('dining', fc(A_DINF, -15, 0.95, 50, fstop=1.8, push=0.1), [akari_din('sit_phone', look=(20, 0, 0), eyes=(0.8, (0, -0.8)))], exposure=-0.4),
    'c5': Shot('dining', fc(H_DINF, -90 + 22, 1.1, 45, fstop=1.8), [Act('hinata', 'sit', H_DIN, rot=-90, look=(4, 20, 0), eyes=(0.95, (0.5, 0.2))), akari_din(look=(8, 40, 0))], exposure=-0.4),
    'c6': Shot('dining', fc(A_DINF, 35, 0.95, 50, fstop=1.8), [akari_din(look=(6, 40, 0), eyes=(0.75, (0.6, 0)))], exposure=-0.4),
    'c6b': Shot('dining', fc(H_DINF, -90 + 15, 1.05, 50, fstop=1.8), [Act('hinata', 'sit', H_DIN, rot=-90, look=(-4, 22, 0), eyes=(1.0, (0.6, 0.3)))], exposure=-0.4),
    'c7': Shot('apart', fc(SAK_DOORF, 0, 1.4, 40, drop=0.15, fstop=2.4), [Act('sakura', 'stand', (0.0, -0.2, 0), rot=180, look=(0, 0, 0))], fn=gk_door(0)),
    'c8': Shot('apart', fc((0.0, -0.06, 1.33), 180 + 10, 0.95, 50, fstop=1.8), [Act('sakura', 'stand', (0.0, -0.2, 0), rot=180, look=(6, 0, 0), eyes=(0.8, (0, -0.2)))], fn=gk_door(0)),
    'c9': Shot('dining', fc(H_DINF, -90 + 20, 1.0, 50, fstop=1.8, push=0.1), [Act('hinata', 'sit', H_DIN, rot=-90, look=(-6, 10, 0), eyes=(0.8, (0.3, 0.4)))], exposure=-0.4),
    'c10': Shot('dining', Cam(((-0.75, -0.95, 1.4), (0.35, 0.35, 0.95), 32), ((-1.1, -1.35, 1.55), (0.35, 0.35, 0.95), 27), fstop=4),
                [akari_din(look=(6, 30, 0)), Act('hinata', 'sit', H_DIN, rot=-90, look=(6, 10, 0)), Act('sakura', 'sit', T_DIN, rot=180, look=(8, -20, 0))], exposure=-0.4),
}

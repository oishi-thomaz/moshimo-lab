# 見守りカメラ 第2話「ゲスト」— クレイ風3Dのショット（台本 ep02.script.js、2Dの重ね ep02.shots.js）
import math
from stage import Shot, Cam, Act, ss
from sets import home as SETS
from cast import CAST, SPEAK
from common3d import *

def build():
    SETS.build_all(('living', 'dining', 'kid'))

DAY = dict(exposure=-0.5)
TAKU_STAND = (-0.9, -0.55, 0.0)
TAKU_STANDF = (-0.83, -0.68, 1.43)

def taku_din(**k):
    return Act('takumi', k.get('pose', 'sit'), T_DIN, rot=180, look=k.get('look', (8, 0, 0)), eyes=k.get('eyes', (0.7, (0, -0.3))), lean=k.get('lean', (0, 0)))

SHOTS = {
    'cold': Shot('living', fc(A_FACE, 6, 1.05, 50, fstop=1.8, push=0.12), [akari_sofa(glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
    'k2': Shot('living', fc(A_FACE, -20, 0.95, 50, fstop=1.8, push=0.08), [akari_sofa(look=(20, 0, 0), eyes=(0.9, (0, -0.8)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.25),
    'k3': Shot('living', fc(A_FACE, 0, 0.8, 60, drop=0.05, fstop=1.8, push=0.14), [akari_sofa(look=(10, 0, 0), eyes=(1.0, (0, 0)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
    'title': Shot('kid', Cam(((-1.05, 0.0, 1.55), (-1.35, -0.57, 1.85), 72), fstop=2.4), [], lights=dict(NIGHT_KID, door=0), fn=door_shut),

    # 1. 夜勤明け（朝のダイニング）
    'a1': Shot('dining', Cam(((1.1, -1.3, 1.5), (-0.5, 0.2, 0.95), 26), ((0.95, -1.15, 1.48), (-0.5, 0.2, 0.95), 28), fstop=4),
               [akari_din(look=(4, -30, 0)), Act('takumi', 'stand', TAKU_STAND, rot=-40, look=(10, 0, 0), eyes=(0.6, (0, -0.4)))], **DAY),
    'a2': Shot('dining', fc(TAKU_STANDF, -40 + 10, 1.1, 50, fstop=1.8), [Act('takumi', 'stand', TAKU_STAND, rot=-40, look=(14, 20, 0), eyes=(0.6, (0.5, -0.5)))], **DAY),
    'a3': Shot('dining', fc(A_DINF, -25, 1.0, 50, fstop=1.8), [akari_din(look=(0, -35, 0), eyes=(1.0, (-0.6, 0)))], **DAY),
    'a4': Shot('dining', Cam(((0.7, -0.9, 1.35), (-0.5, 0.1, 1.0), 32), ((0.62, -0.8, 1.33), (-0.5, 0.1, 1.0), 35), fstop=2.8),
               [akari_din(look=(6, -30, 0)), Act('takumi', 'phone', TAKU_STAND, rot=-40, look=(22, 0, 0), eyes=(0.7, (0, -0.8)), glow=0.8)], **DAY),
    'a5': Shot('dining', fc(TAKU_STANDF, -40 - 15, 1.35, 50, fstop=1.8), [Act('takumi', 'phone', TAKU_STAND, rot=-40, look=(10, 25, 0), eyes=(0.8, (0.5, 0)), glow=0.6)], **DAY),
    'a6': Shot('dining', fc(A_DINF, 12, 0.95, 50, fstop=1.8, push=0.1), [akari_din('sit_phone', look=(22, 0, 0), eyes=(0.85, (0, -0.8)))], **DAY),
    'a7': Shot('dining', fc(A_DINF, -8, 0.9, 55, fstop=1.8, push=0.12), [akari_din('sit_phone', look=(20, 0, 0), eyes=(0.9, (0, -0.8)))], exposure=-0.6),
    'a9': Shot('dining', fc(A_DINF, 20, 0.9, 55, fstop=1.8, push=0.1), [akari_din('sit_phone', look=(18, 0, 0), eyes=(1.0, (0, -0.6)))], exposure=-0.6),
    'a11': Shot('dining', fc(A_DINF, 0, 0.75, 70, drop=0.04, fstop=2.0, push=0.15), [akari_din('sit_phone', look=(8, 0, 0), eyes=(1.0, (0, 0)))], exposure=-0.6),

    # 2. 迎えた日
    'b0': Shot('dining', fc(A_DINF, 10, 0.95, 50, fstop=1.8), [akari_din(look=(4, 0, 0), eyes=(0.9, (0, 0)))], **DAY),
    'b1': Shot('dining', fc(A_DINF, -15, 0.9, 55, fstop=1.8), [akari_din(look=(2, -10, 0), eyes=(1.0, (-0.2, -0.1))), taku_din()], **DAY),
    'b2': Shot('dining', fc(T_DINF, 180 + 15, 1.0, 50, fstop=1.8), [taku_din(look=(4, 0, 0), eyes=(0.85, (0, 0))), akari_din()], lights=dict(fill=150), **DAY),
    'b3': Shot('dining', fc(A_DINF, 5, 0.8, 60, fstop=1.8, push=0.12), [akari_din(look=(6, 0, 0), eyes=(0.95, (0, -0.2)))], **DAY),
    'b4': Shot('living', Cam(((1.2, 0.95, 1.25), (1.55, 1.62, 1.18), 50), ((1.25, 1.05, 1.23), (1.55, 1.62, 1.18), 58), fstop=2.0), [], lights=dict(lamp=60, moon=60, fill=80), exposure=0.8),
    'b5': Shot('dining', fc(A_DINF, 0, 0.75, 70, drop=0.04, fstop=2.0, push=0.15), [akari_din(look=(14, 0, 0), eyes=(0.7, (0, -0.6)))], **DAY),
    'b6': Shot('kid', Cam(((-0.4, 0.25, 1.25), H_PILLOW, 45), ((-0.5, 0.35, 1.18), H_PILLOW, 52), fstop=2.0), [HINA_SLEEP], lights=dict(star=6, moon=60, fill=25, door=0), exposure=0.1, fn=door_shut),
    'b7': Shot('dining', fc(T_DINF, 180 - 12, 0.95, 55, fstop=1.8), [taku_din(look=(6, 0, 0), eyes=(0.8, (0, 0)))], lights=dict(fill=150), **DAY),
    'b8': Shot('dining', fc(T_DINF, 180 + 25, 1.15, 50, fstop=1.8, push=0.1), [taku_din(look=(16, 10, 0), eyes=(0.5, (0, -0.6)))], lights=dict(fill=150), **DAY),
    'b9': Shot('dining', fc(T_DINF, 180, 1.15, 55, fstop=1.8, push=0.12), [taku_din(look=(26, 0, 0), eyes=(0.3, (0, -0.8)), lean=(8, 0))], lights=dict(fill=150), **DAY),

    # 3. もう1人
    'c0': Shot('dining', fc(A_DINF, -10, 0.95, 50, fstop=1.8), [akari_din(look=(10, 0, 0), eyes=(0.6, (0, -0.5)))], **DAY),
    'c1': Shot('dining', fc(A_DINF, 25, 0.85, 55, fstop=1.8, push=0.1), [akari_din(look=(18, 10, 0), eyes=(0.4, (0, -0.7)))], **DAY),
    'c2': Shot('kid', Cam(((-0.2, 0.1, 1.3), H_PILLOW, 70), ((-0.3, 0.2, 1.25), H_PILLOW, 80), fstop=1.8), [HINA_SLEEP], lights=dict(star=6, moon=60, fill=25, door=0), exposure=0.1, fn=door_shut),
    'c3': Shot('dining', fc(A_DINF, 8, 0.9, 55, fstop=1.8), [akari_din(look=(4, 0, 0), eyes=(0.8, (0, 0))), taku_din()], **DAY),
    'c4': Shot('dining', fc(T_DINF, 180 + 10, 0.95, 55, fstop=1.8), [taku_din(look=(4, 0, 0), eyes=(0.85, (0, 0)))], lights=dict(fill=150), **DAY),
    'c5': Shot('dining', Cam(((0.6, 0.15, 1.3), (0.0, 0.62, 0.92), 34), ((0.55, 0.2, 1.27), (0.0, 0.63, 0.92), 37), fstop=2.4), [akari_din('sit_phone', look=(24, 0, 0), eyes=(0.85, (0, -0.8)))], **DAY),
    'c6': Shot('dining', fc(A_DINF, -12, 0.9, 55, fstop=1.8, push=0.12), [akari_din('sit_phone', look=(20, 0, 0), eyes=(1.0, (0, -0.7)))], exposure=-0.6),
    'c9': Shot('dining', fc(A_DINF, 0, 0.75, 70, drop=0.04, fstop=2.0, push=0.16), [akari_din('sit_phone', look=(10, 0, 0), eyes=(1.0, (0, 0)))], exposure=-0.6),
    'c10': Shot('living', Cam(LIVCAM, ((1.74, 1.42, 1.2), (-0.25, 0.5, 0.62), 20), fstop=16), [], lights=dict(lamp=0, moon=60, fill=8)),
    'c11': Shot('living', Cam(((1.25, 0.8, 1.15), LIVDEV, 70), ((1.45, 1.05, 1.17), LIVDEV, 85), fstop=2.4), [], lights=dict(lamp=6, moon=50, fill=4)),
}

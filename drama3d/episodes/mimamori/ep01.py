# 見守りカメラ 第1話「子守唄」— クレイ風3Dのショット（台本：drama/episodes/mimamori/ep01.script.js、2Dの重ね：ep01.shots.js）
# 位置はセットの原点からの相対（m）。人物は rot=0 で -y を向く。カメラは Cam((位置, 注視点, レンズ), 動いた先, fstop)
import math
from stage import Shot, Cam, Act, ss
from sets import home as SETS
from cast import CAST, SPEAK

def build():
    SETS.build_all()

# ── よく使う位置 ─────────────────────────────
A_SOFA = (0.25, 1.40, 0.0)            # リビングのソファのアカリ
A_FACE = (0.25, 1.27, 1.10)           # その顔
A_ROOM = (0.62, -1.0, 0.0)            # 子ども部屋の入口に立つアカリ（奥を向く）
A_ROOMF = (0.62, -0.86, 1.33)
A_FLOOR = (0.35, -0.25, 0.0)          # 子ども部屋の床に座るアカリ
A_FLOORF = (0.35, -0.39, 0.77)
A_EAR = (1.0, 0.12, 0.0)              # 窓ぎわで電話するアカリ（rot 215）
A_EARF = (0.92, 0.23, 1.33)
T_EAR = (0.30, 0.62, 0.0)             # 休憩所で電話するタクミ（rot 10）
T_FACE = (0.33, 0.47, 1.43)
A_DIN = (0.0, 0.86, 0.0)              # ダイニングのアカリ
A_DINF = (0.0, 0.72, 1.11)
H_DIN = (0.95, 0.2, 0.37)             # ダイニングのひなた（rot -90 で左を向く）
H_DINF = (0.80, 0.2, 1.05)
BED = (-0.35, 0.95)
H_PILLOW = (-0.93, 0.95, 0.67)        # 寝ているひなたの頭
H_SIT = (-0.68, 0.95, 0.07)           # ベッドで起きているひなた
H_FACE = (-0.68, 0.80, 0.96)
CAMDEV = (-1.35, -0.55, 1.85)         # 棚の上の見守りカメラ（頭）
IRCAM = ((-1.32, -0.47, 1.80), (-0.70, 0.78, 0.62), 19)   # 見守りカメラの画角（赤外線の画面）
SAKURA = Act('sakura', 'sit_stroke', (-0.80, 0.30, 0.0), rot=180, look=(18, -12, 6), eyes=(0.5, (0, -0.6)), lean=(16, 0))
HINA_SLEEP = Act('hinata', 'bed_lie', head=H_PILLOW, rot=90, look=(0, 0, 0), eyes=(0.0, (0, 0)), blink=False, sway=0.3)
IR = dict(star=0, moon=0, door=0, fill=0, ir=70)
NIGHT_KID = dict(star=6, moon=25, fill=4)
LIV_CLOSE = dict(lamp=12, moon=45, fill=5)

def fc(face, yaw, dist, lens, h=0.0, drop=0.10, fstop=2.0, push=0.08, side=0.0):
    """顔の寄り。yaw=人物の正面からカメラを回す角度（度。人物の rot と同じ向きの数え方）。drop=注視点を顔より下げる（顔を字幕より上に置く）"""
    def P(d):
        y = math.radians(yaw)
        return (face[0] + math.sin(y) * d + math.cos(y) * side, face[1] - math.cos(y) * d + math.sin(y) * side, face[2] + h)
    tgt = (face[0], face[1], face[2] - drop)
    return Cam((P(dist), tgt, lens), (P(dist * (1 - push)), tgt, lens * 1.04), fstop=fstop, focus=face)

def akari_sofa(**k):
    return Act('akari', 'sit_phone', A_SOFA, rot=0, look=k.get('look', (22, 0, 0)), eyes=k.get('eyes', (0.8, (0, -0.8))), glow=k.get('glow', 1.2))

def stroke(p, lt, D):  # さくらの手：ゆっくりなでる
    p.lean(16 + math.sin(lt * 1.6) * 3, math.sin(lt * 0.8) * 4)

def door_open(stage, lt, D):
    d = SETS.SETS['kid']['door']
    d.rotation_euler = (0, 0, math.radians(95 * ss(lt / 0.6)))

def door_shut(stage, lt, D):
    SETS.SETS['kid']['door'].rotation_euler = (0, 0, 0)

def door_wide(stage, lt, D):
    SETS.SETS['kid']['door'].rotation_euler = (0, 0, math.radians(95))

def run(p, lt, D):  # 廊下を走る：手前へ進みながら上下にゆれる
    o = SETS.ORIGIN['hall']
    k = min(1.0, lt / max(D, 0.1))
    p.root.location = (o[0] + 0.05, o[1] - 1.6 + 2.6 * k, abs(math.sin(lt * 9)) * 0.03)

SHOTS = {
    # ── 冒頭：夜のリビング。スマホの光のアカリの顔
    'cold': Shot('living', fc(A_FACE, 6, 1.05, 50, fstop=1.8, push=0.12), [akari_sofa(glow=1.6)], lights=LIV_CLOSE, exposure=-0.2),
    'k2': Shot('kid', Cam(IRCAM, ((-1.26, -0.36, 1.74), (-0.74, 0.80, 0.62), 23), fstop=16), [SAKURA, HINA_SLEEP], lights=IR, fn=door_shut),
    'k3': Shot('living', fc(A_FACE, -8, 0.85, 55, fstop=1.8, push=0.1), [akari_sofa(look=(14, 0, 0), eyes=(1.0, (0, -0.3)), glow=1.6)], lights=LIV_CLOSE, exposure=-0.2),
    'title': Shot('kid', Cam(((-1.26, -0.40, 1.74), (-0.72, 0.80, 0.62), 21), fstop=16), [SAKURA, HINA_SLEEP], lights=IR, fn=door_shut),

    # ── 1. 1時40分
    'a1': Shot('living', Cam(((-1.1, -1.25, 1.45), (0.25, 1.1, 0.78), 26), ((-0.85, -1.0, 1.4), (0.25, 1.15, 0.8), 30), fstop=4),
               [akari_sofa(look=(24, 0, 0), glow=1.2)], lights=dict(lamp=34, moon=70, fill=14)),
    'a2': Shot('living', Cam(((-0.55, -0.15, 1.05), (0.02, 1.30, 0.82), 35), ((-0.45, 0.0, 1.05), (0.05, 1.30, 0.84), 38), fstop=2.8),
               [akari_sofa(look=(24, 8, 0), glow=1.2)], lights=dict(lamp=30, moon=70, fill=10)),
    'a3': Shot('living', Cam(((0.62, 1.0, 1.3), (0.25, 1.13, 0.80), 34), ((0.58, 0.98, 1.27), (0.25, 1.14, 0.80), 38), fstop=2.2),
               [akari_sofa(look=(26, 0, 0), glow=1.6)], lights=dict(lamp=22, moon=60, fill=8), exposure=-0.1),
    'a4': Shot('living', fc(A_FACE, 18, 1.0, 50, fstop=1.8, push=0.1), [akari_sofa(look=(22, 0, 0), eyes=(0.95, (0, -0.8)), glow=2.0)], lights=LIV_CLOSE, exposure=-0.2),
    'a5': Shot('kid', Cam(IRCAM, ((-1.22, -0.28, 1.70), (-0.76, 0.80, 0.62), 27), fstop=16), [SAKURA, HINA_SLEEP], lights=IR, fn=door_shut),
    'a6': Shot('kid', Cam(((-1.2, -0.10, 1.55), (-0.82, 0.70, 0.78), 30), ((-1.17, 0.0, 1.5), (-0.84, 0.74, 0.78), 34), fstop=16),
               [Act('sakura', 'sit_stroke', (-0.80, 0.30, 0.0), rot=180, look=(18, -12, 6), eyes=(0.5, (0, -0.6)), lean=(16, 0), fn=stroke), HINA_SLEEP], lights=IR, fn=door_shut),
    'a7': Shot('living', fc(A_FACE, -14, 0.9, 55, fstop=1.8, push=0.1), [akari_sofa(look=(16, 0, 0), eyes=(1.0, (0, -0.5)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
    'a8': Shot('living', fc(A_FACE, 0, 0.75, 70, drop=0.03, fstop=2.0, push=0.15), [akari_sofa(look=(10, 0, 0), eyes=(1.0, (0, 0)), glow=1.8)], lights=LIV_CLOSE, exposure=-0.2),
    'a9': Shot('hall', Cam(((0.15, 2.05, 1.45), (0.05, -0.8, 1.25), 40), ((0.12, 2.0, 1.42), (0.05, 0.3, 1.25), 36), fstop=2.4, shake=0.012, focus=(0.05, -0.6, 1.3), focus_b=(0.05, 0.9, 1.3)),
               [Act('akari', 'stand', (0.05, -1.6, 0), rot=180, look=(-4, 0, 0), eyes=(1.0, (0, 0)), lean=(10, 0), fn=run)]),
    'a10': Shot('kid', Cam(((-0.30, 0.55, 1.20), (0.75, -1.5, 1.15), 24), ((-0.25, 0.5, 1.18), (0.7, -1.5, 1.15), 27), fstop=4),
                [Act('akari', 'stand', (0.75, -1.85, 0), rot=180, look=(-2, 0, 0), eyes=(1.0, (0, 0)), lean=(4, 0))],
                lights=dict(star=6, moon=25, door=110, fill=4), fn=door_open),
    'a11': Shot('kid', Cam(((1.15, 0.0, 1.32), (1.62, 0.35, 1.25), 45), ((0.40, -0.75, 1.15), (-0.68, 0.90, 0.80), 30), k0=0.4, k1=0.92, fstop=2.8,
                           focus=(1.62, 0.35, 1.25), focus_b=H_FACE),
                [Act('hinata', 'bed_sit', H_SIT, rot=0, look=(-22, -30, 0), eyes=(0.75, (-0.6, 0.6)))], lights=dict(NIGHT_KID, door=50), fn=door_wide),
    'a12': Shot('kid', fc(H_FACE, -35, 0.75, 45, h=-0.05, drop=0.05, fstop=1.8, push=0.1),
                [Act('hinata', 'bed_sit', H_SIT, rot=0, look=(-24, -32, 0), eyes=(0.8, (-0.7, 0.7)))], lights=dict(NIGHT_KID, door=50), fn=door_wide),
    'a13': Shot('kid', Cam(((-0.68, 0.80, 0.96), CAMDEV, 85), ((-0.80, 0.58, 1.10), CAMDEV, 100), fstop=2.4), [], lights=dict(NIGHT_KID, door=50), fn=door_wide),
    'a14': Shot('kid', Cam(((-1.05, 0.0, 1.55), (-1.35, -0.57, 1.85), 70), ((-1.17, -0.22, 1.68), (-1.35, -0.57, 1.85), 80), fstop=2.4), [], lights=dict(NIGHT_KID, door=50), fn=door_wide),

    # ── 2. ゲスト
    'b0': Shot('kid', fc(A_ROOMF, 180, 1.0, 50, fstop=1.8, push=0.1), [Act('akari', 'stand', A_ROOM, rot=180, look=(-14, 30, 0), eyes=(1.0, (0.5, 0.6)))], lights=dict(NIGHT_KID, door=40), fn=door_wide),
    'b1': Shot('kid', Cam(((0.75, -1.25, 1.0), (0.05, 0.35, 0.55), 26), ((0.65, -1.1, 0.95), (0.05, 0.35, 0.55), 29), fstop=3.2),
               [Act('akari', 'sit_floor_phone', A_FLOOR, rot=0, look=(26, 0, 0), eyes=(0.8, (0, -0.8)), glow=1.4), HINA_SLEEP], lights=dict(NIGHT_KID, door=30), fn=door_wide),
    'b2': Shot('kid', fc(A_FLOORF, 10, 0.95, 45, drop=0.12, fstop=1.8, push=0.12),
               [Act('akari', 'sit_floor_phone', A_FLOOR, rot=0, look=(24, 0, 0), eyes=(0.9, (0, -0.8)), glow=1.8), HINA_SLEEP], lights=dict(NIGHT_KID, door=30), exposure=-0.1, fn=door_wide),
    'b9': Shot('kid', fc(A_EARF, 215 + 20, 1.2, 40, fstop=2.0), [Act('akari', 'ear', A_EAR, rot=215, look=(6, 0, 0), eyes=(0.9, (0, -0.2)))], lights=dict(NIGHT_KID, door=40), fn=door_wide),
    'b10': Shot('work', fc(T_FACE, 10 - 15, 1.6, 40, drop=0.18, fstop=2.4), [Act('takumi', 'ear', T_EAR, rot=10, look=(8, 0, 0), eyes=(0.75, (0, -0.4)))]),
    'b11': Shot('kid', fc(A_EARF, 215 - 10, 0.85, 55, fstop=1.8, push=0.1), [Act('akari', 'ear', A_EAR, rot=215, look=(4, 0, 0), eyes=(1.0, (0, 0)))], lights=dict(NIGHT_KID, door=40), fn=door_wide),
    'b12': Shot('work', fc(T_FACE, 10 + 12, 0.95, 55, fstop=1.8, push=0.1), [Act('takumi', 'ear', T_EAR, rot=10, look=(2, 0, 0), eyes=(0.9, (0, 0)))]),

    # ── 3. よるのママ（朝のダイニング）
    'c0': Shot('dining', fc(A_DINF, 10, 1.0, 50, fstop=1.8), [Act('akari', 'sit', A_DIN, rot=0, look=(4, 0, 0), eyes=(0.85, (0, 0)))], exposure=-0.5),
    'c1': Shot('dining', Cam(((-0.95, -0.95, 1.45), (0.45, 0.5, 0.9), 30), ((-0.85, -0.85, 1.42), (0.45, 0.5, 0.9), 32), fstop=4),
               [Act('akari', 'sit', A_DIN, rot=0, look=(10, 20, 0)), Act('hinata', 'sit', H_DIN, rot=-90, look=(14, 0, 0))], exposure=-0.6),
    'c2': Shot('dining', fc(H_DINF, -90 + 25, 1.1, 45, fstop=1.8), [Act('hinata', 'sit', H_DIN, rot=-90, look=(6, 18, 0), eyes=(0.9, (0.5, 0.2))), Act('akari', 'sit', A_DIN, rot=0, look=(8, 40, 0))], exposure=-0.5),
    'c3': Shot('dining', fc(A_DINF, 40, 0.95, 50, fstop=1.8), [Act('akari', 'sit', A_DIN, rot=0, look=(10, 42, 0), eyes=(0.9, (0.6, -0.2)), lean=(8, 0))], exposure=-0.5),
    'c4': Shot('dining', fc(H_DINF, -90 + 20, 1.05, 50, fstop=1.8), [Act('hinata', 'sit', H_DIN, rot=-90, look=(4, 22, 0), eyes=(0.95, (0.6, 0.2))), Act('akari', 'sit', A_DIN, rot=0, look=(8, 40, 0))], exposure=-0.5),
    'c5': Shot('dining', fc(A_DINF, 30, 0.8, 60, fstop=1.8, push=0.1), [Act('akari', 'sit', A_DIN, rot=0, look=(6, 38, 0), eyes=(1.0, (0.5, 0)), lean=(6, 0))], exposure=-0.55),
    'c6': Shot('dining', fc(H_DINF, -90 + 15, 1.05, 50, fstop=1.8), [Act('hinata', 'sit_hand', H_DIN, rot=-90, look=(0, 20, 0), eyes=(0.7, (0.6, 0.2)))], exposure=-0.5),
    'c7': Shot('dining', Cam(((0.6, 0.15, 1.3), (0.0, 0.62, 0.92), 34), ((0.55, 0.2, 1.27), (0.0, 0.63, 0.92), 37), fstop=2.4),
               [Act('akari', 'sit_phone', A_DIN, rot=0, look=(24, 0, 0), eyes=(0.85, (0, -0.8)), glow=0.8)], exposure=-0.5),
    'c9': Shot('kid', Cam(((-1.20, -0.30, 1.68), (-0.70, 0.82, 0.78), 26), ((-1.16, -0.22, 1.65), (-0.70, 0.84, 0.80), 30), fstop=16),
               [Act('hinata', 'bed_sit', H_SIT, rot=0, look=(-22, -30, 0), eyes=(0.9, (-0.7, 0.7)))], lights=IR, fn=door_shut),
    'c10': Shot('dining', fc(A_DINF, -12, 0.85, 55, fstop=1.8, push=0.1), [Act('akari', 'sit_phone', A_DIN, rot=0, look=(18, 0, 0), eyes=(0.95, (0, -0.7)), glow=1.0)], exposure=-0.55),
    'c11': Shot('kid', Cam(IRCAM, ((-1.28, -0.38, 1.76), (-0.72, 0.82, 0.62), 22), fstop=16), [HINA_SLEEP], lights=IR, fn=door_shut),
    'c12': Shot('dining', fc(A_DINF, 0, 0.9, 60, drop=0.05, fstop=2.0, push=0.22), [Act('akari', 'sit_phone', A_DIN, rot=0, look=(12, 0, 0), eyes=(1.0, (0, -0.2)), glow=1.0)], exposure=-0.6),
}

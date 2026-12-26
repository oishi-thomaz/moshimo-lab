# 見守りカメラ の3Dで各話が共通に使う位置・カメラ・動き
import math
from stage import Shot, Cam, Act, ss
from sets import home as SETS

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


# ── 第2話から使う場所 ─────────────────────────────
# 外廊下（genkan＝うちの玄関の前、apart＝さくらのアパート）：ドアは x=0・y=0.79、植木鉢 (-0.75, 0.6)、玄関のカメラ (0.75, 0.74, 2.1)
GKCAM = ((0.72, 0.62, 2.05), (-0.35, -0.05, 0.55), 17)
# 寝室：枕は y=1.3。左からアカリ・ひなた・タクミ
BED_A, BED_H, BED_T = (-0.9, 1.20, 0.66), (-0.3, 1.20, 0.64), (0.3, 1.20, 0.68)
# 公園：街灯 (0.9, 0.6)・ベンチ (-0.6, 1.3)

def gk_door(deg):
    def f(stage, lt, D, _d=deg):
        h = SETS.SETS[stage.cur.set].get('door')
        if h is not None:
            h.rotation_euler = (0, 0, math.radians(_d(lt, D) if callable(_d) else _d))
    return f

def police(stage, lt, D):
    L = SETS.SETS['park']['lights']
    k = 0.5 + 0.5 * math.sin(lt * 9)
    L['police'].data.energy = 900 * k
    L['police2'].data.energy = 900 * (1 - k)

def walk(dx, dy, base, speed=1.0):
    """人物を base から (dx, dy) だけショットの間に歩かせる（上下に少しゆれる）"""
    def f(p, lt, D):
        k = min(1.0, lt / max(D, 0.1)) * speed
        o = p.origin
        p.root.location = (o[0] + base[0] + dx * k, o[1] + base[1] + dy * k, o[2] + base[2] + abs(math.sin(lt * 6)) * 0.015)
    return f

def leds(name, on):
    """見守りカメラの赤い点を点ける／消す（name は kidcam・livcam・c_cam）"""
    import bpy
    m = SETS.M('led') if on else SETS.M('ledoff')
    for o in bpy.data.objects:
        if o.name.startswith(name + '_led'):
            o.active_material = m

def hide(prefix, on=True):
    import bpy
    for o in bpy.data.objects:
        if o.name.startswith(prefix):
            o.hide_render = on

# よく使う人物の置き方
T_DIN = (0.0, -0.45, 0.0)             # ダイニングの手前のいすのタクミ（奥を向く rot 180）
T_DINF = (0.0, -0.28, 1.18)
LIVCAM = ((1.80, 1.52, 1.22), (-0.25, 0.45, 0.62), 17)   # リビングの見守りカメラの画角
LIVDEV = (1.92, 1.66, 1.19)
SAK_DOOR = (0.0, 0.55, 0.0)           # さくら：アパートのドアの前（手前を向く）
SAK_DOORF = (0.0, 0.41, 1.33)
A_CORR = (0.25, -0.35, 0.0)           # アカリ：外廊下（奥のドアを向く rot 180）
A_CORRF = (0.25, -0.21, 1.33)

def akari_din(pose='sit', **k):
    return Act('akari', pose, A_DIN, rot=0, look=k.get('look', (6, 0, 0)), eyes=k.get('eyes', (0.85, (0, 0))), glow=k.get('glow', 0.8), lean=k.get('lean', (0, 0)))

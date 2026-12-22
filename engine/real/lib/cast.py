"""人物を短く書くための土台（2026/12/22 0852〜）。sprites.py の頭で from cast import * して使う。
cast(key, 見た目, {名前: ポーズ, ...}, items={小物の名前: 部品}, warm=, sweat=)：名前は key_ポーズ名 になる。
ポーズは POSE の名前か dict（arms・legs・head・yaw・mouth に加えて item＝持つ物の名前か並び・eyes＝目をつぶる・sweat＝汗・base＝もとにする POSE）。"""
from spr import *

SIT = ((-1.45, 0, 0.05), (-1.45, 0, -0.05))          # いす・ベンチに座った足
PH = [(0.1, 0.17, 0.025, 'shoe:#18181c', (0, 0.02, 0.08)), (0.085, 0.15, 0.006, 'emit:#9cc8ff', (0, 0.02, 0.095))]
MIKAN = [(0.1, 0.09, 0.1, 'plain:#f08a1a', (0, -0.02, 0.1)), (0.02, 0.012, 0.02, 'plain:#4a6a2a', (0, 0.03, 0.1))]
HASHI = [(0.014, 0.014, 0.3, 'plain:#7a2a18', (0.015, -0.03, 0.12)), (0.014, 0.014, 0.3, 'plain:#7a2a18', (-0.015, -0.02, 0.12))]
MUG = [(0.11, 0.13, 0.11, 'plain:#f2f0ea', (0, 0.0, 0.13)), (0.095, 0.01, 0.095, 'plain:#7a8a30', (0, 0.066, 0.13))]
MEGANE = [(0.14, 0.022, 0.018, 'plain:#16161a', (sx * 0.088, 0.27 + sy * 0.055, 0.214)) for sx in (-1, 1) for sy in (-1, 1)] + \
         [(0.022, 0.13, 0.018, 'plain:#16161a', (sx * 0.088 + q * 0.06, 0.27, 0.214)) for sx in (-1, 1) for q in (-1, 1)] + \
         [(0.05, 0.014, 0.014, 'plain:#16161a', (0, 0.285, 0.214))] + [(0.012, 0.016, 0.2, 'plain:#16161a', (sx * 0.207, 0.29, 0.115)) for sx in (-1, 1)]
CAP = lambda c: [(0.45, 0.13, 0.43, 'cloth:' + c, (0, 0.5, 0.0)), (0.34, 0.025, 0.17, 'cloth:' + c, (0, 0.45, 0.28))]
def box_item(w=0.42, h=0.3, d=0.32, y=0.02, z=0.24, x=0.2):      # 両手で抱える段ボール（右手＝画面の左の手先が原点）
    return [(w, h, d, 'plain:#c39a6a', (x, y, z)), (w * 1.005, 0.05, d * 1.005, 'plain:#d8b88a', (x, y + h * 0.36, z)), (w * 0.3, h * 0.3, d * 1.01, 'plain:#f4f2ec', (x + w * 0.22, y - h * 0.1, z))]

POSE = {
    'stand': dict(yaw=-0.2),
    'talk': dict(arms=((-1.3, 0, -0.15), (-0.25, 0, 0.2)), yaw=-0.2, mouth=True),
    'phone': dict(arms=((-1.3, 0, -0.3), (-0.3, 0, 0.15)), head=(0.3, 0, 0), yaw=-0.2, item='ph'),
    'call': dict(arms=((-2.3, 0, -0.2), (-0.3, 0, 0.15)), head=(0, 0, 0.08), yaw=-0.25, mouth=True, item='phc'),
    'think': dict(arms=((-2.2, 0, -0.75), (-0.3, 0, 0.3)), head=(0.05, 0, 0.12), yaw=-0.25),
    'happy': dict(arms=((0, 0, -2.3), (0, 0, 2.3)), head=(-0.2, 0, 0), yaw=-0.2, mouth=True),
    'guts': dict(arms=((-2.5, 0, -0.3), (-0.9, 0, 0.3)), head=(-0.12, 0, 0), yaw=-0.2, mouth=True),
    'odoroki': dict(arms=((-0.5, 0, -0.75), (-0.5, 0, 0.75)), head=(-0.15, 0, 0), yaw=-0.2, mouth=True),
    'sigh': dict(arms=((-0.2, 0, -0.1), (-0.2, 0, 0.1)), head=(0.35, 0, 0), yaw=-0.2, eyes=True),
    'smile': dict(arms=((-0.4, 0, -0.1), (-0.4, 0, 0.1)), head=(-0.05, 0, 0.05), yaw=-0.2, mouth=True),
    'back': dict(yaw=PI * 0.92),
}
PHC = [(0.03, 0.17, 0.09, 'shoe:#18181c', (0.06, 0.02, 0.02))]   # 耳にあてるスマホ


def cast(key, opt, poses, items=None, warm=False, sweat=False):
    names = [key + '_' + n for n in poses]
    if not go(*names):
        return
    stage(warm=warm); p = Person(key, **opt)
    its = {'ph': (PH, 0), 'phc': (PHC, 0)}
    for k, v in (items or {}).items():
        its[k] = v if isinstance(v, tuple) else (v, 0)
    for k, (parts, where) in its.items():        # where＝0 / 1（手）・'head'・'body'
        p.add_item(k, parts, arm=where if where in (0, 1) else None, head=where == 'head')
    p.add_sweat()
    for n, ps in poses.items():
        nm = key + '_' + n
        if not go(nm):
            continue
        d = dict(POSE[ps]) if isinstance(ps, str) else {**POSE.get(ps.get('base', ''), {}), **ps}
        d.pop('base', None); it = d.pop('item', None); eyes = d.pop('eyes', False); sw = d.pop('sweat', False)
        on = [it] if isinstance(it, str) else list(it or [])
        for k, (_, where) in its.items():
            p.show(k, k in on)
        p.show('sweat', sw); p.eyes_closed(eyes); p.pose(**d); shoot(nm); p.eyes_closed(False)


def aruki(yaw=-0.6, amp=0.8, **kw):            # 歩き4枚（walk1〜4）
    out = {}
    for i in range(4):
        a, l = walk(i * PI / 2, amp); out['walk%d' % (i + 1)] = dict(arms=a, legs=l, yaw=yaw, **kw)
    return out


def kage(on):                                  # 床の影を出す・消す（空中に浮く小物は消す）
    bpy.data.objects['floor'].hide_render = not on


def prop(name, parts, rot=-25, warm=False, shadow=True):    # 小物だけを撮る（大きく作る。名前は prop_ で始める）
    if not go(name):
        return
    from blocky import M as BM, empty, box
    stage(warm=warm); g = empty(name); g.rotation_euler = (R(90), 0, R(rot))
    for w, h, d, col, loc in parts:
        kind, c = col.split(':') if ':' in col else ('plain', col)
        box(w, h, d, BM(kind, c), g, loc, min(0.02, w / 4, h / 4, d / 4))
    kage(shadow); shoot(name)

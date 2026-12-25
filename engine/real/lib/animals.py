"""箱の犬と猫（2026/12/25 0871〜）。人物と同じ箱の作りで、いつもの絵になじむように。from cast import * のあとに from animals import * で使う。
dobutsu(key, 種類, 色, {名前: dict(pose=, yaw=, eyes=, mouth=, tilt=)}, warm=)：名前は prop_<key>_<名前> になる（足もとの基準が自分の下のまん中になる）。
種類＝inu / neko。色＝(体, 白いところ, 耳・しま)。pose＝tatsu（立つ）/ osuwari（おすわり）/ kou（丸くなって寝る・ひざの上）/ tobi（前足を上げて飛びつく）。
実物の1.8倍で撮るので、chr の h は 人の背の高さ ÷1.8 を入れると人と大きさが合う。"""
from cast import *
from blocky import M as _M, empty, box
import bpy

BAI = 1.8
SHIBA = ('#c98a4a', '#f6ead8', '#a86a32'); SHIRO = ('#f4f0e8', '#ffffff', '#e2cdb4'); KURO = ('#3a3434', '#c9a071', '#231f1f')
CHATORA = ('#d9964c', '#f8eede', '#b06a28'); HAIIRO = ('#8c9098', '#f0f0f0', '#62666e'); KURONEKO = ('#2c2a30', '#3a383e', '#1c1a1f'); MIKE = ('#f4efe6', '#ffffff', '#b8743a')


def _mimi(kind, col, inner, h, sx):
    """耳：猫は四角すい（とがる）、犬は少し寝た三角"""
    r, d = (0.085, 0.15) if kind == 'neko' else (0.075, 0.13)
    for rr, dd, c, dz in ((r, d, col, 0), (r * 0.55, d * 0.7, inner, 0.03)):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=rr, depth=dd); o = bpy.context.object
        o.data.materials.append(_M('cloth', c)); o.parent = h; o.location = (sx * 0.115, 0.2 + dd / 2, dz); o.rotation_euler = (R(-90), R(45), 0); o.scale = (1, 1, 1)
        o.rotation_euler = (R(-90), 0, 0)


def _tsukuru(kind, col, pose, yaw=0.0, eyes=False, mouth=False, tilt=0.0, look=0.0):
    neko = kind == 'neko'; c, w, d = col; b = _M('cloth', c); wh = _M('cloth', w); dk = _M('cloth', d); bk = _M('eye', '#141214')
    root = empty('d'); root.rotation_euler = (R(90), 0, 0); root.scale = (BAI,) * 3; g = empty('dg', root); g.rotation_euler = (0, yaw, 0)
    W = 0.2 if neko else 0.25
    if pose == 'tatsu':
        box(W, W, 0.5, b, g, (0, 0.34, -0.05), 0.04); box(W * 0.8, 0.06, 0.4, wh, g, (0, 0.235, -0.03), 0.02)
        for sx in (-1, 1):
            for z in (0.13, -0.24):
                box(0.075, 0.26, 0.085, b, g, (sx * W * 0.32, 0.14, z), 0.02); box(0.085, 0.06, 0.11, wh, g, (sx * W * 0.32, 0.03, z + 0.015), 0.02)
        hp = (0, 0.54, 0.23); tp = (0, 0.46, -0.3)
    elif pose == 'osuwari':
        t = box(W, 0.42, W, b, g, (0, 0.27, 0.0), 0.05); t.rotation_euler = (R(-14), 0, 0); box(W * 0.72, 0.28, 0.05, wh, g, (0, 0.33, 0.125), 0.02)
        for sx in (-1, 1):
            box(0.075, 0.28, 0.08, b, g, (sx * W * 0.3, 0.14, 0.15), 0.02); box(0.085, 0.06, 0.12, wh, g, (sx * W * 0.3, 0.03, 0.175), 0.02); box(0.1, 0.17, 0.2, b, g, (sx * W * 0.55, 0.1, -0.05), 0.03)
        hp = (0, 0.575, 0.09); tp = (0.03, 0.14, -0.17)
    elif pose == 'kou':
        box(0.5, 0.19, 0.32, b, g, (0, 0.1, 0), 0.08); box(0.3, 0.06, 0.1, wh, g, (-0.05, 0.05, 0.15), 0.03); hp = (-0.17, 0.2, 0.12); tp = None
        t = box(0.34, 0.075, 0.08, b, g, (0.06, 0.05, 0.2), 0.03); t.rotation_euler = (0, 0.12, 0); box(0.08, 0.077, 0.082, wh if not neko else dk, g, (-0.11, 0.05, 0.22), 0.03)
    else:      # tobi：後ろ足で立って前足を上げる
        t = box(W, 0.48, W, b, g, (0, 0.42, 0.0), 0.05); t.rotation_euler = (R(8), 0, 0); box(W * 0.72, 0.36, 0.05, wh, g, (0, 0.43, 0.12), 0.02)
        for sx in (-1, 1):
            box(0.09, 0.2, 0.1, b, g, (sx * W * 0.35, 0.11, -0.02), 0.02); box(0.095, 0.06, 0.15, wh, g, (sx * W * 0.35, 0.03, 0.02), 0.02)
            a = box(0.07, 0.24, 0.075, b, g, (sx * W * 0.5, 0.6, 0.19), 0.02); a.rotation_euler = (R(-60), 0, sx * 0.2); box(0.08, 0.08, 0.08, wh, g, (sx * (W * 0.5 + 0.02), 0.66, 0.31), 0.02)
        hp = (0, 0.74, 0.07); tp = (0, 0.24, -0.16)
    if tp:
        if neko:
            a = box(0.05, 0.3, 0.05, b, g, (tp[0], tp[1] + 0.13, tp[2] - 0.02), 0.02); a.rotation_euler = (R(-14), 0, 0.1); a2 = box(0.052, 0.12, 0.052, dk, g, (tp[0] - 0.035, tp[1] + 0.32, tp[2] - 0.06), 0.02); a2.rotation_euler = (0, 0, 0.35)
        else:
            a = box(0.09, 0.2, 0.09, b, g, (tp[0], tp[1] + 0.07, tp[2]), 0.035); a.rotation_euler = (R(20), 0, 0); box(0.092, 0.11, 0.13, wh, g, (tp[0], tp[1] + 0.17, tp[2] + 0.05), 0.035)
    h = empty('dh', g, hp); h.rotation_euler = (0, look, tilt); HW = 0.36
    box(HW, 0.29, 0.28, b, h, (0, 0.05, 0), 0.05); box(HW * 0.72, 0.13, 0.03, wh, h, (0, -0.02, 0.135), 0.02)
    if neko:
        box(0.12, 0.075, 0.05, wh, h, (0, -0.015, 0.155), 0.02); box(0.04, 0.026, 0.02, _M('plain', '#e08a8a'), h, (0, 0.022, 0.182), 0.006)
        for sx in (-1, 1):
            for q in (0, 1):
                a = box(0.13, 0.006, 0.006, _M('plain', '#ffffff'), h, (sx * 0.19, -0.005 - q * 0.03, 0.15), 0.001); a.rotation_euler = (0, 0, sx * (0.12 - q * 0.25))
        for q in (-1, 0, 1):
            box(0.03, 0.075, 0.02, dk, h, (q * 0.06, 0.165, 0.135), 0.006)
    else:
        box(0.17, 0.12, 0.13, wh, h, (0, -0.025, 0.18), 0.03); box(0.065, 0.045, 0.03, bk, h, (0, 0.022, 0.245), 0.012)
        if mouth:
            box(0.07, 0.075, 0.02, _M('plain', '#e8788a'), h, (0, -0.095, 0.235), 0.012)
        for sx in (-1, 1):
            box(0.05, 0.022, 0.015, wh, h, (sx * 0.09, 0.145, 0.138), 0.006)
    for sx in (-1, 1):
        ex = sx * (0.1 if neko else 0.105); box(0.052, 0.016 if eyes else 0.07, 0.02, bk, h, (ex, 0.075, 0.142), 0.006)
        if not eyes:
            box(0.018, 0.022, 0.01, _M('eye', '#ffffff'), h, (ex + 0.01, 0.092, 0.153), 0.003)
        box(0.05, 0.02, 0.01, _M('plain', '#f0a0a0'), h, (sx * 0.145, 0.0, 0.14), 0.004); _mimi(kind, b.name.replace('cloth', ''), '#f0b8b0' if neko else w, h, sx)
    return root


def dobutsu(key, kind, col, poses, warm=False):
    for n, ps in poses.items():
        nm = 'prop_%s_%s' % (key, n)
        if go(nm):
            stage(warm=warm); _tsukuru(kind, col, **ps); shoot(nm)

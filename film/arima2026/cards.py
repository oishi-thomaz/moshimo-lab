"""勝負服・ゼッケン・看板の絵。usage: cards.py <保存先>"""
import sys, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from data import H
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
f = lambda s: ImageFont.truetype(FB, s, index=0)
K, W, R, Y, B, P = (14, 14, 16), (240, 240, 240), (214, 14, 18), (246, 208, 10), (12, 74, 200), (250, 140, 205)
G, SB, LB, DR, LP, PU, TQ, BR = (6, 140, 42), (120, 196, 240), (120, 196, 240), (176, 10, 14), (186, 122, 214), (92, 34, 176), (24, 140, 196), (26, 16, 14)
S = 1024


def torso(n):
    base = {1: K, 2: W, 3: G, 4: SB, 5: R, 6: Y, 7: R, 8: B, 9: K, 10: Y, 11: K, 12: G, 13: LB, 14: LP, 15: SB, 16: BR}[n]
    im = Image.new('RGB', (S, S), base); d = ImageDraw.Draw(im)
    def X(c): d.line([(120, 40), (904, 984)], fill=c, width=150); d.line([(904, 40), (120, 984)], fill=c, width=150)
    def stripes(c, k=5):
        w = S / (2 * k + 1)
        for i in range(k): d.rectangle([w * (2 * i + 1), 0, w * (2 * i + 2), S], fill=c)
    if n in (1, 11): X(R)
    if n == 5: X(B)
    if n == 2: d.rectangle([0, 520, S, 660], fill=R)
    if n == 3: d.rectangle([0, 520, S, 660], fill=Y)
    if n == 9: d.rectangle([0, 520, S, 650], fill=W)
    if n == 4:
        z = 8; pts = [(0, 0)] + [(i * S / (2 * z), 330 if i % 2 else 520) for i in range(2 * z + 1)] + [(S, 0)]; d.polygon(pts, fill=B)
    if n in (6, 10): stripes(K, 5)
    if n == 13: stripes(DR, 5)
    if n == 8: d.line([(150, -20), (880, 1040)], fill=P, width=170)
    if n == 7:
        for x in (190, 440, 690): d.rectangle([x, 0, x + 140, S], fill=G)
        for y in (330, 560, 790): d.rectangle([0, y, S, y + 120], fill=G)
    if n == 12:
        for y in (330, 620): d.rectangle([0, y, S, y + 145], fill=W)
    if n == 14:
        w, h = S / 5, S / 4
        for i in range(-1, 7):
            for j in range(-1, 6): cx, cy = i * w + w / 2, j * h + h / 2; d.polygon([(cx - w / 2, cy), (cx, cy - h / 2), (cx + w / 2, cy), (cx, cy + h / 2)], fill=PU)
    if n == 15:
        for i in range(4):
            for j in range(4): cx, cy = 150 + i * 241, 130 + j * 255; d.ellipse([cx - 70, cy - 70, cx + 70, cy + 70], fill=R)
    if n == 16:
        for y in (90, 300): d.rectangle([0, y, S, y + 110], fill=TQ)
        d.ellipse([400, 520, 624, 744], outline=(200, 200, 200), width=22); d.ellipse([450, 570, 574, 694], outline=(200, 200, 200), width=14)
    return im


def arm(n):
    base = {1: Y, 2: R, 3: Y, 4: W, 5: W, 6: R, 7: R, 8: P, 9: R, 10: Y, 11: Y, 12: W, 13: DR, 14: LP, 15: SB, 16: BR}[n]
    im = Image.new('RGB', (S, S), base); d = ImageDraw.Draw(im); b = {2: W, 3: R, 9: W, 10: B, 12: R, 13: W, 14: PU, 15: R}.get(n)       # 横＝肩→手首、縦＝腕まわり
    if b: d.rectangle([370, 0, 540, S], fill=b)
    if n in (1, 11, 5):
        for y in (110, 430, 750): d.rectangle([0, y, S, y + 160], fill=K if n != 5 else R)
    if n == 4: d.polygon([(0, 0)] + [(330 if i % 2 else 190, i * S / 8) for i in range(9)] + [(0, S)], fill=B)
    if n == 16:
        for x in (120, 400, 680): d.rectangle([x, 0, x + 140, S], fill=TQ)
    return im


def cloth(h, sd):
    n, name = h['n'], h['name']; w, hh = 1024, 760; im = Image.new('RGB', (w, hh), (40, 26, 128)); d = ImageDraw.Draw(im); t = str(n); F = f(500 if n < 10 else 460); x0, y0, x1, y1 = d.textbbox((0, 0), t, font=F)
    nw = min(x1 - x0, 620); q = Image.new('L', (x1 - x0 + 8, y1 - y0 + 8), 0); ImageDraw.Draw(q).text((4 - x0, 4 - y0), t, font=F, fill=255); q = q.resize((int(nw * 1.12), 440)); im.paste((248, 248, 250), ((w - q.width) // 2 + sd * 130, 50), q)
    s = 124
    while d.textlength(name, font=f(s)) > 860: s -= 2
    d.text(((w - d.textlength(name, font=f(s))) / 2 + sd * 40, 540), name, font=f(s), fill=(248, 248, 250)); return im


if __name__ == '__main__':
    for h in H:
        n = h['n']; a = Image.new('RGB', (2 * S, S)); a.paste(torso(n), (0, 0)); a.paste(arm(n), (S, 0)); a.save(f'{O}/silk{n:02d}.png'); q = Image.new('RGB', (2048, 760)); q.paste(cloth(h, 1), (0, 0)); q.paste(cloth(h, -1), (1024, 0)); q.save(f'{O}/cloth{n:02d}.png')
    # ターフビジョン・ゴール板・ハロン棒・ゲートの番号
    im = Image.new('RGB', (1920, 720), (36, 10, 60)); d = ImageDraw.Draw(im)
    for y in range(720): d.line([(0, y), (1920, y)], fill=(30 + y // 14, 8 + y // 40, 66 + y // 9))
    d.text((960, 200), '第71回 グランプリ', font=f(110), fill=(240, 214, 140), anchor='mm'); d.text((960, 430), '有馬記念', font=f(270), fill=(255, 250, 235), anchor='mm'); d.text((960, 640), '2026.12.27  NAKAYAMA 2500m TURF', font=f(64), fill=(225, 205, 160), anchor='mm'); im.save(f'{O}/vision.png')
    im = Image.new('RGB', (400, 1200), (120, 12, 30)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 399, 1199], outline=(230, 200, 110), width=26)
    for i, c in enumerate('有馬記念'): d.text((200, 180 + i * 235), c, font=f(210), fill=(255, 250, 235), anchor='mm')
    d.text((200, 1110), 'GOAL', font=f(96), fill=(240, 214, 140), anchor='mm'); im.save(f'{O}/goal.png')
    im = Image.new('RGB', (2400, 120), (120, 12, 30)); d = ImageDraw.Draw(im)
    for i in range(3): d.text((400 + i * 800, 58), '有馬記念  GRAND PRIX', font=f(66), fill=(250, 232, 190), anchor='mm')
    im.save(f'{O}/banner.png')
    for k in range(2, 24, 2):
        im = Image.new('RGB', (128, 256), (250, 250, 250)); ImageDraw.Draw(im).text((64, 120), str(k), font=f(110 if k < 10 else 88), fill=(200, 10, 14), anchor='mm'); im.save(f'{O}/f{k:02d}.png')
    for k in range(1, 17):
        im = Image.new('RGB', (128, 128), (245, 245, 245)); ImageDraw.Draw(im).text((64, 60), str(k), font=f(92), fill=(20, 20, 24), anchor='mm'); im.save(f'{O}/g{k:02d}.png')

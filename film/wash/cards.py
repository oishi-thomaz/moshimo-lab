import sys, os
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1] + '/'; os.makedirs(O, exist_ok=True); F = lambda s, w='Black': ImageFont.truetype(f'/usr/share/fonts/opentype/noto/NotoSansCJK-{w}.ttc', s, index=0)
def pan(n, L, bg=(6, 10, 24)):
    i = Image.new('RGB', (1400, 620), bg); d = ImageDraw.Draw(i)
    for t, s, x, y, c in L: d.text((x, y), t, font=F(s), fill=c, anchor='mm')
    return i, d
def car(d, x, y, k, c):
    d.rounded_rectangle((x - 260 * k, y - 40 * k, x + 260 * k, y + 70 * k), 40 * k, fill=c); d.polygon([(x - 170 * k, y - 35 * k), (x - 100 * k, y - 130 * k), (x + 110 * k, y - 130 * k), (x + 190 * k, y - 35 * k)], fill=c); [d.ellipse((x + a * k - 52 * k, y + 20 * k, x + a * k + 52 * k, y + 124 * k), fill=(6, 10, 24), outline=c, width=int(18 * k)) for a in (-150, 150)]
W, G, Y, R_ = (240, 245, 255), (70, 255, 150), (255, 210, 50), (255, 70, 60)
i, d = pan('', [('お車を確認しました', 120, 700, 90, W), ('洗車を開始します', 110, 700, 545, G)]); car(d, 700, 318, 1.05, G); i.save(O + 'w_in.png')
i, d = pan('', [('形を読み取り中', 130, 700, 120, W)]); d.rounded_rectangle((150, 300, 1250, 400), 30, outline=W, width=8); d.rounded_rectangle((165, 315, 820, 385), 20, fill=G); d.text((700, 500), '60%', font=F(110), fill=G, anchor='mm'); i.save(O + 'w_scan.png')
i, d = pan('', [('判定', 90, 200, 110, W), ('とても細い車', 170, 760, 130, Y), ('幅 46cm', 130, 420, 350, W), ('高さ 172cm', 130, 1000, 350, W), ('タイヤ：見つかりません', 95, 700, 520, R_)]); i.save(O + 'w_judge.png')
for n, t, c in (('w_wash', 'ブラシ洗浄中', G), ('w_wax', 'ワックス', Y), ('w_dry', '乾燥中', (90, 200, 255)), ('w_end', '洗車完了', G)): i, d = pan('', [(t, 210, 700, 220, c), ('前に進まないでください' if n != 'w_end' else 'ご利用ありがとうございました', 88, 700, 480, W)]); i.save(O + n + '.png')
# 服のタグ
i = Image.new('RGB', (900, 1200), (238, 236, 228)); d = ImageDraw.Draw(i); k = (30, 30, 34)
d.text((450, 130), '綿 100%', font=F(110, 'Bold'), fill=k, anchor='mm'); x, y = 450, 520; d.line([(x - 260, y - 130), (x - 200, y + 150), (x + 200, y + 150), (x + 260, y - 130)], fill=k, width=26, joint='curve'); d.line([(x - 255, y - 80), (x - 130, y - 110), (x, y - 70), (x + 130, y - 110), (x + 255, y - 80)], fill=k, width=20); d.line([(x - 300, y - 200), (x + 300, y + 220)], fill=(200, 20, 20), width=34); d.line([(x + 300, y - 200), (x - 300, y + 220)], fill=(200, 20, 20), width=34); d.text((450, 900), '水洗い不可', font=F(150), fill=(200, 20, 20), anchor='mm'); d.text((450, 1060), '手洗いもできません', font=F(72, 'Bold'), fill=k, anchor='mm'); i.save(O + 'w_label.png')
i = Image.new('RGB', (1800, 300), (18, 70, 190)); d = ImageDraw.Draw(i); d.text((900, 150), 'SUPER 洗車', font=F(210), fill=(255, 255, 255), anchor='mm'); i.save(O + 'w_sign.png')

"""0827 の駅の広告（架空の婚活の広告と、消えたあとの広告）。出力先は環境変数 REAL_TEX"""
from PIL import Image, ImageDraw, ImageFont
import os
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
OUT = os.environ.get('REAL_TEX', 'tex') + '/'
os.makedirs(OUT, exist_ok=True)
if not os.path.exists(FB):
    FB = [os.path.join(dp, f) for dp, dn, fn in os.walk('/usr/share/fonts') for f in fn if 'NotoSansCJK' in f and ('Black' in f or 'Bold' in f)][0]
def ad(path, bg, lines, sub=None, deco=True):
    W, H = 1600, 900
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    if deco:
        for i in range(9):
            d.ellipse((1150 + (i % 3) * 120, 120 + (i // 3) * 120, 1240 + (i % 3) * 120, 210 + (i // 3) * 120), fill=(255, 255, 255))
        d.polygon([(1320, 620), (1260, 560), (1260, 520), (1300, 500), (1320, 520), (1340, 500), (1380, 520), (1380, 560)], fill=(240, 80, 110))
    y = 170
    for txt, size, col in lines:
        f = ImageFont.truetype(FB, size); d.text((110, y), txt, font=f, fill=col); y += size * 1.3
    if sub:
        f = ImageFont.truetype(FB, 56); d.text((110, H - 150), sub, font=f, fill=(255, 255, 255))
    im.save(path)
ad(OUT + 'ad_konkatsu.png', (250, 170, 185), [('今年こそ、', 150, (255, 255, 255)), ('結婚。', 220, (200, 30, 70))], 'もしも婚活センター')
ad(OUT + 'ad_other.png', (120, 170, 210), [('冬の旅、', 150, (255, 255, 255)), ('どこ行く？', 170, (20, 50, 90))], 'もしも鉄道', deco=False)
print('ok')

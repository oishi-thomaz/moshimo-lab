"""0823 の札・タトゥーの画像（Pillow）。出力先は環境変数 REAL_TEX"""
from PIL import Image, ImageDraw, ImageFont
import os, math
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
OUT = os.environ.get('REAL_TEX', 'tex') + '/'
os.makedirs(OUT, exist_ok=True)
if not os.path.exists(FB):
    FB = [os.path.join(dp, f) for dp, dn, fn in os.walk('/usr/share/fonts') for f in fn if 'NotoSansCJK' in f and ('Black' in f or 'Bold' in f)][0]
def fuda(path, lines, bg, fg, size=120):
    W, H = 600, 900
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im); f = ImageFont.truetype(FB, size)
    d.rectangle((18, 18, W - 18, H - 18), outline=fg, width=10)
    y = (H - len(lines) * size * 1.2) / 2
    for ln in lines:
        tw = d.textlength(ln, font=f); d.text(((W - tw) / 2, y), ln, font=f, fill=fg); y += size * 1.2
    im.save(path)
fuda(OUT + 'fuda_no.png', ['入れ墨', 'お断り'], (245, 242, 232), (170, 30, 30), 130)
fuda(OUT + 'fuda_ok.png', ['ようこそ'], (250, 240, 215), (40, 90, 60), 115)
# 小さな花のタトゥー（透過）
W = 256; im = Image.new('RGBA', (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
c = (40, 50, 70, 235)
for i in range(5):
    a = i / 5 * math.tau
    x, y = W / 2 + math.cos(a) * 52, W / 2 + math.sin(a) * 52
    d.ellipse((x - 40, y - 40, x + 40, y + 40), outline=c, width=12)
d.ellipse((W / 2 - 22, W / 2 - 22, W / 2 + 22, W / 2 + 22), fill=c)
im.save(OUT + 'tattoo.png')
print('ok')

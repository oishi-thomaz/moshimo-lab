"""0828 の看板（0822 と同じ）（Pillow）。出力先は環境変数 REAL_TEX"""
from PIL import Image, ImageDraw, ImageFont
import os
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
OUT = os.environ.get('REAL_TEX', 'tex') + '/'
os.makedirs(OUT, exist_ok=True)
if not os.path.exists(FB):
    FB = [os.path.join(dp, f) for dp, dn, fn in os.walk('/usr/share/fonts') for f in fn if 'NotoSansCJK' in f and ('Black' in f or 'Bold' in f)][0]
def sign(path, text, bg, fg=(255, 255, 255), w=1600, h=300, size=170):
    im = Image.new('RGB', (w, h), bg); d = ImageDraw.Draw(im); f = ImageFont.truetype(FB, size)
    tw = d.textlength(text, font=f); d.text(((w - tw) / 2, (h - size) / 2 - size * 0.12), text, font=f, fill=fg); im.save(path)
sign(OUT + 'sign_mart.png', 'もしもマート', (122, 90, 176))
sign(OUT + 'sign_open.png', 'OPEN 24h', (250, 250, 250), (122, 90, 176), 800, 240, 120)
print('ok')

"""0832 の塾の看板（架空の名前。Pillow）。出力先は環境変数 REAL_TEX"""
from PIL import Image, ImageDraw, ImageFont
import os
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
OUT = os.environ.get('REAL_TEX', 'tex') + '/'
os.makedirs(OUT, exist_ok=True)
if not os.path.exists(FB):
    FB = [os.path.join(dp, f) for dp, dn, fn in os.walk('/usr/share/fonts') for f in fn if 'NotoSansCJK' in f and ('Black' in f or 'Bold' in f)][0]
W, H = 1600, 350
im = Image.new('RGB', (W, H), (30, 70, 150)); d = ImageDraw.Draw(im)
f = ImageFont.truetype(FB, 200); fs = ImageFont.truetype(FB, 70)
t = 'もしも進学塾'; tw = d.textlength(t, font=f); d.text(((W - tw) / 2, 10), t, font=f, fill=(255, 255, 255))
t = '中学受験コース'; tw = d.textlength(t, font=fs); d.text(((W - tw) / 2, 250), t, font=fs, fill=(255, 220, 120))
im.save(OUT + 'juku_sign.png')
print('ok')

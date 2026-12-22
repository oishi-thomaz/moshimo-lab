"""0859 の画像：黒板に書いた字（架空の授業）。出力先は環境変数 REAL_TEX"""
import os
from PIL import Image, ImageDraw, ImageFont
T = os.environ.get('REAL_TEX', os.getcwd()) + '/'
im = Image.new('RGB', (1450, 625), (52, 128, 96)); d = ImageDraw.Draw(im)
F = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', s, index=0)
d.text((70, 50), '12月の小テスト', font=F(92), fill=(244, 244, 236)); d.line((70, 180, 780, 180), fill=(250, 214, 110), width=8)
d.text((70, 230), '(1) 2x + 6 = 14', font=F(100), fill=(244, 244, 236)); d.text((70, 400), '(2) x² - 9 = 0', font=F(100), fill=(244, 244, 236)); d.text((1010, 420), 'p.71', font=F(110), fill=(255, 170, 180))
im.save(T + 'ita.png')

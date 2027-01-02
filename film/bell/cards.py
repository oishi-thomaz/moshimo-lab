import sys, os
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1] + '/'; os.makedirs(O, exist_ok=True); F = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc', s, index=0)
i = Image.new('RGB', (420, 1300), (196, 160, 112)); d = ImageDraw.Draw(i); [d.text((210, 170 + k * 240), c, font=F(200), fill=(20, 14, 10), anchor='mm') for k, c in enumerate('除夜の鐘')]; i.save(O + 'joya.png')

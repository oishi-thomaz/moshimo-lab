import sys, os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, ImageOps
O = sys.argv[1] + '/'; os.makedirs(O, exist_ok=True); random.seed(8)
H = os.path.dirname(os.path.abspath(__file__)); src = open(H + '/../dam/cards.py').read(); exec(src[src.index('def nz'):src.index('# ダムの壁')])      # 煙と筋の絵はダムと同じ
F = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc', s, index=0)
# 夜のビルの窓（16列×32階＝横32m・縦112m）
for q in range(4):
    i = Image.new('RGB', (1024, 2048), (3, 4, 7)); d = ImageDraw.Draw(i); cw, ch = 64, 64; C = (((255, 214, 150), (255, 190, 110), (235, 240, 255)), ((255, 240, 215), (220, 235, 255)), ((255, 200, 130), (255, 170, 90)), ((210, 228, 255), (255, 236, 205)))[q]
    for y in range(32):
        row = random.random() < .22
        for x in range(16):
            on = random.random() < ((.75 if row else .17) if q != 2 else .24); c = random.choice(C); k = random.uniform(.35, 1) if on else .035; b = (9, 15, 8, 20) if q != 1 else (3, 18, 3, 16); d.rectangle((x * cw + b[0], y * ch + b[1], (x + 1) * cw - b[2], (y + 1) * ch - b[3]), fill=tuple(int(v * k) for v in c))
            if on and random.random() < .4: d.rectangle((x * cw + b[0], y * ch + b[1], x * cw + b[0] + random.randrange(6, 26), (y + 1) * ch - b[3]), fill=tuple(int(v * k * .45) for v in c))
    i.filter(ImageFilter.GaussianBlur(.7)).save(O + f'h_win{q}.png')
# 街の地面（1枚＝480m四方・4x4区画）。道の灯り
i = Image.new('RGB', (2048, 2048), (3, 4, 6)); d = ImageDraw.Draw(i)
for a in range(4):
    p = a * 512 + 256; w = 26 if a % 2 else 15; d.rectangle((0, p - w, 2048, p + w), fill=(46, 27, 12)); d.rectangle((p - w, 0, p + w, 2048), fill=(46, 27, 12))
    for t in range(0, 2048, 34):
        for s in (-w, w): [d.ellipse((X - 4, Y - 4, X + 4, Y + 4), fill=(255, 176, 84)) for X, Y in ((t, p + s), (p + s, t))]
    for _ in range(70): t = random.randrange(2048); s = random.choice((-1, 1)); c = (255, 250, 235) if s > 0 else (255, 40, 25); d.ellipse((t - 4, p + s * w * .45 - 3, t + 4, p + s * w * .45 + 3), fill=c); t = random.randrange(2048); d.ellipse((p + s * w * .45 - 3, t - 4, p + s * w * .45 + 3, t + 4), fill=c)
for _ in range(2600): x, y = random.randrange(2048), random.randrange(2048); c = random.choice(((255, 205, 140), (230, 240, 255), (255, 180, 100), (150, 200, 255))); k = random.uniform(.2, .9); r = random.choice((1, 2, 2, 3)); d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(v * k) for v in c))
i = ImageChops.add(i, i.filter(ImageFilter.GaussianBlur(9)), 1.1); i.save(O + 'h_road.png')
# 玉の貼り紙
i = Image.new('RGB', (900, 900), (226, 208, 168)); d = ImageDraw.Draw(i); d.rectangle((40, 40, 860, 860), outline=(150, 24, 18), width=22); d.text((450, 330), '四尺玉', font=F(230), fill=(150, 24, 18), anchor='mm'); d.text((450, 600), '直径 約114cm', font=F(100), fill=(40, 30, 24), anchor='mm'); d.text((450, 745), '火気厳禁', font=F(110), fill=(150, 24, 18), anchor='mm'); i.save(O + 'h_label.png')

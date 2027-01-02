import sys, os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, ImageOps
O = sys.argv[1] + '/'; os.makedirs(O, exist_ok=True); random.seed(5)
def nz(w, h, oct_=((6, 1.), (13, .6), (28, .38), (60, .22), (130, .12)), sx=1, sy=1):
    """なめらかなまだら（0..255）"""
    a = None; t = 0
    for f, k in oct_:
        i = Image.new('L', (max(2, int(f * sx)), max(2, int(f * sy * h / w)))); i.putdata([random.randrange(256) for _ in range(i.width * i.height)]); i = i.resize((w, h), Image.BICUBIC)
        a = i if a is None else Image.blend(a, i, k / (t + k)); t += k
    return ImageOps.autocontrast(a, 1)
# 水煙のかたまり（ふちがほどける。上が明るく下が青っぽい）
for q in range(5):
    S = 512; a = nz(S, S); r = Image.new('L', (S, S)); p = r.load()
    for y in range(S):
        for x in range(S): d = math.hypot(x - S / 2, y - S / 2) / (S / 2); p[x, y] = int(255 * max(0, 1 - d) ** .9)
    al = ImageChops.multiply(r, a.point(lambda v: max(0, min(255, int((v - 60) * 1.9))))); al = al.point(lambda v: min(255, int(v * 1.55))); b = nz(S, S, ((8, 1.), (20, .7), (50, .5), (120, .4)))
    c = Image.new('RGB', (S, S)); g = c.load(); bb = b.load()
    for y in range(S):
        for x in range(S): v = .70 + .22 * (1 - y / S) + .22 * (bb[x, y] / 255 - .5); g[x, y] = tuple(min(255, int(255 * v * m)) for m in (.955, .985, 1.02))
    for d in (ImageDraw.Draw(al),): d.rectangle((0, 0, S - 1, S - 1), outline=0, width=3)
    c.putalpha(al); c.save(O + f'd_puff{q}.png')
# 水の筋（たてに長い。速く飛ぶ水）
for q in range(3):
    S = 512; a = nz(S, S, ((26, 1.), (60, .9), (130, .7), (250, .4)), 1, .10); p2 = nz(S, S, ((5, 1.), (11, .6)), 1, 1); r = Image.new('L', (S, S)); p = r.load()
    for y in range(S):
        for x in range(S): p[x, y] = int(255 * max(0, 1 - ((x - 256) / 256) ** 2) * max(0, math.sin(math.pi * y / S)) ** .8)
    al = ImageChops.multiply(ImageChops.multiply(r, a.point(lambda v: max(0, min(255, int((v - 88) * 2.6))))), p2.point(lambda v: min(255, 90 + v))); al = al.point(lambda v: min(255, int(v * 1.5))); c = ImageOps.colorize(a, (176, 190, 202), (255, 255, 255)); c.putalpha(al); c.save(O + f'd_puff{5 + q}.png')
# ダムの壁：打ち継ぎの線・継ぎ目・水あか
W, H = 4096, 2048; b = nz(W, H, ((9, 1.), (22, .7), (70, .5), (240, .5), (700, .4))); st = nz(W, H, ((60, 1.), (180, .9), (500, .6)), 1, .05); im = Image.new('RGB', (W, H)); L = ImageChops.multiply(b.point(lambda v: 150 + v * 60 // 255), st.point(lambda v: 205 + v * 50 // 255))
im = ImageOps.colorize(L, (40, 40, 38), (236, 232, 222)); d = ImageDraw.Draw(im, 'RGBA')
for y in range(0, H, 22): d.line((0, y, W, y), fill=(40, 42, 42, 46 if y % 220 else 110), width=2 if y % 220 else 4)
for x in range(0, W, 124): d.line((x, 0, x, H), fill=(35, 38, 40, 95), width=3)
for _ in range(420): x = random.randrange(W); y = random.randrange(0, H // 22) * 22; l = random.randrange(60, 620); w_ = random.randrange(3, 22); k = random.randrange(14, 46); [d.rectangle((x, y + l * i // 8, x + w_, y + l * (i + 1) // 8), fill=(38, 42, 40, k * (8 - i) // 8)) for i in range(8)]
im.filter(ImageFilter.GaussianBlur(.8)).save(O + 'd_face.png')
# 虹
i = Image.new('RGBA', (8, 512)); px = i.load()
def hue(t):
    C = ((.45, 0, .8), (.1, .15, 1), (0, .75, .9), (.1, .95, .2), (1, .95, .05), (1, .45, 0), (1, .05, .05)); t *= 6; j = min(5, int(t)); u = t - j; return [C[j][k] * (1 - u) + C[j + 1][k] * u for k in range(3)]
for y in range(512):
    t = 1 - y / 511; e = min(1, t / .16) * min(1, (1 - t) / .16); e = e * e * (3 - 2 * e); [px.__setitem__((x, y), tuple(int(255 * v) for v in hue(t)) + (int(255 * e),)) for x in range(8)]
i.save(O + 'd_bow.png')
F = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc', s, index=0)
i = Image.new('RGB', (1000, 700), (246, 200, 20)); d = ImageDraw.Draw(i); d.rounded_rectangle((20, 20, 980, 680), 40, outline=(20, 20, 20), width=16); d.text((500, 170), '放流注意', font=F(190), fill=(200, 20, 20), anchor='mm'); d.text((500, 390), 'サイレンが鳴ったら', font=F(96), fill=(20, 20, 20), anchor='mm'); d.text((500, 540), 'すぐに川から離れる', font=F(96), fill=(20, 20, 20), anchor='mm'); i.save(O + 'd_sign.png')

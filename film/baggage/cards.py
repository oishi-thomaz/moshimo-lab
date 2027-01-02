"""荷物レーンの回の画像：タグ・案内板・重さの表示（どれも架空。空港・航空会社の見た目は使わない）"""
import sys, os, random
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1] + '/'; os.makedirs(O, exist_ok=True); D = '/usr/share/fonts/opentype/noto/NotoSansCJK-'
F = lambda s, w='Bold': ImageFont.truetype(D + w + '.ttc', s, index=0)
def save(i, n): i.save(O + n + '.png')
def ctr(d, x, y, t, f, c): d.text((x, y), t, font=f, fill=c, anchor='mm')
def bars(d, x, y, w, h, n=46, seed=1, vert=False):
    r = random.Random(seed); p = 0
    while p < w:
        a = r.choice((3, 3, 5, 8)); b = r.choice((3, 4, 7)); d.rectangle((x + p, y, x + p + a, y + h) if not vert else (x, y + p, x + h, y + p + a), fill=(15, 15, 18)); p += a + b
# 荷物タグ
i = Image.new('RGB', (1500, 560), (236, 236, 230)); d = ImageDraw.Draw(i); d.rectangle((0, 0, 1500, 26), fill=(20, 110, 70)); d.rectangle((0, 534, 1500, 560), fill=(20, 110, 70))
ctr(d, 470, 205, '沖縄', F(250, 'Black'), (12, 12, 15)); ctr(d, 470, 420, 'OKA', F(150, 'Black'), (12, 12, 15)); bars(d, 930, 80, 500, 300, seed=4); ctr(d, 1180, 440, '0 184 092 651', F(52), (20, 20, 22)); save(i, 'tag')
# 受付の案内板
i = Image.new('RGB', (1800, 420), (8, 20, 44)); d = ImageDraw.Draw(i); d.rounded_rectangle((60, 70, 340, 350), 30, fill=(245, 190, 20)); ctr(d, 200, 205, 'C', F(240, 'Black'), (10, 16, 30)); d.text((410, 90), '手荷物のお預け', font=F(150), fill=(250, 250, 250)); d.text((414, 285), 'Baggage Drop', font=F(74, 'Medium'), fill=(190, 205, 225)); save(i, 'sign_in')
i = Image.new('RGB', (1800, 420), (8, 20, 44)); d = ImageDraw.Draw(i); d.rounded_rectangle((60, 70, 340, 350), 30, fill=(245, 190, 20)); ctr(d, 200, 205, '3', F(240, 'Black'), (10, 16, 30)); d.text((410, 90), '手荷物受取所', font=F(165), fill=(250, 250, 250)); d.text((414, 295), 'Baggage Claim   沖縄', font=F(78, 'Medium'), fill=(190, 205, 225)); save(i, 'sign_out')
# 重さ
for n, t, c in (('w1', '64.8', (255, 70, 50)), ('w0', ' 0.0', (80, 255, 140))):
    i = Image.new('RGB', (1000, 560), (6, 7, 9)); d = ImageDraw.Draw(i); ctr(d, 470, 235, t, F(300, 'Black'), c); ctr(d, 890, 320, 'kg', F(110), c); d.line((50, 410, 950, 410), fill=(60, 62, 66), width=4); ctr(d, 500, 482, '1個 32kgまで', F(92), (235, 235, 235)); save(i, n)
i = Image.new('RGB', (1000, 560), (150, 12, 8)); d = ImageDraw.Draw(i); ctr(d, 500, 200, '重量オーバー', F(150, 'Black'), (255, 255, 255)); ctr(d, 500, 400, '＋32.8kg', F(170, 'Black'), (255, 225, 90)); save(i, 'w2')
i = Image.new('RGB', (1400, 300), (245, 190, 20)); d = ImageDraw.Draw(i); ctr(d, 700, 150, 'X線検査装置', F(170, 'Black'), (12, 12, 14)); save(i, 'xsign')
i = Image.new('RGB', (1024, 128), (14, 14, 15)); d = ImageDraw.Draw(i); [d.polygon([(x, 128), (x + 64, 128), (x + 128, 0), (x + 64, 0)], fill=(240, 180, 15)) for x in range(-128, 1100, 128)]; save(i, 'hazard')
i = Image.new('RGB', (800, 300), (20, 60, 130)); d = ImageDraw.Draw(i); ctr(d, 400, 150, '沖縄 行き', F(150, 'Black'), (255, 255, 255)); save(i, 'oki')
i = Image.new('RGB', (900, 300), (190, 20, 18)); d = ImageDraw.Draw(i); ctr(d, 450, 105, '関係者以外', F(110, 'Black'), (255, 255, 255)); ctr(d, 450, 220, '立入禁止', F(110, 'Black'), (255, 255, 255)); save(i, 'noentry')

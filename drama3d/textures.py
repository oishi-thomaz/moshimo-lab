# 小物の絵（伝票・部屋番号）を描く
import random, os
from PIL import Image, ImageDraw, ImageFont

_D = '/usr/share/fonts/opentype/noto/'
FONT = next((_D + n for n in ('NotoSansCJK-Medium.ttc', 'NotoSansCJK-Regular.ttc') if os.path.exists(_D + n)), None)
FONTB = next((_D + n for n in ('NotoSansCJK-Bold.ttc', 'NotoSansCJK-Black.ttc', 'NotoSansCJK-Regular.ttc') if os.path.exists(_D + n)), FONT)
OUT = os.path.join(os.path.dirname(__file__), 'tex')
os.makedirs(OUT, exist_ok=True)

def f(size, bold=False):
    return ImageFont.truetype(FONTB if bold else FONT, size, index=0)

def label(path=None, to='相沢 ミオ', addr='コーポ白樺 203', sender='コーポ白樺 203', item='写真'):
    W, H = 900, 600
    im = Image.new('RGB', (W, H), (246, 243, 236))
    d = ImageDraw.Draw(im)
    ink = (40, 40, 44)
    d.rectangle([0, 0, W, 92], fill=(214, 72, 58))
    d.text((30, 14), '宅配便', font=f(58, True), fill=(255, 255, 255))
    d.text((W - 300, 30), 'お届け予定　朝', font=f(30), fill=(255, 255, 255))
    d.rectangle([18, 110, W - 18, H - 18], outline=ink, width=4)
    d.line([18, 330, W - 18, 330], fill=ink, width=3)
    d.text((36, 122), 'お届け先', font=f(30), fill=ink)
    d.text((60, 168), addr, font=f(44), fill=ink)
    d.text((60, 232), to + '　様', font=f(64, True), fill=ink)
    d.text((36, 342), 'ご依頼主', font=f(30), fill=ink)
    d.text((60, 386), sender, font=f(44), fill=ink)
    d.text((36, 460), '品名', font=f(30), fill=ink)
    d.text((130, 452), item, font=f(44), fill=ink)
    rnd = random.Random(7)
    x = 470
    while x < W - 40:
        w = rnd.choice([3, 3, 5, 8])
        d.rectangle([x, 460, x + w, 560], fill=ink)
        x += w + rnd.choice([3, 4, 6])
    path = path or os.path.join(OUT, 'label.png')
    im.save(path)
    return path

def plate(text='203', path=None):
    W, H = 400, 220
    im = Image.new('RGB', (W, H), (226, 222, 212))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([8, 8, W - 8, H - 8], radius=24, outline=(120, 116, 108), width=6)
    tw = d.textlength(text, font=f(150, True))
    d.text(((W - tw) / 2, 12), text, font=f(150, True), fill=(52, 50, 48))
    path = path or os.path.join(OUT, f'plate_{text}.png')
    im.save(path)
    return path

def windows(path=None, seed=3):
    """遠くのビルの窓（明かりがまばらに点いている）"""
    W, H = 512, 1024
    rnd = random.Random(seed)
    im = Image.new('RGB', (W, H), (12, 14, 22))
    d = ImageDraw.Draw(im)
    for y in range(20, H - 20, 46):
        for x in range(18, W - 18, 40):
            if rnd.random() < 0.28:
                c = rnd.choice([(255, 214, 150), (255, 236, 200), (210, 230, 255)])
                d.rectangle([x, y, x + 24, y + 28], fill=c)
            else:
                d.rectangle([x, y, x + 24, y + 28], fill=(28, 32, 44))
    path = path or os.path.join(OUT, f'win_{seed}.png')
    im.save(path)
    return path

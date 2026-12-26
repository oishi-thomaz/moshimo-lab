"""映像（コマ動画の並び）に中継風の文字を重ねる。finish.py <区切り動画のフォルダ> <出力mp4(音なし)> [--still 秒,秒..]"""
import sys, os, glob, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots as S, race; from data import H, CAP
W_, H_ = 1920, 1080; FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'; FD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; SB = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
ff = {}
def f(s, p=FB): return ff.setdefault((s, p), ImageFont.truetype(p, s, index=0))
WC = {1: ((245, 245, 245), (20, 20, 20)), 2: ((24, 24, 26), (255, 255, 255)), 3: ((214, 24, 28), (255, 255, 255)), 4: ((20, 86, 200), (255, 255, 255)), 5: ((250, 214, 20), (20, 20, 20)), 6: ((14, 146, 60), (255, 255, 255)), 7: ((246, 130, 24), (255, 255, 255)), 8: ((248, 150, 190), (20, 20, 20))}
FIN = [2, 1, 13, 11, 15, 7, 10, 16, 8, 3, 14, 12, 9, 5, 4, 6]; MG = ['', 'クビ', '1/2', '3/4', '1 1/4', '1/2', 'クビ', '1', '1 1/2', '1/4', '3/4', '1', '1 1/2', '1', '1 3/4', '1 1/2']
NAVY = (12, 18, 46, 222); GOLD = (236, 206, 132)
def new(): im = Image.new('RGBA', (W_, H_), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def num(d, x, y, n, s): b, c = WC[H[n - 1]['w']]; d.rounded_rectangle([x, y, x + s, y + s], 5, fill=b + (255,), outline=(0, 0, 0, 90)); d.text((x + s / 2, y + s / 2 - s * .02), str(n), font=f(int(s * (.72 if n < 10 else .60))), fill=c, anchor='mm')
def tag(d): t = 'AI予想シミュレーション'; w = d.textlength(t, font=f(26, FD)); d.rounded_rectangle([W_ - w - 92, 44, W_ - 48, 88], 6, fill=(10, 14, 30, 170)); d.text((W_ - 70, 66), t, font=f(26, FD), fill=(255, 255, 255, 235), anchor='rm')
def head(d):
    d.rectangle([48, 42, 470, 106], fill=NAVY); d.rectangle([48, 42, 56, 106], fill=GOLD); d.text((74, 73), '有馬記念', font=f(42), fill=(255, 255, 255), anchor='lm'); d.rounded_rectangle([262, 54, 322, 94], 4, fill=(20, 90, 200)); d.text((292, 73), 'GⅠ', font=f(27), fill=(255, 255, 255), anchor='mm'); d.text((336, 63), '中山11R', font=f(20, FD), fill=GOLD, anchor='lm'); d.text((336, 87), '芝2500m 稍重', font=f(19, FD), fill=(235, 235, 240), anchor='lm')
def run_bar(d, t):
    x0, y0 = 48, 968; ref = float(S.at(S.Rc['ref'], t)); left = max(0, 2500 - ref); d.rectangle([x0, y0, W_ - 48, y0 + 66], fill=NAVY); d.rectangle([x0, y0, W_ - 48, y0 + 4], fill=GOLD)
    d.text((x0 + 20, y0 + 36), '残り', font=f(24, FD), fill=GOLD, anchor='lm'); d.text((x0 + 178, y0 + 35), f'{int(np.ceil(left / (100 if left > 100 else 10)) * (100 if left > 100 else 10))}', font=f(38), fill=(255, 255, 255), anchor='rm'); d.text((x0 + 184, y0 + 40), 'm', font=f(24, FD), fill=(255, 255, 255), anchor='lm')
    s = S.at(S.S, np.floor(t * 2) / 2 if t > 1 else 0); o = np.argsort(-s); x = x0 + 250; d.text((x - 8, y0 + 36), '先頭', font=f(22, FD), fill=GOLD, anchor='rm') if 0 else None
    if t > 7:
        for i, k in enumerate(o): num(d, x + i * 76, y0 + 13, int(k) + 1, 46)
    else:
        d.text((x, y0 + 36), '第71回 グランプリ   芝2500m（右）   16頭   発走 15:40', font=f(28, FD), fill=(255, 255, 255), anchor='lm')
    c = max(0, min(t, 153.2)); m, q = divmod(c, 60); d.text((W_ - 72, y0 + 35), f'{int(m)}:{q:04.1f}', font=f(38), fill=(255, 255, 255), anchor='rm')
def title(u):
    im, d = new(); g = Image.new('L', (W_, H_), 0); a = int(255 * np.clip(u / .4, 0, 1) * np.clip((4.9 - u) / .4, 0, 1)); d.rectangle([0, 330, W_, 700], fill=(8, 10, 32, 150)); d.rectangle([0, 330, W_, 334], fill=GOLD); d.rectangle([0, 696, W_, 700], fill=GOLD)
    d.text((960, 400), '第71回  グランプリ', font=f(50, SB), fill=GOLD, anchor='mm'); d.text((960, 520), '有馬記念', font=f(150, SB), fill=(255, 255, 255), anchor='mm', stroke_width=2, stroke_fill=(120, 90, 30)); d.text((960, 645), '2026.12.27   中山 芝2500m   AI予想レース', font=f(38, FD), fill=(240, 236, 224), anchor='mm'); im.putalpha(im.getchannel('A').point(lambda v: v * a // 255)); return im
def field(u):
    im, d = new(); p = min(3, int(u / 1.3)); head(d); tag(d)
    for i in range(4):
        h = H[p * 4 + i]; x = 48 + i * 460; d.rectangle([x, 930, x + 444, 1034], fill=NAVY); d.rectangle([x, 930, x + 444, 934], fill=GOLD); num(d, x + 14, 950, h['n'], 66); s = 38
        while d.textlength(h['name'], font=f(s)) > 340: s -= 1
        d.text((x + 94, 965), h['name'], font=f(s), fill=(255, 255, 255), anchor='lm'); d.text((x + 94, 1010), h['jk'], font=f(25, FD), fill=GOLD, anchor='lm')
    return im
def winner(u):
    im, d = new(); head(d); tag(d); x = 48; d.rectangle([x, 900, x + 1050, 1034], fill=NAVY); d.rectangle([x, 900, x + 1050, 905], fill=GOLD); d.text((x + 30, 968), '1着', font=f(64), fill=GOLD, anchor='lm'); num(d, x + 190, 925, 2, 86); d.text((x + 300, 948), 'ダノンデサイル', font=f(62), fill=(255, 255, 255), anchor='lm'); d.text((x + 302, 1008), '戸崎圭太   安田翔伍厩舎', font=f(28, FD), fill=GOLD, anchor='lm'); d.text((x + 1026, 968), '2:33.2', font=f(54), fill=(255, 255, 255), anchor='rm'); return im
def replay(u): im, d = new(); tag(d); head(d); d.rectangle([48, 950, 330, 1030], fill=(170, 14, 24, 235)); d.text((189, 988), 'REPLAY', font=f(50), fill=(255, 255, 255), anchor='mm'); return im
def result(u):
    im, d = new(); tag(d); n = 5; a = np.clip(u / .5, 0, 1); x0 = 60; w = 1000; d.rectangle([x0, 130, x0 + w, 236], fill=(12, 18, 46, 236)); d.rectangle([x0, 130, x0 + 10, 236], fill=GOLD); d.text((x0 + 36, 182), '有馬記念  レース結果（予想）', font=f(46), fill=(255, 255, 255), anchor='lm')
    for i in range(n):
        if u < .4 + i * .28: continue
        y = 246 + i * 112; k = FIN[i]; h = H[k - 1]; d.rectangle([x0, y, x0 + w, y + 104], fill=(12, 18, 46, 214)); d.text((x0 + 62, y + 52), str(i + 1), font=f(60), fill=GOLD if i < 3 else (255, 255, 255), anchor='mm'); num(d, x0 + 118, y + 18, k, 68); d.text((x0 + 212, y + 38), h['name'], font=f(48), fill=(255, 255, 255), anchor='lm'); d.text((x0 + 214, y + 82), h['jk'], font=f(25, FD), fill=GOLD, anchor='lm'); d.text((x0 + w - 28, y + 52), MG[i] if i else '2:33.2', font=f(42, FD), fill=(255, 255, 255), anchor='rm')
    if u > 2.2:
        y = 246 + n * 112; d.rectangle([x0, y, x0 + w, y + 150], fill=(12, 18, 46, 214)); 
        for j, k in enumerate(FIN[5:]):
            d.text((x0 + 58 + j * 84, y + 38), str(j + 6), font=f(26, FD), fill=GOLD, anchor='mm'); num(d, x0 + 30 + j * 84, y + 64, k, 56)
    return im
cache = {}
def overlay(i, fr):
    n = S.SHOTS[i][0]; t = S.rt(i, fr); u = fr / 30
    if n == 'open': return title(u)
    k = {'crowd': ('c',), 'gate': ('g', min(3, int(u / 1.3))), 'after': ('w', t > 156.0), 'rep1': ('r',), 'rep2': ('r',), 'result': ('z', tuple(u >= .4 + j * .28 for j in range(5)), u > 2.2)}.get(n, ('t', n, round(max(t, 0), 1), np.floor(t * 2)))
    if k in cache: return cache[k]
    if len(cache) > 40: cache.clear()
    if n == 'crowd': im, d = new(); head(d); tag(d)
    elif n == 'gate': im = field(u)
    elif n in ('rep1', 'rep2'): im = replay(u)
    elif n == 'result': im = result(u)
    elif n == 'after' and t > 156.0: im = winner(u)
    else: im, d = new(); head(d); tag(d); run_bar(d, t)
    cache[k] = im; return im
arr = {}
def comp(img, im):
    k = id(im)
    if k not in arr or arr[k][0] is not im:
        if len(arr) > 20: arr.clear()
        a = np.asarray(im); al = a[..., 3:4].astype(np.float32) / 255; ys = np.where(al.max((1, 2)) > 0)[0]; y0, y1 = (ys[0], ys[-1] + 1) if len(ys) else (0, 1); arr[k] = (im, y0, y1, a[y0:y1, :, 2::-1].astype(np.float32) * al[y0:y1], 1 - al[y0:y1])
    _, y0, y1, pm, ia = arr[k]; img[y0:y1] = (img[y0:y1].astype(np.float32) * ia + pm).astype(np.uint8); return img
def grade(img):
    img = cv2.resize(img, (W_, H_), interpolation=cv2.INTER_LANCZOS4) if img.shape[1] != W_ else img; b = cv2.GaussianBlur(img, (0, 0), 1.3); return cv2.addWeighted(img, 1.45, b, -.45, 0)
def wipe(img, u):
    """リプレイの出入り：斜めの金帯"""
    c = int((u * 1.5 - .25) * W_ * 1.2); p = np.array([[c - 260, 0], [c + 120, 0], [c - 120, H_], [c - 500, H_]], np.int32); cv2.fillPoly(img, [p], (66, 24, 16)); cv2.fillPoly(img, [p + [380, 0] - np.array([[0, 0], [340, 0], [340, 0], [0, 0]])], (120, 200, 236)); return img
def main():
    D, out = sys.argv[1:3]; vids = sorted(glob.glob(D + '/**/*.mp4', recursive=True), key=lambda p: os.path.basename(p)); pos = {int(os.path.basename(p)[:5]): p for p in vids}
    if '--still' in sys.argv:
        for q in sys.argv[sys.argv.index('--still') + 1].split(','):
            g = int(float(q) * 30); i = int(np.searchsorted(S.START, g, 'right') - 1); c = [a for a in pos if a <= g]; img = None
            if c: a = max(c); v = cv2.VideoCapture(pos[a]); v.set(cv2.CAP_PROP_POS_FRAMES, g - a); ok, img = v.read()
            if img is None: img = np.full((810, 1440, 3), 90, np.uint8)
            cv2.imwrite(f'{out}_{q}.jpg', comp(grade(img), overlay(i, g - S.START[i])))
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W_}x{H_}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], stdin=subprocess.PIPE); g = 0; cuts = [S.START[S.NAME[n]] for n in ('rep1', 'rep2', 'result')]
    for a in sorted(pos):
        assert a == g, (a, g); v = cv2.VideoCapture(pos[a])
        while True:
            ok, img = v.read()
            if not ok: break
            i = int(np.searchsorted(S.START, g, 'right') - 1); img = comp(grade(img), overlay(i, g - S.START[i]))
            for c in (cuts[0], cuts[2]):
                if -7 <= g - c < 7: img = wipe(img, (g - c + 7) / 14)
            p.stdin.write(img.tobytes()); g += 1
            if g % 600 == 0: print(g, flush=True)
    p.stdin.close(); p.wait(); assert g == S.TOTAL, (g, S.TOTAL); print('できた', g)
if __name__ == '__main__': main()

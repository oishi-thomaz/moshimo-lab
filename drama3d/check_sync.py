# 声と映像のズレを出さないための点検（d3-episode の仕上げで必ず通す。1つでも引っかかったら止めて、投稿サーバーには送らない）
#   python3 drama3d/check_sync.py --meta <仕上げのMETA> --render-meta <描いたときのMETA>[,…] --frames <コマのフォルダ> [--mp4 <書き出した動画>]
#   1. 描いたときと仕上げのタイムライン（各行の始まり・終わり、ショットの切れ目、全体の長さ）が同じか（0.005秒まで）
#      → 口パクの時刻と、字幕・声の時刻が同じ台本・同じ声のファイルから出ていることを確かめる
#   2. 3Dのショットの全部のコマがそろっているか（1コマでも抜けると、前のコマが残って口と声がずれて見える）
#   3. 書き出した動画の 映像の長さ・音の長さ・タイムラインの長さ が合っているか（0.1秒まで）
import argparse, json, math, os, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument('--meta', required=True)
ap.add_argument('--render-meta', required=True)
ap.add_argument('--frames', required=True)
ap.add_argument('--mp4', default=None)
a = ap.parse_args()
FPS = 24
bad = []
M = json.load(open(a.meta))

def lines(m):
    return {l['id']: (l['t0'], l['t1']) for l in m['lines'] if 'id' in l and 't0' in l}

for p in a.render_meta.split(','):
    if not p or not os.path.exists(p):
        bad.append(f'描いたときの META がない：{p}'); continue
    R = json.load(open(p))
    if abs(R['duration'] - M['duration']) > 0.005:
        bad.append(f'{p}：全体の長さが違う {R["duration"]:.3f} → {M["duration"]:.3f}')
    lr, lm = lines(R), lines(M)
    if set(lr) != set(lm):
        bad.append(f'{p}：台本の行が違う（増えた {sorted(set(lm) - set(lr))} 減った {sorted(set(lr) - set(lm))}）')
    for k in set(lr) & set(lm):
        if abs(lr[k][0] - lm[k][0]) > 0.005 or abs(lr[k][1] - lm[k][1]) > 0.005:
            bad.append(f'{p}：{k} の時刻が違う {lr[k]} → {lm[k]}')
    sr = [(s[0], round(s[1], 3), round(s[2], 3), s[3]) for s in R['shots3d']]
    sm = [(s[0], round(s[1], 3), round(s[2], 3), s[3]) for s in M['shots3d']]
    if sr != sm:
        bad.append(f'{p}：ショットの切れ目が違う')

total = int(math.ceil(M['duration'] * FPS))
missing = []
for i in range(total):
    t = i / FPS
    s = next((s for s in M['shots3d'] if s[1] <= t < s[2]), M['shots3d'][-1])
    if not s[3]:
        continue
    if s[3] == 'still' and i != math.ceil(s[1] * FPS - 1e-6):
        continue
    if not os.path.exists(os.path.join(a.frames, f'f{i:05d}.jpg')):
        missing.append(i)
if missing:
    rng, st = [], missing[0]
    for x, y in zip(missing, missing[1:] + [None]):
        if y != x + 1:
            rng.append(f'{st}-{x}'); st = y
    bad.append(f'3Dのコマが {len(missing)} 枚足りない：{", ".join(rng[:12])}（range=A-B で描き直す）')

if a.mp4:
    def dur(kind):
        out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', kind, '-show_entries', 'stream=duration', '-of', 'csv=p=0', a.mp4], capture_output=True, text=True).stdout.strip()
        return float(out.splitlines()[0]) if out else -1
    v, au = dur('v:0'), dur('a:0')
    if abs(v - au) > 0.1 or abs(v - M['duration']) > 0.15:
        bad.append(f'動画の長さが合わない：映像 {v:.2f}秒・音 {au:.2f}秒・タイムライン {M["duration"]:.2f}秒')

if bad:
    print('声と映像の点検：だめ')
    for b in bad: print(' - ' + b)
    sys.exit(1)
print(f'声と映像の点検：OK（{len(M["lines"])}行・{total}コマ・{M["duration"]:.2f}秒）')

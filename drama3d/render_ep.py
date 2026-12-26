# クレイ風3Dの1話を、コマ（毎秒24コマ）に描き出す
#   python3 drama3d/render_ep.py --ep mimamori/ep01 --meta out/drama/mimamori_ep01.json --tts tts/mimamori_ep01 --from 0 --to 400 --out out/d3/mimamori_ep01
#   --preview：3Dのショットごとに真ん中の1コマだけ描く（ファイル名は p_<at>.jpg）。--only a5,a6 でショットをしぼる
#   META は drama/tools/render.mjs --meta が書く（shots3d と lines と tempo を使う）。コマの番号 i は 時刻 i/24 秒
import sys, os, json, math, time, argparse, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy
from lib import reset
import stage as ST

ap = argparse.ArgumentParser()
ap.add_argument('--ep', required=True)
ap.add_argument('--meta', required=True)
ap.add_argument('--tts', default=None)
ap.add_argument('--from', dest='f0', type=int, default=0)
ap.add_argument('--to', dest='f1', type=int, default=None)
ap.add_argument('--out', required=True)
ap.add_argument('--w', type=int, default=720)
ap.add_argument('--h', type=int, default=1280)
ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--preview', action='store_true')
ap.add_argument('--only', default='')
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

meta = json.load(open(args.meta))
work, epn = args.ep.split('/')
sys.path.insert(0, os.path.join(HERE, 'episodes', work))
EP = importlib.import_module(epn)
os.makedirs(args.out, exist_ok=True)

shots = [s for s in meta['shots3d']]
missing = [s[0] for s in shots if s[3] and s[0] not in EP.SHOTS]
if missing:
    raise SystemExit(f'3Dのショットの作り方がない：{missing}（drama3d/episodes/{work}/{epn}.py の SHOTS に足す）')

reset()
ST.render_setup_fast(args.w, args.h, args.samples)
EP.build()
stage = ST.Stage(EP.SETS, EP.CAST, EP.SPEAK, meta, args.tts if args.tts and os.path.isdir(args.tts) else None)

def shot_of(t):
    for s in shots:
        if s[1] <= t < s[2]:
            return s
    return shots[-1]

todo = []
only = set(x for x in args.only.split(',') if x)
if args.preview:
    for s in shots:
        if s[3] and (not only or s[0] in only):
            todo.append((s, (s[1] + s[2]) / 2, os.path.join(args.out, f'p_{s[0]}.jpg')))
else:
    total = int(math.ceil(meta['duration'] * ST.FPS))
    f1 = min(args.f1 if args.f1 is not None else total, total)
    for i in range(args.f0, f1):
        t = i / ST.FPS
        s = shot_of(t)
        if not s[3] or (only and s[0] not in only):
            continue
        if s[3] == 'still' and i != math.ceil(s[1] * ST.FPS - 1e-6):
            continue
        todo.append((s, t, os.path.join(args.out, f'f{i:05d}.jpg')))

print(f'{len(todo)} コマ', flush=True)
scn = bpy.context.scene
cur = None
st = time.time()
for n, (s, t, path) in enumerate(todo):
    spec = EP.SHOTS[s[0]]
    if cur != s[0]:
        stage.prepare(spec)
        cur = s[0]
    # 1コマは i/24〜(i+1)/24 秒のあいだ映るので、口パクなどはその真ん中の時刻で決める（声とのずれを ±1/48 秒以内に）
    tc = t + 0.5 / ST.FPS
    stage.update(spec, tc - s[1], s[2] - s[1], tc)
    scn.render.filepath = path
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'[{n + 1}/{len(todo)}] {os.path.basename(path)} {s[0]} {time.time() - t0:.1f}s（通算 {time.time() - st:.0f}s）', flush=True)

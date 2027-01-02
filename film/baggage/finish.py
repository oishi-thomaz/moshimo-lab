"""映像のかけら＋声＋効果音＋BGM＋字幕を1本にする。usage: finish.py <映像フォルダ> <声フォルダ> <出力.mp4>"""
import cairo, glob, math, os, subprocess as sp, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
import timeline as TL, sound
V, A, OUT = sys.argv[1:4]; W = '/tmp/fin'; os.makedirs(W, exist_ok=True); ROOT = H + '/../..'; ST = TL.st; F = TL.FPS
run = lambda *c: sp.run([str(x) for x in c], check=True)
SUB = [('ここから先は、', '*あなたも荷物*。'), ('カーテンの奥は、', '*コンベアの迷路*。'), ('でも荷物は、', '1個 *32kg* まで。'), ('人間は、乗った時点で', '*重さオーバー*。'), ('もし、それでも', '止まらなかったら？'), ('最初の関門は、', '爆発物を探す *X線*。'), ('スーツケースの列に、', '*ガイコツが1体*。'), ('普通なら、', 'ここで大騒ぎ。'), ('そこを抜けると、', '急に *速くなる*。'), ('羽田にある超高速ベルトは、', '*時速36km*。'), ('原付の制限速度より、', '*速い*。'), ('そのとき、誰かのタグが、', '胸に貼りついた。'), ('行き先は、*沖縄*。',), ('知らない誰かの、', '荷物として。'), ('滑り台から落ちて、', 'コンテナへ。'), ('上から、次々と', 'スーツケース。'), ('飛行機のお腹には、', '窓もトイレもない。'), ('結果：着いたのは、', '*沖縄の受け取りレーン*。'), ('ぐるぐる回っても、', '誰も *取りに来ない*。'), ('みんな、', 'そっと目をそらす。'), ('あなたを受け取りに', '来てくれるのは、*誰？*')]
SE, SA = 'Noto Sans CJK JP', 'Noto Sans CJK JP'; GOLD = (1, .84, .16)


def new(): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 1080, 1920); return s, cairo.Context(s)


def line(c, parts, y, size, font=SE, col=(1, 1, 1), shadow=1):
    c.select_font_face(font, 0, 1); c.set_font_size(size); w = sum(c.text_extents(t).x_advance for t, _ in parts)
    if w > 990: size *= 990 / w; c.set_font_size(size); w = 990
    x = 540 - w / 2
    for t, g in parts if shadow else ():                    # 太い黒ふち
        c.move_to(x, y); c.text_path(t); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_width(size * .22); c.set_source_rgba(.02, .02, .03, .95); c.stroke(); x += c.text_extents(t).x_advance
    x = 540 - w / 2
    for t, g in parts: c.move_to(x, y); c.set_source_rgb(*(GOLD if g else col)); c.show_text(t); x += c.text_extents(t).x_advance


def P(s): return [(q, i % 2 == 1) for i, q in enumerate(s.split('*')) if q]


def scrim(c, y0, y1, a=.5):
    g = cairo.LinearGradient(0, y0, 0, y1); [g.add_color_stop_rgba(p, .02, .02, .04, q) for p, q in ((0, 0), (.25, a), (.75, a), (1, 0))]; c.set_source(g); c.rectangle(0, y0, 1080, y1 - y0); c.fill()


ov = []
def title(c, y=1215, k=1.0):                          # 題名：太い白＋黄色。黒いふちで、どの絵の上でも読める
    for i, (t, z) in enumerate((('もしも空港の荷物と一緒に', 78), ('*奥まで*', 190), ('*流されたら？*', 150))):
        c.select_font_face('Noto Sans CJK JP', 0, 1); c.set_font_size(z * k); q = P(t); w = sum(c.text_extents(u).x_advance for u, _ in q); x = 540 - w / 2; yy = y + (0, 185, 350)[i] * k
        for u, g in q:
            for lw, col in ((z * .26 * k, (.03, .03, .04)),): c.move_to(x, yy); c.text_path(u); c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgb(*col); c.stroke()
            c.move_to(x, yy); c.text_path(u); c.set_source_rgb(*(GOLD if g else (1, 1, 1))); c.fill_preserve(); c.set_line_width(z * .025); c.stroke(); x += c.text_extents(u).x_advance


s, c = new(); scrim(c, 1040, 1700, .35); title(c); s.write_to_png(W + '/t.png'); ov.append(('t', 0, ST[1] - .25, 0))
for i, l in enumerate(SUB):
    s, c = new(); y = 1245 if len(l) > 1 else 1290; [line(c, P(t), y + k * 98, 78) for k, t in enumerate(l)]; s.write_to_png(f'{W}/s{i}.png'); ov.append((f's{i}', ST[i + 1] - .05, (ST[i + 2] - .20) if i + 2 < len(ST) else 61.55, .12))
s, c = new(); c.set_source_rgba(.02, .025, .04, .80); c.paint(); line(c, P('荷物の旅のまとめ'), 540, 52); line(c, P('1個の上限 *32kg*'), 680, 84); line(c, P('ベルトの最高 *時速36km*'), 800, 74); line(c, P('迎えに来てくれる人を'), 985, 58, col=(.5, .94, .78)); line(c, P('コメントで呼んでみて'), 1062, 58, col=(.5, .94, .78)); line(c, P('もしもラボ'), 1235, 72, SA)
for i, t in enumerate(('出典：国土交通省 空港技術の資料（超高速ベルトコンベヤ 分速600m・羽田空港）', 'JAL 国内線 お預け手荷物のご案内（1個 32kgまで）', '※映像は架空の空港です。危険なので絶対にまねしないでください')): line(c, P(t), 1380 + i * 46, 27, SA, (.78, .80, .84), 0)
s.write_to_png(W + '/end.png'); ov.append(('end', 61.6, 65.1, .35))
xa = next(q['a'] for q in TL.shots if q['n'] == 'xray') / F; xb = next(q['b'] for q in TL.shots if q['n'] == 'xray') / F
for nm, red in (('x1', 0), ('x2', 1)):                      # 検査画面の枠と、赤い警告
    s, c = new(); c.set_source_rgb(.035, .04, .05); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.rectangle(0, 0, 1080, 1920); c.rectangle(34, 190, 1012, 1690); c.fill(); c.set_source_rgb(.70, .08, .06) if red else c.set_source_rgb(.10, .30, .52); c.rectangle(34, 90, 1012, 100); c.fill(); line(c, P('検査画面　要確認' if red else '検査画面　X線 1'), 158, 52, SA, shadow=0)
    c.set_source_rgba(.1, .2, .3, .22); c.set_line_width(2); [(c.move_to(34, y), c.line_to(1046, y)) for y in range(290, 1880, 200)]; [(c.move_to(x, 190), c.line_to(x, 1880)) for x in range(140, 1046, 200)]; c.stroke()
    if red:
        c.set_source_rgb(.95, .07, .05); c.set_line_width(12); x0, y0, x1, y1 = 250, 440, 830, 1860
        for a_, b_, dx, dy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)): c.move_to(a_ + dx * 110, b_); c.line_to(a_, b_); c.line_to(a_, b_ + dy * 110)
        c.stroke(); c.rectangle(250, 330, 580, 92); c.fill(); c.select_font_face(SA, 0, 1); c.set_font_size(58); u = '荷物ではない'; c.move_to(540 - c.text_extents(u).x_advance / 2, 396); c.set_source_rgb(1, 1, 1); c.show_text(u)
    s.write_to_png(f'{W}/{nm}.png')
ov[:0] = [('x1', xa, xa + 1.75, 0), ('x2', xa + 1.75, xb, 0)]
# 映像
fs = sorted(glob.glob(V + '/**/*.mp4', recursive=True), key=os.path.basename); open(W + '/l.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs))
inp = ['-f', 'concat', '-safe', '0', '-i', W + '/l.txt']; fl = '[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,vignette=PI/9,noise=alls=5:allf=t,setsar=1,format=yuv420p[v0];'
for i, (nme, a, b, fd) in enumerate(ov):
    inp += ['-loop', '1', '-framerate', F, '-t', f'{b - a:.3f}', '-i', f'{W}/{nme}.png']; f_ = f'fade=t=in:st=0:d={fd}:alpha=1,' if fd else ''; fo = '' if nme in ('end', 'x1', 'x2') else f'fade=t=out:st={b - a - .15:.3f}:d=0.15:alpha=1,'
    fl += f'[{i + 1}:v]format=rgba,{f_}{fo}setpts=PTS+{a:.3f}/TB[o{i}];[v{i}][o{i}]overlay=eof_action=pass[v{i + 1}];'
run('ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fl.rstrip(';'), '-map', f'[v{len(ov)}]', '-r', F, '-t', '65', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', W + '/v.mp4')
# 音
c_ = {}; [c_.setdefault(q['n'], q['a'] / F) for q in TL.shots]; m = {q['n']: q['mark'] for q in TL.shots}
L = lambda n: (next(q['b'] - q['a'] for q in TL.shots if q['n'] == n)) / F
cues = [('belt', 0, .34, c_['xray']), ('rub', .05, .9), ('low', .02, .8), ('rub', 1.5, .5), ('belt', c_['maze'], .22, L('maze')), ('low', c_['maze'], .5), ('beep', c_['scale'] + .35, .5), ('alarm', c_['scale'] + m['scale'][0] / F, .42, L('scale') - m['scale'][0] / F + L('alarm')), ('low', c_['alarm'], .7), ('rub', c_['xin'] + .6, .7), ('hum', c_['xray'], .30, L('xray')), ('beep', c_['xray'] + 1.75, .6), ('low', c_['xray'] + 1.75, .9), ('alarm', c_['xray'] + m['xray'][0] / F, .22, L('xray') - m['xray'][0] / F),
        ('rise', c_['accel'] + .2, .8, L('accel')), ('speed', c_['fast'], .62, L('fast') + L('low') + L('tag')), ('low', c_['fast'], .9), ('flut', c_['tag'] + 1.8, .9), ('stamp', c_['tag'] + 58 / F, 1.0), ('belt', c_['tag2'], .25, L('tag2')), ('slide', c_['chute'] + .1, .8, L('chute')), ('thud', c_['pile'] + .05, 1.0), *[('bump', c_['pile'] + .25 + i * .22, .55 + .2 * (i % 3)) for i in range(int((m['pile'][0] / F - .2) / .22))], ('thud', c_['pile'] + m['pile'][0] / F, 1.1), ('cabin', c_['pile'] + m['pile'][0] / F, .55, L('pile') - m['pile'][0] / F), ('chime', c_['out'] + .05, .55), ('belt', c_['out'], .24, 61.5 - c_['out']), ('room', c_['out'], .25, 65 - c_['out']), ('click', c_['last'] + .9, .6), ('click', c_['last'] + 1.5, .6), ('click', c_['last'] + 2.2, .6), ('low', c_['last'] + 2.2, .7)]
sound.mix(cues, 65.0, W + '/fx.wav')
run('python3', ROOT + '/tools/bgm.py', '--mood', 'mystery', '--seed', 701, '--duration', 65, '--hits', f"{c_['alarm']:.2f},{c_['fast']:.2f},{c_['out']:.2f}", '--out', W + '/bgm.wav')
wv = sorted(glob.glob(A + '/**/*_trim.wav', recursive=True)); i2 = [x for w in wv for x in ('-i', w)]; ch = ';'.join(f'[{i}:a]adelay={round(t * 1000)}:all=1[a{i}]' for i, t in enumerate(ST)); k = len(wv)
run('ffmpeg', '-v', 'error', '-y', *i2, '-filter_complex', ch + ';' + ''.join(f'[a{i}]' for i in range(k)) + f'amix=inputs={k}:normalize=0:dropout_transition=0,apad=whole_dur=65,atrim=0:65[o]', '-map', '[o]', '-ar', 48000, '-ac', 1, W + '/n.wav')
run('ffmpeg', '-v', 'error', '-y', '-i', W + '/v.mp4', '-i', W + '/bgm.wav', '-i', W + '/n.wav', '-i', W + '/fx.wav', '-filter_complex', '[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6,asplit=2[v1][v2];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.42,afade=t=out:st=63.2:d=1.8[b];[b][v1]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=350[bd];[3:a]volume=0.75,afade=t=out:st=63.5:d=1.5[sx];[bd][v2][sx]amix=inputs=3:normalize=0[m];[m]loudnorm=I=-15:TP=-1.5:LRA=9[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', 48000, '-t', '65', '-movflags', '+faststart', OUT)

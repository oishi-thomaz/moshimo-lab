"""映像のかけら＋声＋効果音＋BGM＋字幕を1本にする。usage: finish.py <回> <映像フォルダ> <声フォルダ> <出力.mp4>"""
import cairo, glob, json, math, os, subprocess as sp, sys
EP = sys.argv.pop(1); H = os.path.dirname(os.path.abspath(__file__)) + '/../' + EP; sys.path[:0] = [H, H + '/../lib']
import timeline as TL, sound
V, A, OUT = sys.argv[1:4]; W = '/tmp/fin_' + EP; os.makedirs(W, exist_ok=True); ROOT = H + '/../..'; ST = TL.st; F = TL.FPS
run = lambda *c: sp.run([str(x) for x in c], check=True)
C = json.load(open(H + '/conf.json')); SUB = [tuple(q.split('|')) for q in C['sub']]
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
    yy = y
    for i, (t, z) in enumerate(C['title']):
        c.select_font_face('Noto Sans CJK JP', 0, 1); c.set_font_size(z * k); q = P(t); w = sum(c.text_extents(u).x_advance for u, _ in q); z = z * min(1, 1000 / w); c.set_font_size(z * k); w = sum(c.text_extents(u).x_advance for u, _ in q); x = 540 - w / 2; yy += (z * .95 if i else 0) * k
        for u, g in q:
            for lw, col in ((z * .26 * k, (.03, .03, .04)),): c.move_to(x, yy); c.text_path(u); c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgb(*col); c.stroke()
            c.move_to(x, yy); c.text_path(u); c.set_source_rgb(*(GOLD if g else (1, 1, 1))); c.fill_preserve(); c.set_line_width(z * .025); c.stroke(); x += c.text_extents(u).x_advance


s, c = new(); scrim(c, 1040, 1700, .35); title(c); s.write_to_png(W + '/t.png'); ov.append(('t', 0, ST[1] - .25, 0))
for i, l in enumerate(SUB):
    s, c = new(); y = 1245 if len(l) > 1 else 1290; [line(c, P(t), y + k * 98, 78) for k, t in enumerate(l)]; s.write_to_png(f'{W}/s{i}.png'); ov.append((f's{i}', ST[i + 1] - .05, (ST[i + 2] - .20) if i + 2 < len(ST) else 61.55, .12))
s, c = new(); c.set_source_rgba(.02, .025, .04, .80); c.paint(); E_ = C['end']; line(c, P(E_['head']), 540, 52); line(c, P(E_['a']), 680, 84); line(c, P(E_['b']), 800, 74); [line(c, P(t), 985 + i * 77, 58, col=(.5, .94, .78)) for i, t in enumerate(E_['ask'])]; line(c, P('もしもラボ'), 1235, 72, SA)
for i, t in enumerate(E_['src']): line(c, P(t), 1380 + i * 46, 27, SA, (.78, .80, .84), 0)
s.write_to_png(W + '/end.png'); ov.append(('end', 61.6, 65.1, .35))
if os.path.exists(H + '/overlay.py'): exec(open(H + '/overlay.py').read())
# 映像
fs = sorted(glob.glob(V + '/**/*.mp4', recursive=True), key=os.path.basename); open(W + '/l.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs))
inp = ['-f', 'concat', '-safe', '0', '-i', W + '/l.txt']; fl = '[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,vignette=PI/9,noise=alls=5:allf=t,setsar=1,format=yuv420p[v0];'
if C.get('glow'):                                # 光のにじみ（夜の灯り・花火）
    fl = "[0:v]scale=1080:1920:flags=lanczos,format=gbrp,split=3[g0][g1][g2];[g1]scale=540:960,lutrgb=r='clip((val-150)*2.4,0,255)':g='clip((val-150)*2.4,0,255)':b='clip((val-150)*2.4,0,255)',split[h1][h2];[h1]gblur=sigma=3.5,scale=1080:1920,format=gbrp[b1];[h2]gblur=sigma=13,scale=1080:1920,format=gbrp[b2];[g2]nullsink;[g0][b1]blend=all_mode=screen:all_opacity=.40[s1];[s1][b2]blend=all_mode=screen:all_opacity=.34," + fl.split('flags=lanczos,')[1]
for i, (nme, a, b, fd) in enumerate(ov):
    inp += ['-loop', '1', '-framerate', F, '-t', f'{b - a:.3f}', '-i', f'{W}/{nme}.png']; f_ = f'fade=t=in:st=0:d={fd}:alpha=1,' if fd else ''; fo = '' if nme in ('end', 'x1', 'x2') else f'fade=t=out:st={b - a - .15:.3f}:d=0.15:alpha=1,'
    fl += f'[{i + 1}:v]format=rgba,{f_}{fo}setpts=PTS+{a:.3f}/TB[o{i}];[v{i}][o{i}]overlay=eof_action=pass[v{i + 1}];'
run('ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fl.rstrip(';'), '-map', f'[v{len(ov)}]', '-r', F, '-t', '65', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', W + '/v.mp4')
# 音
c_ = {}; [c_.setdefault(q['n'], q['a'] / F) for q in TL.shots]; m = {q['n']: q['mark'] for q in TL.shots}
L = lambda n: (next(q['b'] - q['a'] for q in TL.shots if q['n'] == n)) / F
exec(open(H + '/cues.py').read())
sound.mix(cues, 65.0, W + '/fx.wav')
run('python3', ROOT + '/tools/bgm.py', '--mood', 'mystery', '--seed', C.get('seed', 701), '--duration', 65, '--hits', ','.join(f'{c_[q]:.2f}' for q in C['hits']), '--out', W + '/bgm.wav')
wv = sorted(glob.glob(A + '/**/*_trim.wav', recursive=True)); i2 = [x for w in wv for x in ('-i', w)]; ch = ';'.join(f'[{i}:a]adelay={round(t * 1000)}:all=1[a{i}]' for i, t in enumerate(ST)); k = len(wv)
run('ffmpeg', '-v', 'error', '-y', *i2, '-filter_complex', ch + ';' + ''.join(f'[a{i}]' for i in range(k)) + f'amix=inputs={k}:normalize=0:dropout_transition=0,apad=whole_dur=65,atrim=0:65[o]', '-map', '[o]', '-ar', 48000, '-ac', 1, W + '/n.wav')
run('ffmpeg', '-v', 'error', '-y', '-i', W + '/v.mp4', '-i', W + '/bgm.wav', '-i', W + '/n.wav', '-i', W + '/fx.wav', '-filter_complex', f'[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6,asplit=2[v1][v2];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={C.get('bgm', .42)},afade=t=out:st=63.2:d=1.8[b];[b][v1]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=350[bd];[3:a]volume=0.75,afade=t=out:st=63.5:d=1.5[sx];[bd][v2][sx]amix=inputs=3:normalize=0[m];[m]loudnorm=I=-15:TP=-1.5:LRA=9[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', 48000, '-t', '65', '-movflags', '+faststart', OUT)

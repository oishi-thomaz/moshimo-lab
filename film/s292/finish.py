"""映像のかけら＋声＋効果音＋BGM＋字幕を1本にする。usage: finish.py <映像フォルダ> <声フォルダ> <出力.mp4>"""
import cairo, glob, math, os, subprocess as sp, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../lib']
import timeline as TL, sound
V, A, OUT = sys.argv[1:4]; W = '/tmp/fin'; os.makedirs(W, exist_ok=True); ROOT = H + '/../..'; ST = TL.st; F = TL.FPS
run = lambda *c: sp.run([str(x) for x in c], check=True)
SUB = [('大みそか。こたつの上に、', '*10億円*。'), ('当たった長男が言う。', 'きょうだい3人に、*1億円*ずつ。'), ('宝くじに、*所得税*はかからない。', '法律に、そう書いてある。'), ('*10億円*は、', 'まるごと長男のもの。'), ('ところが、渡した瞬間、', 'ルールが変わる。'), ('もらった人に、', '*贈与税*。'), ('1億円もらうと、', '税金は、*約5,040万円*。'), ('*半分以上*が、消える。',), ('手元に残るのは、', '*約4,960万円*。'), ('3人分で、', '*約1億5,000万円*。'), ('1年 *110万円* までなら、', 'かからない。'), ('でも、1億円を渡しきるのに、', '*91年*。'), ('結果：1億円のプレゼントは、', '*半分以上*が税金になった。'), ('当たったら分けるね、は、', '日本でいちばん高い約束だった。'), ('10億円当たったら、', '家族に言う？')]
SE, SA = 'Noto Serif CJK JP', 'Noto Sans CJK JP'; GOLD = (1, .83, .46)


def new(): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 1080, 1920); return s, cairo.Context(s)


def line(c, parts, y, size, font=SE, col=(1, 1, 1), shadow=1):
    c.select_font_face(font, 0, 1); c.set_font_size(size); w = sum(c.text_extents(t).x_advance for t, _ in parts)
    if w > 990: size *= 990 / w; c.set_font_size(size); w = 990
    for k in ((7, .10), (5, .14), (3, .25)) if shadow else ():            # やわらかい影
        x = 540 - w / 2
        for t, g in parts:
            for a in range(10): c.move_to(x + k[0] * 1.6 * math.cos(a * .63), y + 3 + k[0] * 1.6 * math.sin(a * .63)); c.set_source_rgba(0, 0, 0, k[1] * .8); c.show_text(t)
            x += c.text_extents(t).x_advance
    x = 540 - w / 2
    for t, g in parts: c.move_to(x, y); c.set_source_rgb(*(GOLD if g else col)); c.show_text(t); x += c.text_extents(t).x_advance


def P(s): return [(q, i % 2 == 1) for i, q in enumerate(s.split('*')) if q]


def scrim(c, y0, y1, a=.5):
    g = cairo.LinearGradient(0, y0, 0, y1); [g.add_color_stop_rgba(p, .02, .02, .04, q) for p, q in ((0, 0), (.25, a), (.75, a), (1, 0))]; c.set_source(g); c.rectangle(0, y0, 1080, y1 - y0); c.fill()


ov = []
s, c = new(); scrim(c, 1060, 1640, .55); [line(c, P(t), 1235 + i * 128, 104) for i, t in enumerate(('もしも宝くじの', '*10億円*を 家族で', '山分けしたら？'))]; s.write_to_png(W + '/t.png'); ov.append(('t', 0, ST[1] - .30, 0))
for i, l in enumerate(SUB):
    s, c = new(); scrim(c, 1080, 1440, .42); y = 1245 if len(l) > 1 else 1290; [line(c, P(t), y + k * 98, 70 if '結果' not in l[0] else 68) for k, t in enumerate(l)]; s.write_to_png(f'{W}/s{i}.png'); ov.append((f's{i}', ST[i + 1] - .05, (ST[i + 2] - .20) if i + 2 < len(ST) else 61.55, .12))
s, c = new(); c.set_source_rgba(.02, .025, .04, .84); c.paint(); line(c, P('1億円をもらうと'), 560, 58); line(c, P('税金 *約5,040万円*'), 690, 92); line(c, P('手元に残る 約4,960万円'), 800, 62); line(c, P('10億円当たったら、家族に言う？'), 985, 56, col=(.5, .94, .78)); line(c, P('コメントで教えて'), 1055, 38, SA); line(c, P('もしもラボ'), 1230, 72, SA)
for i, t in enumerate(('出典：当せん金付証票法 第13条／国税庁 タックスアンサー No.4408', '※きょうだいへの贈与・ほかに贈与なしの単純計算（一般税率）', '※お札と人物は架空です')): line(c, P(t), 1370 + i * 44, 27, SA, (.72, .75, .80), 0)
s.write_to_png(W + '/end.png'); ov.append(('end', 61.6, 65.1, .35))
# 映像
fs = sorted(glob.glob(V + '/**/*.mp4', recursive=True), key=os.path.basename); open(W + '/l.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs))
inp = ['-f', 'concat', '-safe', '0', '-i', W + '/l.txt']; fl = '[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,vignette=PI/9,noise=alls=5:allf=t,setsar=1,format=yuv420p[v0];'
for i, (nme, a, b, fd) in enumerate(ov):
    inp += ['-loop', '1', '-framerate', F, '-t', f'{b - a:.3f}', '-i', f'{W}/{nme}.png']; f_ = f'fade=t=in:st=0:d={fd}:alpha=1,' if fd else ''; fo = '' if nme == 'end' else f'fade=t=out:st={b - a - .15:.3f}:d=0.15:alpha=1,'
    fl += f'[{i + 1}:v]format=rgba,{f_}{fo}setpts=PTS+{a:.3f}/TB[o{i}];[v{i}][o{i}]overlay=eof_action=pass[v{i + 1}];'
run('ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fl.rstrip(';'), '-map', f'[v{len(ov)}]', '-r', F, '-t', '65', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', W + '/v.mp4')
# 音
c_ = {}; [c_.setdefault(q['n'], q['a'] / F) for q in TL.shots]; m = {q['n']: q['mark'] for q in TL.shots}
sp0 = c_['split']; sm = sp0 + m['split'][0] / F
cues = [('room', 0, .10, 65.0), ('thud', .02, 1.0), ('low', .02, .8), ('money', 0, 1.0), ('cloth', c_['family'] + .2, .25), ('slide', c_['give'] + .65, .42), ('paper', c_['law'] + 1.6, .30), ('low', c_['wall'], .55), ('slide', c_['slide'] + .15, .42, 1.7), ('buzz', c_['slide'] + 40 / F, 1.0), ('low', c_['slide'] + 40 / F, .8), ('stamp', c_['stamp'] + 13 / F, 1.25), ('slide', sp0 + 34 / F, .35, .6), ('click', sp0 + 50 / F, .5), ('whoosh', sm + .15, .55), ('slide', sm + .15, .45, 1.1), ('click', c_['remain'] + .5, .45), ('slide', c_['three'] + .5, .4, 1.3), ('stamp', c_['three'] + 54 / F, .9), ('click', c_['free'] + .8, .45), ('ticks', c_['years'] + .35, .8), ('low', c_['result'], .8), ('cloth', c_['result'] + 3.6, .30), ('wind', c_['garden'], .55), ('cloth', c_['secret'] + .4, .22), ('cloth', c_['secret'] + 1.3, .22), ('cloth', c_['secret'] + 2.6, .5), ('money', c_['secret'] + 2.7, .16)]
sound.mix(cues, 65.0, W + '/fx.wav')
run('python3', ROOT + '/tools/bgm.py', '--mood', 'mystery', '--seed', 292, '--duration', 65, '--hits', f"{c_['wall']:.2f},{c_['stamp'] + .54:.2f},{c_['result']:.2f}", '--out', W + '/bgm.wav')
wv = sorted(glob.glob(A + '/**/*_trim.wav', recursive=True)); i2 = [x for w in wv for x in ('-i', w)]; ch = ';'.join(f'[{i}:a]adelay={round(t * 1000)}:all=1[a{i}]' for i, t in enumerate(ST)); k = len(wv)
run('ffmpeg', '-v', 'error', '-y', *i2, '-filter_complex', ch + ';' + ''.join(f'[a{i}]' for i in range(k)) + f'amix=inputs={k}:normalize=0:dropout_transition=0,apad=whole_dur=65,atrim=0:65[o]', '-map', '[o]', '-ar', 48000, '-ac', 1, W + '/n.wav')
run('ffmpeg', '-v', 'error', '-y', '-i', W + '/v.mp4', '-i', W + '/bgm.wav', '-i', W + '/n.wav', '-i', W + '/fx.wav', '-filter_complex', '[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6,asplit=2[v1][v2];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.42,afade=t=out:st=63.2:d=1.8[b];[b][v1]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=350[bd];[3:a]volume=0.75,afade=t=out:st=63.5:d=1.5[sx];[bd][v2][sx]amix=inputs=3:normalize=0[m];[m]loudnorm=I=-15:TP=-1.5:LRA=9[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', 48000, '-t', '65', '-movflags', '+faststart', OUT)

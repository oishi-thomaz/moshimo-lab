"""画面の中に置く紙もの（宝くじ・法律の本・申告書・席札・暦）。どれも架空の絵柄。法律の文は当せん金付証票法 第13条（条文）"""
import cairo, sys, math, os
O = sys.argv[1] + '/'; SE, SA = 'Noto Serif CJK JP', 'Noto Sans CJK JP'


def page(w, h, bg): s = cairo.ImageSurface(cairo.FORMAT_RGB24, w, h); c = cairo.Context(s); c.set_source_rgb(*bg); c.paint(); return s, c


def t(c, s, x, y, z, f=SE, b=True, col=(.1, .09, .08), al='c', a=1):
    c.select_font_face(f, 0, 1 if b else 0); c.set_font_size(z); e = c.text_extents(s); c.set_source_rgba(*col, a); c.move_to(x - {'c': e.width / 2 + e.x_bearing, 'l': 0, 'r': e.width}[al], y); c.show_text(s)


# 宝くじ
s, c = page(2000, 1000, (.96, .93, .86)); g = cairo.LinearGradient(0, 0, 2000, 1000); [g.add_color_stop_rgb(*q) for q in ((0, .80, .16, .14), (.5, .93, .55, .16), (1, .80, .14, .20))]; c.set_source(g); c.rectangle(50, 50, 1900, 900); c.fill()
for k in range(36): c.set_source_rgba(1, .9, .6, .13); c.move_to(1000, 520); a = k * math.pi / 18; c.line_to(1000 + 1500 * math.cos(a), 520 + 1500 * math.sin(a)); c.line_to(1000 + 1500 * math.cos(a + .08), 520 + 1500 * math.sin(a + .08)); c.fill()
t(c, 'もしも年末ドリームくじ', 1000, 230, 128, col=(1, .97, .88)); t(c, '1等', 330, 520, 130, col=(1, .95, .7)); t(c, '10億円', 1010, 600, 330, SA, col=(1, .97, .85))
c.set_source_rgb(.98, .96, .90); c.rectangle(150, 700, 1700, 190); c.fill(); t(c, '29組   184092', 1000, 838, 130, SA, col=(.12, .1, .1)); s.write_to_png(O + 'kuji.png')
# 法律の本（見開き）
for n in 'LR':
    s, c = page(1500, 2100, (.94, .92, .86)); c.set_source_rgb(.15, .14, .13)
    if n == 'R':
        t(c, '当せん金付証票法', 750, 250, 66); y = 420
        t(c, '第十三条', 150, y, 62, al='l')
        for l in ('当せん金付証票の当せん金品', 'については、所得税を課さない。'): y += 112; t(c, l, 190, y, 74, al='l')
        c.set_source_rgba(1, .86, .15, .45); c.rectangle(640, y - 72, 690, 96); c.fill(); y += 150
    else: y = 260
    import random; random.seed(4)
    while y < 1950:                                  # ほかの行は読めない細かい線にする
        x = 150
        while x < 1340: w = random.randint(26, 40); c.set_source_rgba(.2, .19, .18, .72); [(c.rectangle(x + 3, y + k * 10 - 30, w - 7, 3.2), c.fill()) for k in range(4)]; c.rectangle(x + w / 2 - 2, y - 32, 3.4, 36); c.fill(); x += w + 5
        y += 78
    s.write_to_png(O + f'law{n}.png')
# 贈与税の申告書（架空の様式）
s, c = page(1500, 2100, (.965, .955, .93)); t(c, '贈与税の申告書', 750, 260, 122); t(c, 'もしも税務署', 750, 350, 46, b=False); c.set_source_rgb(.25, .3, .28); c.set_line_width(4)
for k in range(7): c.rectangle(130, 460 + k * 150, 1240, 150); c.stroke()
c.move_to(620, 460); c.line_to(620, 1510); c.stroke()
for k, (a, b) in enumerate((('もらった人', '弟'), ('あげた人', '長男'), ('もらった額', '100,000,000円'), ('基礎控除', '1,100,000円'), ('税率', '55%'), ('控除額', '4,000,000円'), ('納める税金', '50,395,000円'))): t(c, a, 160, 555 + k * 150, 52, al='l'); t(c, b, 1330, 560 + k * 150, 66 if k < 6 else 76, SA, al='r', col=(.1, .12, .3))
s.write_to_png(O + 'form.png')
# 印影
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 800, 800); c = cairo.Context(s); c.set_source_rgba(.78, .08, .06, .93); c.set_line_width(34); c.arc(400, 400, 350, 0, 7); c.stroke(); t(c, '贈与税', 400, 480, 220, col=(.78, .08, .06), a=.93); s.write_to_png(O + 'inei.png')


def tag(n, a, b, col, w=1500, h=760, z=230):
    s, c = page(w, h, (.95, .94, .90)); c.set_source_rgb(*col); c.rectangle(0, 0, w, 34); c.fill(); c.rectangle(0, h - 34, w, 34); c.fill(); t(c, a, w / 2, 245, 150, SE, col=col); t(c, b, w / 2, 560, z, SA, col=(.09, .08, .08)); s.write_to_png(O + n + '.png')


tag('tag_tax', '税金', '約5,040万円', (.72, .10, .08)); tag('tag_left', '手元に残る', '約4,960万円', (.12, .32, .22)); tag('tag_1oku', 'きょうだいへ', '1億円', (.16, .2, .42), z=300); tag('tag_110', '贈与税なし', '年110万円まで', (.12, .32, .22), z=205); tag('tag_15', '3人分の税金', '約1億5,000万円', (.72, .10, .08), z=195)
for k in range(92): tag('y%02d' % k, '渡しはじめて', f'{k}年目' if k else '1年目', (.16, .2, .42), z=300)

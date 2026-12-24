"""架空のお札（もしも銀行券）の札束。実物の通貨と見間違えない絵柄（肖像なし・フラスコの印・もしも銀行券）にしてある"""
import cairo, math, os, sys
W, H = 2400, 1140


def note(path):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    g = cairo.LinearGradient(0, 0, W, 0)
    for t, col in ((0, (.86, .83, .73)), (.3, (.90, .86, .74)), (.55, (.88, .80, .66)), (.8, (.84, .82, .72)), (1, (.87, .84, .75))): g.add_color_stop_rgb(t, *col)
    c.set_source(g); c.paint()
    # 細かい地紋
    c.set_line_width(1.3)
    for k in range(150):
        c.set_source_rgba(.42 + .1 * math.sin(k * .2), .33, .20, .34); y0 = k * 8 - 20
        for x in range(0, W + 1, 12):
            y = y0 + 22 * math.sin(x * .011 + k * .13) * math.cos(x * .0037 - k * .05); (c.line_to if x else c.move_to)(x, y)
        c.stroke()

    def ros(cx, cy, r, n, a, col, w=1.6, rep=16):
        c.set_line_width(w)
        for j in range(rep):
            c.set_source_rgba(*col, .62); ph = j * math.pi * 2 / rep / n
            for i in range(721):
                th = i * math.pi / 360; q = r * (1 - .035 * (j % 4)) * (1 + a * math.sin(n * (th + ph))) ; (c.line_to if i else c.move_to)(cx + q * math.cos(th), cy + q * math.sin(th) * .96)
            c.stroke()
    ros(1690, 570, 330, 14, .16, (.36, .24, .12)); ros(1690, 570, 235, 22, .12, (.50, .30, .14)); ros(560, 640, 250, 10, .22, (.30, .34, .20)); ros(1170, 600, 200, 9, .3, (.55, .36, .2))
    # すかしの白い丸とフラスコの印
    c.set_source_rgba(.93, .90, .82, .95); c.arc(1170, 600, 178, 0, 7); c.fill()
    c.set_source_rgba(.45, .32, .18, .75); c.set_line_width(9); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(1140, 480); c.line_to(1140, 570); c.line_to(1068, 700); c.line_to(1272, 700); c.line_to(1200, 570); c.line_to(1200, 480); c.stroke(); c.move_to(1122, 480); c.line_to(1218, 480); c.stroke(); c.move_to(1096, 650); c.line_to(1244, 650); c.stroke()
    c.set_source_rgba(.90, .86, .76, .9); c.arc(1690, 570, 170, 0, 7); c.fill()
    dark = (.20, .13, .07)

    def text(t, x, y, z, font='Noto Serif CJK JP', al=.95, bold=True, center=True, col=dark):
        c.select_font_face(font, 0, 1 if bold else 0); c.set_font_size(z); e = c.text_extents(t); c.set_source_rgba(*col, al); c.move_to(x - (e.width / 2 + e.x_bearing if center else 0), y); c.show_text(t)
    text('壱万', 1690, 615, 130)
    text('もしも銀行券', 640, 250, 118); text('壱万円分', 560, 700, 150); text('MOSHIMO LAB  PROP NOTE', 640, 330, 40, 'Noto Sans CJK JP')
    text('10000', 330, 1035, 150, col=(.35, .22, .10)); text('10000', 2110, 180, 130, col=(.35, .22, .10)); text('ML292025X', 1900, 1040, 62, 'Noto Sans CJK JP', center=False, bold=False)
    c.set_source_rgba(.62, .12, .10, .85); c.set_line_width(7); c.rectangle(1300, 860, 120, 120); c.stroke(); text('研', 1360, 955, 90, col=(.62, .12, .10))
    c.set_source_rgba(.33, .23, .12, .9); c.set_line_width(5); c.rectangle(46, 46, W - 92, H - 92); c.stroke(); c.set_line_width(2); c.rectangle(60, 60, W - 120, H - 120); c.stroke()
    s.write_to_png(path)


def band(path):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 512, 1024); c = cairo.Context(s); c.set_source_rgb(.90, .89, .85); c.paint()
    c.set_source_rgba(.72, .14, .12, .85); c.set_line_width(9); c.arc(256, 512, 88, 0, 7); c.stroke(); c.select_font_face('Noto Serif CJK JP', 0, 1); c.set_font_size(64)
    for t, y in (('もし', 500), ('も', 572)):
        e = c.text_extents(t); c.move_to(256 - e.width / 2 - e.x_bearing, y); c.show_text(t)
    s.write_to_png(path)


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True); note(sys.argv[1] + '/note.png'); band(sys.argv[1] + '/band.png')

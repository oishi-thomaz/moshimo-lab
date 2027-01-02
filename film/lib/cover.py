"""カバー 1080x1920。usage: cover.py <絵.jpg> <出力.jpg> <回>。題名は動画そのまま。文字はインスタの一覧（3:4）で切れない y=260〜1660 の中"""
import cairo, sys, subprocess
from PIL import Image, ImageEnhance
import json; src, out, ep = sys.argv[1:4]; C = json.load(open(__file__.rsplit('/', 2)[0] + '/' + ep + '/conf.json'))['cover']; im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.18)).enhance(1.08); im.save('/tmp/cv.png')
s = cairo.ImageSurface.create_from_png('/tmp/cv.png'); t = cairo.ImageSurface(cairo.FORMAT_ARGB32, 1080, 1920); c = cairo.Context(t); c.set_source_surface(s); c.paint()
g = cairo.LinearGradient(0, 0, 0, 1000); g.add_color_stop_rgba(0, .02, .03, .06, .80); g.add_color_stop_rgba(.72, .02, .03, .06, .42); g.add_color_stop_rgba(1, .02, .03, .06, 0); c.set_source(g); c.rectangle(0, 0, 1080, 1000); c.fill(); c.select_font_face('Noto Sans CJK JP Black', 0, 0)
for u, z, y, ye in C:
    col = (1, .84, .10) if ye else (1, 1, 1)
    c.set_font_size(z); w = c.text_extents(u).x_advance
    if w > 960: c.set_font_size(z * 960 / w); w = 960
    x = 540 - w / 2
    for lw, k in ((z * .24, (.02, .02, .03)),): c.move_to(x, y); c.text_path(u); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_width(lw); c.set_source_rgb(*k); c.stroke()
    c.move_to(x, y); c.text_path(u); c.set_source_rgb(*col); c.fill()
t.write_to_png('/tmp/cv2.png'); i = Image.open('/tmp/cv2.png').convert('RGB'); i.save(out, quality=94, comment=b'moshimo-cover')

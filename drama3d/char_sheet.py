# 人物の見本：ミオの3面（正面・斜め・横）と顔の寄り
# python3 char_sheet.py <sheet|portrait> <pct> <samples>
import sys, os, time, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from lib import *
from character import Mio, srgb

shot = sys.argv[1] if len(sys.argv) > 1 else 'sheet'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 50
samples = int(sys.argv[3]) if len(sys.argv) > 3 else 48
OUT = os.environ.get('D3_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
os.makedirs(OUT, exist_ok=True)

reset()
bg = clay('studio', srgb(118, 124, 134), rough=0.9, bump=0.05)
cyc = plane('floor', 20, 20, (0, 0, 0), bg)
back = plane('back', 20, 8, (0, 2.5, 4), bg, rot=(math.radians(90), 0, 0))
w = bpy.data.worlds.new('w'); w.color = (0.015, 0.016, 0.02); bpy.context.scene.world = w

scn = bpy.context.scene
if shot == 'sheet':
    for i, (x, rz) in enumerate([(-1.0, 0), (0.0, -35), (1.0, -90)]):
        m = Mio()
        m.root.location = (x, 0, 0)
        m.root.rotation_euler = (0, 0, math.radians(rz))
        m.set_eyes(0.95, look=(0, 0))
        m.look(pitch_deg=2)
    area_light('key', (-2.0, -3.0, 3.2), 2.5, 600, srgb(255, 240, 222), target=(0, 0, 1.0))
    area_light('fill', (2.6, -2.4, 1.6), 3.0, 160, srgb(200, 215, 255), target=(0, 0, 1.0))
    area_light('rim', (0, 2.0, 3.0), 3.0, 380, srgb(255, 248, 240), target=(0, 0, 1.2))
    cam = camera('cam', (0, -5.6, 1.0), (0, 0, 0.82), lens=50, fstop=8.0)
    render_setup(w=1920, h=1080, samples=samples, pct=pct)
else:
    m = Mio()
    m.set_eyes(0.9, look=(0.15, -0.15))
    m.look(pitch_deg=5, yaw_deg=-10, roll_deg=3)
    area_light('key', (-0.9, -1.3, 1.9), 0.9, 90, srgb(255, 236, 214), target=(0, 0, 1.36))
    area_light('fill', (1.2, -1.1, 1.3), 1.2, 26, srgb(200, 215, 255), target=(0, 0, 1.3))
    area_light('rim', (0.5, 1.0, 2.0), 0.6, 110, srgb(255, 230, 200), target=(0, 0, 1.4))
    cam = camera('cam', (0.2, -1.1, 1.38), (0, 0, 1.33), lens=85, fstop=2.4, focus=(0, -0.17, 1.36))
    render_setup(samples=samples, pct=pct)
scn.camera = cam
scn.view_settings.exposure = -0.3
scn.render.filepath = os.path.join(OUT, f'mio_{shot}.png')
t = time.time()
bpy.ops.render.render(write_still=True)
print('RENDERED', shot, round(time.time() - t, 1), 's')

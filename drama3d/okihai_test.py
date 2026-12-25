# 置き配 試作：夜明け前の共用廊下、203のドアの前の段ボールとミオ
# python3 okihai_test.py <shot> <pct> <samples> [frame_start frame_end]
import sys, os, time, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from lib import *
from character import Mio
import set_corridor as SC

shot = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else 'wide')
args = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else sys.argv[2:]
pct = int(args[0]) if len(args) > 0 else 50
samples = int(args[1]) if len(args) > 1 else 48
fr = (int(args[2]), int(args[3])) if len(args) > 3 else None
OUT = os.environ.get('D3_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
os.makedirs(OUT, exist_ok=True)

reset()
S = SC.build()
mio = Mio()
mio.root.location = (0.02, 0.58, 0.0)
mio.root.rotation_euler = (0, 0, math.radians(8))
mio.look(pitch_deg=24, yaw_deg=6, roll_deg=-4)
mio.set_eyes(0.8, look=(0.0, -0.9))
mio.set_mouth(0.0)

scn = bpy.context.scene
render_setup(samples=samples, pct=pct)
scn.render.fps = 24
scn.view_settings.exposure = -0.4

FACE = Vector((0.0, 0.62, 1.40))
cams = {
    # 廊下の端から：奥へ続く廊下、開いた203、ドアの前の箱とミオ
    'wide': camera('cam_wide', (-1.75, -0.36, 1.0), (0.2, 0.42, 0.74), lens=26, fstop=4.0, focus=(0.0, 0.5, 0.9)),
    # 箱の寄り：伝票（ご依頼主 コーポ白樺203）
    'box': camera('cam_box', (0.0, -0.38, 0.80), (0.05, 0.24, 0.10), lens=45, fstop=2.4, focus=(-0.03, 0.21, 0.13)),
    # 箱の目線からミオを見上げる
    'face': camera('cam_face', (0.16, -0.62, 1.15), FACE + Vector((0, 0, -0.03)), lens=85, fstop=2.2, focus=FACE + Vector((0, -0.17, 0))),
}
for k, c in cams.items():
    c.name = 'cam_' + k
scn.camera = cams[shot.split('_')[0]]

if shot == 'wide_push':
    # 5秒：ゆっくり寄る。2.2秒でまばたき、蛍光灯が一度だけちらつく
    c = scn.camera
    scn.frame_start, scn.frame_end = 1, 120
    c.location = (-1.85, -0.30, 1.02); c.keyframe_insert('location', frame=1)
    c.location = (-1.25, -0.22, 0.98); c.keyframe_insert('location', frame=120)
    c.data.lens = 24; c.data.keyframe_insert('lens', frame=1)
    c.data.lens = 28; c.data.keyframe_insert('lens', frame=120)
    for fc in c.animation_data.action.fcurves if c.animation_data and c.animation_data.action else []:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
    for f, o in [(1, 0.8), (52, 0.8), (54, 0.0), (56, 0.0), (59, 0.8), (120, 0.8)]:
        mio.set_eyes(o, look=(0.0, -0.9)); mio.key(f)
    tube, l = S['lights'][0]
    for f, e in [(1, 18), (80, 18), (81, 3), (83, 18), (84, 7), (86, 18), (120, 18)]:
        l.data.energy = e; l.data.keyframe_insert('energy', frame=f)
        tube.active_material.node_tree.nodes['Emission'].inputs['Strength'].default_value = e * 1.08
        tube.active_material.node_tree.nodes['Emission'].inputs['Strength'].keyframe_insert('default_value', frame=f)

if fr:
    scn.frame_start, scn.frame_end = fr
    scn.render.filepath = os.path.join(OUT, f'{shot}_')
    t = time.time()
    bpy.ops.render.render(animation=True)
    print('RENDERED', shot, fr, round(time.time() - t, 1), 's')
else:
    scn.render.filepath = os.path.join(OUT, f'{shot}.png')
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('RENDERED', shot, round(time.time() - t, 1), 's')

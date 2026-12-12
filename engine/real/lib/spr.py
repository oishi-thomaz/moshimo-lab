"""人物スプライト（透過PNG）を撮る土台。sprites.py の頭で from spr import * して使う。
   引数：sprites.py -- <samples> <scale> [撮る名前だけ...]。出力先は環境変数 REAL_SPR。"""
import sys, math, os
import bpy
from mathutils import Vector
import blocky
from blocky import Person, R

_argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['48', '1.0']
SAMPLES = int(_argv[0]); SCALE = float(_argv[1]); ONLY = set(_argv[2:])
OUT = os.environ.get('REAL_SPR', os.getcwd() + '/spr') + '/'
TEX = os.environ.get('REAL_TEX', os.getcwd()) + '/'
os.makedirs(OUT, exist_ok=True)
PI = math.pi
def go(*n):
    return not ONLY or any(x in ONLY for x in n)


def stage(warm=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    blocky.clear_cache()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    sc.view_settings.exposure = -0.5
    sc.render.film_transparent = True
    w = bpy.data.worlds.new('W'); w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.75, 0.78, 0.82, 1) if not warm else (0.6, 0.5, 0.42, 1); bg.inputs[1].default_value = 0.6
    sc.world = w

    def area(loc, size, energy, col, rot):
        l = bpy.data.lights.new('A', 'AREA'); l.size = size; l.energy = energy; l.color = col
        o = bpy.data.objects.new('A', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    # 天井の照明（上からやわらかく）＋前から少し＋後ろの縁取り
    area((0, -0.5, 3.4), 3.0, 420 if not warm else 260, (1, 0.97, 0.92) if not warm else (1, 0.85, 0.65), (0, 0, 0))
    area((2.2, -3.0, 2.0), 2.0, 160, (1, 0.97, 0.92), (R(60), 0, R(36)))
    area((-1.2, 2.6, 2.2), 1.2, 220, (0.9, 0.95, 1.0), (R(-55), 0, R(-160)))
    me = bpy.data.meshes.new('floor'); me.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)])
    f = bpy.data.objects.new('floor', me); sc.collection.objects.link(f); f.is_shadow_catcher = True
    c = bpy.data.cameras.new('C'); c.lens = 50
    o = bpy.data.objects.new('C', c); sc.collection.objects.link(o); o.location = (1.0, -4.4, 1.2)
    o.rotation_euler = (Vector((0, 0, 1.0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    try:
        sc.render.image_settings.media_type = 'IMAGE'
    except Exception:
        pass
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.cycles.samples = SAMPLES
    sc.render.use_persistent_data = True  # 同じ舞台でポーズだけ変えて何枚も撮るので、毎回の準備を省く
    sc.render.resolution_x = 1080; sc.render.resolution_y = 1620; sc.render.resolution_percentage = int(100 * SCALE)
    return sc


def shoot(name):
    sc = bpy.context.scene; sc.render.filepath = OUT + name + '.png'
    bpy.ops.render.render(write_still=True); print('SHOT', name, flush=True)


def walk(phase, amp=1.0):
    s = math.sin(phase) * 0.55 * amp
    return ((-s * 0.8, 0, 0), (s * 0.8, 0, 0)), ((s, 0, 0), (-s, 0, 0))


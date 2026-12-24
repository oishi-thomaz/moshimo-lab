"""札束1000束（10億円）をこたつの上に落とす物理計算。結果（位置と向き）を npz に残す"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lib'))
from base import *
import numpy as np
TT = .385; random.seed(11); reset(); s = bpy.context.scene; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; w.substeps_per_frame = 20; w.solver_iterations = 20; w.point_cache.frame_end = 200
s.render.fps = 24
col = bpy.data.collections.new('rb'); s.collection.children.link(col); w.collection = col


def rb(o, kind, shape='BOX', fr=.7, res=.05, mass=.1, mar=.0004):
    if o.name not in col.objects: col.objects.link(o)
    r = o.rigid_body; r.type = kind; r.collision_shape = shape; r.friction = fr; r.restitution = res; r.mass = mass; r.use_margin = True; r.collision_margin = mar; r.linear_damping = .04; r.angular_damping = .35; return o


rb(box('top', (0, 0, TT - .15), (1.05, .75, .30), None, 0), 'PASSIVE'); rb(box('fl', (0, 0, -.05), (6, 6, .1), None, 0), 'PASSIVE')
rb(box('fu', (0, 0, .09), (1.42, 1.12, .18), None, 0), 'PASSIVE', fr=1)
me = box('b', (0, 0, 0), (.160, .076, .0106), None, 0); bs = []
for k in range(1000):
    o = bpy.data.objects.new('B%d' % k, me.data); link(o); lay = k // 18; q = random.gauss; sh = 1 - .45 * lay / 56   # 上ほど細い山のまま、どさっと落とす
    i, j = (k % 18) % 6, (k % 18) // 6 * 1.0
    o.location = ((i - 2.5) * .150 * sh + q(0, .012), (j - 1) * .185 * sh + q(0, .012), TT + .30 + lay * .0165 + random.random() * .003); o.rotation_euler = (q(0, .06), q(0, .06), math.pi / 2 + q(0, .35)); rb(o, 'ACTIVE', mass=.1, fr=1.0, res=0); bs.append(o)
bpy.data.objects.remove(me)
ms = []
for k, (x, y) in enumerate([(-.40, -.27), (-.33, -.21), (-.45, -.19), (-.39, -.24), (.42, -.26), (.36, -.20), (.44, .2), (-.42, .2)]):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.030); o = bpy.context.object; o.location = (x, y, TT + .032 + (.05 if k == 3 else 0)); rb(o, 'ACTIVE', 'SPHERE', fr=.5, res=.35, mass=.09); ms.append(o)
P = []
for f in range(1, 161):
    s.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); P.append([[*(m := o.evaluated_get(dg).matrix_world).to_translation(), *m.to_quaternion()] for o in bs + ms])
P = np.array(P, np.float32); np.savez_compressed(sys.argv[1], p=P)
z = P[:, :1000, 2]; print('頂上', [round(float(z[i].max()), 2) for i in range(0, 160, 10)], '床に落ちた', int((z[-1] < .3).sum()), '動き', float(np.abs(P[-1, :, :3] - P[-10, :, :3]).max()))

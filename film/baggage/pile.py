"""コンテナの中にスーツケースが落ちて積み重なる物理計算 → pile.npz"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lib'))
from base import *
import numpy as np
random.seed(5); reset(); s = bpy.context.scene; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; w.substeps_per_frame = 20; w.solver_iterations = 30; w.point_cache.frame_end = 170; s.render.fps = 24; col = bpy.data.collections.new('rb'); s.collection.children.link(col); w.collection = col
def rb(o, k, sh='BOX', m=12, fr=.6, res=.12):
    col.objects.link(o); r = o.rigid_body; r.type = k; r.collision_shape = sh; r.mass = m; r.friction = fr; r.restitution = res; r.use_margin = True; r.collision_margin = .002; r.angular_damping = .3; return o
rb(box('f', (0, 0, -.5), (4, 4, 1), None, 0), 'PASSIVE')
for c, d in (((-1.27, 0, 2), (1, 4, 4)), ((1.27, 0, 2), (1, 4, 4)), ((0, 1.255, 2), (4, 1, 4)), ((0, -1.29, 2), (4, 1, 4))): rb(box('w', c, d, None, 0), 'PASSIVE')
for c, d in (((0, -.30, .11), (1.75, .40, .22)), ((-.35, -.30, .15), (.62, .50, .28))): rb(box('y', c, d, None, 0), 'PASSIVE', fr=.9)
B = []
for i in range(14):
    o = box('b', ((-.42, .40, -.05, .45, -.45, .05, .38)[i % 7] + random.gauss(0, .03), (.38, .30, .36, -.15, -.05, -.25, -.35)[i % 7] + random.gauss(0, .03), 1.5 + i * .62), (.42, .25, .59), None, 0); o.rotation_euler = (random.uniform(-.9, .9), random.uniform(-.9, .9), random.uniform(0, 6)); rb(o, 'ACTIVE'); B.append(o)
P = []
for f in range(1, 165):
    s.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); P.append([[*(m := o.evaluated_get(dg).matrix_world).to_translation(), *m.to_quaternion()] for o in B])
P = np.array(P, np.float32); np.savez_compressed(os.path.dirname(os.path.abspath(__file__)) + '/pile.npz', p=P); print('高さ', P[-1, :, 2].max(), 'はみ出し', np.abs(P[-1, :, :2]).max(), '動き', np.abs(P[-1] - P[-8]).max())

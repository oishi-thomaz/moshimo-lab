"""こたつ布団を布のシミュレーションで垂らす（1回だけ。結果を npz に残す）"""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from base import *
import numpy as np
from room import TT
reset(); s = bpy.context.scene; N = 92; M = 82; w, h = 2.05, 1.80
v = [((i / N - .5) * w, (j / M - .5) * h, TT - .042 + .0015 * math.sin(i * .9) * math.cos(j * .7)) for j in range(M + 1) for i in range(N + 1)]
f = [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(M) for i in range(N)]
uv = [((q % (N + 1)) / N * w, (q // (N + 1)) / M * h) for p in f for q in p]
o = mesh('c', v, f, None, uv); c = o.modifiers.new('c', 'CLOTH'); q = c.settings; q.quality = 8; q.mass = .55; q.tension_stiffness = 40; q.compression_stiffness = 40; q.shear_stiffness = 18; q.bending_stiffness = 45; q.air_damping = 2; vg = o.vertex_groups.new(name="pin"); vg.add([i for i, p in enumerate(v) if abs(p[0]) < .485 and abs(p[1]) < .335], 1, "REPLACE"); q.vertex_group_mass = "pin"
c.collision_settings.distance_min = .006; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .012; c.point_cache.frame_end = 90
t = box("t", (0, 0, (TT - .055) / 2), (1.0, .70, TT - .055), None, .03, 3); t.modifiers.new('k', 'COLLISION'); t.collision.thickness_outer = .006; t.collision.cloth_friction = 30
g = quad('g', (0, 0, 0), 6, 6, None); g.modifiers.new('k', 'COLLISION'); g.collision.thickness_outer = .012; g.collision.cloth_friction = 25
for k in range(1, 91): s.frame_set(k)
e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); p = np.array([tuple(e.matrix_world @ x.co) for x in e.data.vertices], np.float32); print(p.min(0), p.max(0))
np.savez_compressed(sys.argv[1], v=p, f=np.array(f, np.int32), uv=np.array(uv, np.float32))

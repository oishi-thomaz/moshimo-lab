"""背景でよく使う小物（看板・ガラス・商品棚・枠）。from kit import * のあとに from props import * で使う"""
import math, random
import bpy
from kit import *

R = math.radians

def emit_img(name, path, strength=1.0, rep=(6, 2.2)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeTexImage')
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
    t.image = bpy.data.images.load(path); e.inputs['Strength'].default_value = strength
    nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0])
    return m


def window_glass(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy')
    gl.inputs['Roughness'].default_value = 0.05; lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.3
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lw.outputs['Fresnel'], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
    return m


def products_shelf(x, y, w, h=1.9, d=0.45, rot=0, seed=1):
    """商品棚：白い棚板に色とりどりの箱・ボトル"""
    random.seed(seed)
    frame = mat('shelfw', (0.92, 0.92, 0.9), 0.4)
    g = []
    ca, sa = math.cos(rot), math.sin(rot)
    def P(lx, ly, lz):
        return (x + lx * ca - ly * sa, y + lx * sa + ly * ca, lz)
    g.append(cube(P(0, 0.02, h / 2), (w, 0.04, h), frame, rot=(0, 0, rot)))
    for k in range(5):
        z = 0.12 + k * (h - 0.2) / 4.6
        cube(P(0, -d / 2, z), (w, d, 0.025), frame, rot=(0, 0, rot))
        xx = -w / 2 + 0.05
        while xx < w / 2 - 0.08:
            kind = random.random()
            col = random.choice([(0.8, 0.15, 0.15), (0.95, 0.7, 0.1), (0.15, 0.45, 0.8), (0.2, 0.6, 0.3), (0.9, 0.45, 0.1), (0.55, 0.3, 0.7), (0.95, 0.95, 0.92), (0.1, 0.15, 0.35)])
            m = mat('p%d' % int(random.random() * 1e6), col, 0.35, coat=0.3)
            if kind < 0.5:
                bw, bh, bd = random.uniform(0.07, 0.14), random.uniform(0.12, 0.26), random.uniform(0.06, 0.12)
                cube(P(xx + bw / 2, -d / 2 - 0.02, z + 0.012 + bh / 2), (bw, bd, bh), m, bev=0.004, rot=(0, 0, rot))
                # 箱の正面のラベル
                cube(P(xx + bw / 2, -d / 2 - 0.02 - bd / 2 - 0.001, z + 0.012 + bh * 0.55), (bw * 0.8, 0.002, bh * 0.3), mat('lab', (0.97, 0.97, 0.95), 0.5), rot=(0, 0, rot))
                xx += bw + 0.01
            else:
                r = random.uniform(0.03, 0.045); bh = random.uniform(0.18, 0.28)
                cyl(P(xx + r, -d / 2 - 0.04, z + 0.012 + bh / 2), r, bh, m, 24)
                cyl(P(xx + r, -d / 2 - 0.04, z + 0.012 + bh + 0.015), r * 0.45, 0.03, mat('cap', (0.95, 0.95, 0.95), 0.3), 16)
                xx += 2 * r + 0.012
    return g



def frame(cx, cz, w, h, y=3.19, t=0.06):
    m = mat('fr', (0.25, 0.25, 0.27), 0.3, 1.0)
    cube((cx, y, cz + h / 2), (w, 0.05, t), m); cube((cx, y, cz - h / 2), (w, 0.05, t), m)
    cube((cx - w / 2, y, cz), (t, 0.05, h), m); cube((cx + w / 2, y, cz), (t, 0.05, h), m)


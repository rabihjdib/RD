"""Add an unlabelled bottle and two glasses of red wine beside the client's platter photo.

Renders them in Blender (pip install bpy opencv-python-headless) from straight above, like the photo, so perspective and
shadows agree; the platter pixels themselves stay the photo's own.
  python scripts/render_platter_wine.py public/cheesewine/platter.jpg public/cheesewine/platter-wine.jpg [scale] [samples]
Output is the 1080x680 picture band of the post, times `scale`.
"""
import math
import os
import sys
import tempfile

import bpy
import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
K = float(sys.argv[3]) if len(sys.argv) > 3 else 2
SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 128
BW, BH = 1080, 680
W, H = int(BW * K), int(BH * K)
PX = 1.6  # band px per mm: the board is about 40 cm long
tmp = tempfile.mkdtemp()

# The band: platter laid sideways, moved left to leave room for the wine.
p = Image.open(src).convert('RGB').transpose(Image.ROTATE_270)
s = 0.31 * K
p = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS)
cx, cy = int(400 * K), H // 2
band = p.crop((p.width // 2 - cx, p.height // 2 - cy, p.width // 2 - cx + W, p.height // 2 - cy + H))
band.save(tmp + '/band.png')

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
U = 0.01  # Blender units per mm


def mat(name, **inputs):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for k, v in inputs.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m, b


def see_through_shadow(m, tint):
    """Let light pass the glass instead of casting a black shadow."""
    nt = m.node_tree
    o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    surf = o.inputs['Surface'].links[0].from_socket
    mix, lp, tr = (nt.nodes.new(t) for t in ('ShaderNodeMixShader', 'ShaderNodeLightPath', 'ShaderNodeBsdfTransparent'))
    tr.inputs[0].default_value = (*tint, 1)
    nt.links.new(lp.outputs['Is Shadow Ray'], mix.inputs[0])
    nt.links.new(surf, mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], o.inputs['Surface'])


def lathe(name, prof, m, seg=128):
    """Spin an (r, z) profile in mm around the z axis."""
    v, f = [], []
    for r, z in prof:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            v.append((r * U * math.cos(a), r * U * math.sin(a), z * U))
    for j in range(len(prof) - 1):
        for i in range(seg):
            n = (i + 1) % seg
            f.append((j * seg + i, j * seg + n, (j + 1) * seg + n, (j + 1) * seg + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for q in me.polygons:
        q.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(m)
    sc.collection.objects.link(ob)
    return ob


def smooth(pts, n=8):
    """Catmull-Rom through the profile points."""
    q = [pts[0], *pts, pts[-1]]
    o = []
    for i in range(1, len(q) - 2):
        a, b, c, d = (np.array(t, float) for t in q[i - 1:i + 3])
        for t in np.linspace(0, 1, n, endpoint=False):
            o.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return [(max(r, 0), z) for r, z in o + [pts[-1]]]


# table: the photo itself
m, b = mat('table', Roughness=1.0)
b.inputs['Specular IOR Level'].default_value = 0
tex = m.node_tree.nodes.new('ShaderNodeTexImage')
tex.image = bpy.data.images.load(tmp + '/band.png')
m.node_tree.links.new(tex.outputs[0], b.inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=1)
pl = bpy.context.object
pl.scale = (BW / PX * U, BH / PX * U, 1)
pl.data.materials.append(m)

glass, _ = mat('glass', Base_Color=(1, 1, 1, 1), Roughness=0.0, IOR=1.45, Transmission_Weight=1.0)
see_through_shadow(glass, (0.93, 0.93, 0.93))
wine, _ = mat('wine', Base_Color=(0.05, 0.0012, 0.004, 1), Roughness=0.03, IOR=1.34, Transmission_Weight=0.15)
see_through_shadow(wine, (0.72, 0.45, 0.42))
bottle, _ = mat('bottle', Base_Color=(0.0035, 0.006, 0.003, 1), Roughness=0.16, IOR=1.5, Coat_Weight=0.5, Coat_Roughness=0.05)
foil, _ = mat('foil', Base_Color=(0.05, 0.005, 0.009, 1), Roughness=0.3, Metallic=0.6)

things = []
outer = smooth([(4, 88), (16, 92), (34, 108), (43, 132), (43, 152), (37, 185), (32.5, 212)])
inner = [(max(r - 1.3, 0), z + (1.5 if i < 10 else 0)) for i, (r, z) in enumerate(outer)]
foot = [(0, 0), (36, 0), (37, 1.2), (34, 2.4), (14, 4.5), (5, 9), (3.6, 20), (3.4, 60), (3.8, 80)]
level = 134
for x, y in ((168, 92), (172, -100)):
    g = lathe('glass', foot + outer + inner[::-1] + [(0, inner[0][1])], glass)
    fillp = [(0, inner[0][1] + 0.4)] + [(r - 0.25, z) for r, z in inner if z < level]
    fillp += [(fillp[-1][0] + 0.2, level), (0, level)]
    w = lathe('wine', fillp, wine)
    for o in (g, w):
        o.location = (x * U, y * U, 0)
        things.append(o)
body = [(0, 20), (20, 8), (27, 1)] + smooth([(29, 0), (33.5, 1), (36.6, 4.5), (37.5, 11)]) + [ (37.5, 100), (37.5, 186)] + smooth([(37.5, 188), (35, 204), (25, 222), (16.5, 236), (14.5, 250)]) + [(14.3, 262), (14.0, 297), (0, 297)]
cap = [(14.7, 247), (14.9, 247.5), (14.7, 284), (14.8, 286)] + smooth([(15.6, 287), (16.3, 290), (16.3, 295), (15.4, 298.5), (13.5, 299.5)]) + [(0, 299.5)]
for name, prof, mm in (('bottle', body, bottle), ('foil', cap, foil)):
    o = lathe(name, prof, mm)
    o.rotation_euler = (-math.pi / 2, 0, math.radians(2.5))  # lying down, neck towards the top
    o.location = (282 * U, -152 * U, 37.5 * U)
    things.append(o)


def area(loc, size, power, color):
    l = bpy.data.lights.new('a', 'AREA')
    l.shape, l.size, l.size_y, l.energy, l.color = 'ELLIPSE', size[0] * U, size[1] * U, power, color
    o = bpy.data.objects.new('a', l)
    o.location = [c * U for c in loc]
    sc.collection.objects.link(o)
    import mathutils
    o.rotation_euler = (mathutils.Vector((100 * U, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()


area((430, 480, 1000), (620, 620), 1650, (1, 0.83, 0.64))  # warm key, top right like the photo
area((-700, 500, 900), (700, 900), 300, (1, 0.95, 0.9))
area((470, 30, 420), (50, 560), 34, (1, 0.88, 0.74))  # long soft highlight down the bottle
area((120, -560, 300), (420, 120), 40, (1, 0.8, 0.6))  # low candle side, rims the glasses
wd = bpy.data.worlds.new('w')
sc.world = wd
wd.use_nodes = True
bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (0.9, 0.85, 0.8, 1)
bg.inputs[1].default_value = 0.13

cam = bpy.data.cameras.new('c')
co = bpy.data.objects.new('c', cam)
sc.collection.objects.link(co)
sc.camera = co
D = 1200
co.location = (0, 0, D * U)
cam.sensor_width = 36
cam.lens = 36 * D / (BW / PX)
cam.clip_end = 1000
r = sc.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
sc.cycles.samples, sc.cycles.use_denoising = SAMPLES, True
sc.cycles.caustics_refractive = sc.cycles.caustics_reflective = False
sc.cycles.transparent_max_bounces = 16
sc.view_settings.view_transform = 'Standard'
r.image_settings.file_format = 'OPEN_EXR'
r.image_settings.color_depth = '32'


def shoot(name):
    r.filepath = f'{tmp}/{name}.exr'
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(r.filepath)
    im.colorspace_settings.name = 'Non-Color'
    a = np.empty(W * H * 4, np.float32)
    im.pixels.foreach_get(a)
    return a.reshape(H, W, 4)[::-1, :, :3]


full = shoot('full')
for o in things:
    o.hide_render = True
sc.cycles.samples = max(24, SAMPLES // 4)
empty = shoot('empty')
lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
enc = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.clip(v, 1e-6, None) ** (1 / 2.4) - 0.055)
photo = lin(np.asarray(band).astype(np.float32) / 255)


def blur(a, sg):
    return cv2.GaussianBlur(np.ascontiguousarray(a, dtype=np.float32), (0, 0), sg)


# Undo the render's own lighting of the photo, so only the shadows and the new objects change it.
gain = blur(photo.astype(np.float32), 40 * K) / np.maximum(blur(empty, 40 * K), 1e-4)
gain = gain.mean(2, keepdims=True)
ratio = full / np.maximum(empty, 1e-4)
change = np.abs(np.log(np.clip(ratio, 1e-3, 1e3))).max(2, keepdims=True)
change = blur(np.repeat(change, 3, 2).astype(np.float32), 1.2 * K)[..., :1]
obj = np.clip((change - 0.25) / 0.25, 0, 1)  # new objects: the render; elsewhere: the photo with soft shadows on it
shadow = np.clip(blur(ratio.mean(2, keepdims=True).repeat(3, 2).astype(np.float32), 2 * K), 0, 1)
res = photo * shadow * (1 - obj) + full * gain * obj
Image.fromarray((enc(res).clip(0, 1) * 255 + 0.5).astype(np.uint8)).save(out, quality=93)

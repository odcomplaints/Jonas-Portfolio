"""Der Name als 3D-Buchstaben. Aufruf: python name.py wall|floor <Schrift.ttf> <Zielordner>
wall: an der Wand montiert. floor: große Blöcke, gestapelt auf dem Boden.
Die Schrift ist Gabarito in Stärke 850 als TTF, Überlappungen mit fontTools removeOverlaps entfernt (sonst entstehen Risse)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from kit import _fin
import bmesh
from PIL import Image, ImageDraw, ImageFont, ImageFilter
KIND, FONT, T = sys.argv[-3], sys.argv[-2], sys.argv[-1] + '/'
WALL = 1.32
reset()
BLK, RED = '#1c1b1e', '#e5322d'
ttf = bpy.data.fonts.load(FONT); pil = ImageFont.truetype(FONT, 1000); random.seed(4)
CAP = -pil.getbbox('H', anchor='ls')[1] / 1000

def letter(ch, size, depth, col, side=None, bev=.012):
    c = bpy.data.curves.new('t', 'FONT'); c.body = ch; c.font = ttf; c.size = 1; c.resolution_u = 5
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o)
    ref = c.body; c.body = 'H'; bpy.context.view_layer.update(); k = CAP / o.dimensions.y; c.body = ref
    c.size = size * k; c.extrude = depth / 2
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
    o = bpy.context.object; o.rotation_euler = (math.pi / 2, 0, 0); bpy.ops.object.transform_apply(rotation=True)
    # Punkte verschweißen und ebene Flächen zusammenfassen, sonst bleiben haarfeine Risse in den Fronten
    bm = bmesh.new(); bm.from_mesh(o.data); r0 = sum(e.is_boundary for e in bm.edges)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(.6), verts=bm.verts, edges=bm.edges)
    bm.normal_update(); rim = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 1.2 and any(abs(f.normal.y) > .9 for f in e.link_faces)]
    bmesh.ops.bevel(bm, geom=rim, offset=bev, segments=2, profile=.5, affect='EDGES', clamp_overlap=True)
    print('Risse', ch, r0, '->', sum(e.is_boundary for e in bm.edges)); bm.to_mesh(o.data); bm.free()
    o = _fin(o, 'l', mat(col, .5))
    if side:   # Seitenflächen in eigener Farbe, damit die Tiefe klar zu sehen ist
        o.data.materials.append(mat(side, .5))
        for f in o.data.polygons: f.material_index = int(abs(f.normal.y) < .3)
    return o

L = []
def line(text, size, x0, y, z, depth, cols, jitter=None, side=None):
    for i, ch in enumerate(text):
        x = x0 + (pil.getlength(text[:i + 1]) - pil.getlength(ch)) / 1000 * size; group(f'l{len(L)}')
        o = letter(ch, size, depth, cols(i), side); w = pil.getlength(ch) / 1000 * size
        if jitter:   # um die eigene Mitte drehen und leicht versetzen
            a, dy = jitter(i); m = Matrix.Translation((x + w / 2, y + dy, z)) @ Matrix.Rotation(math.radians(a), 4, 'Z') @ Matrix.Translation((-w / 2, 0, 0)); o.matrix_world = m
        else: o.location = (x, y, z)
        L.append(o)
from mathutils import Matrix
if KIND == 'wall':
    S1 = .86; X, B1, B2 = -4.55, 1.45, .66
    y = WALL - .05 - .075; line('Jonas', S1, X, y, B1, .15, lambda i: BLK, side=RED); line('Geiger', S1, X, y, B2, .15, lambda i: BLK, side=RED)
    QX, QZ, QW, QH = -3.4, 1.3, 3.6, 2.7
    # Rotes Licht hinter den Buchstaben
    P = 300; im = Image.new('L', (int(QW * P), int(QH * P)), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, S1 * P)
    for t, b in (('Jonas', B1), ('Geiger', B2)): d.text(((X - QX + QW / 2) * P, (QH / 2 - (b - QZ)) * P), t, font=f, fill=255, anchor='ls')
    import numpy as np
    n = lambda r: np.asarray(im.filter(ImageFilter.GaussianBlur(r * P)), np.float32) / 255
    a = np.clip(n(.05) * .75 + n(.14) * .75, 0, 1); h, w = a.shape; yy, xx = np.mgrid[0:h, 0:w]; a *= np.clip(np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / (w * .05), 0, 1)
    g = np.zeros((h, w, 4), np.uint8); g[..., 0], g[..., 1], g[..., 2] = 240, 45, 35; g[..., 3] = a * 255
    Image.fromarray(g, 'RGBA').resize((w // 2, h // 2)).save(T + 'glow.webp', quality=85)
    sh = quad('shade', QW, QH, (QX, WALL, QZ), mat('#ffffff')); other = quad('fl', 9, 6, (-2, -1.68, 0), mat('#ffffff'), (-math.pi/2, 0, 0))
else:
    S2 = .8; X = -4.6; y = -.2; c2 = CAP * S2
    line('GEIGER', S2, X, y, .012, .3, lambda i: '#f4f1ee', side=BLK, jitter=lambda i: ([-5, 3, -2, 6, -4, 9][i], [0, .03, -.02, .03, 0, -.05][i]))
    line('JONAS', S2, X + .12, y, c2 + .036, .26, lambda i: RED if i == 1 else '#f4f1ee', side=BLK, jitter=lambda i: ([4, -8, 3, -4, 7][i], [.01, -.02, .02, -.01, .02][i]))
    sh = quad('shade', 4, 3.2, (-3.3, .1, 0), mat('#ffffff'), (-math.pi/2, 0, 0)); other = quad('wa', 9, 4, (-2, WALL, 2), mat('#ffffff'))
group.now = -1
light(.82, 165, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0)
tag(L); o = join(L, 'letters')
bake(o, 1024, T + 'letters.png', 40)
bake(sh, 512, T + 'shade1.png', 110, False); o.hide_render = True; bake(sh, 512, T + 'shade0.png', 110, False); o.hide_render = False
for q in bpy.data.objects:
    if q.type == 'MESH': q.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); sh.select_set(True)
bpy.ops.export_scene.gltf(filepath=T + 'name.glb', use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)

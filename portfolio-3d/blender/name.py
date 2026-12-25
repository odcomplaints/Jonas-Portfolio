"""Der Name als 3D-Buchstaben. Aufruf: python name.py wall|floor <Schrift.ttf> <Zielordner>
wall: an der Wand montiert. floor: große Blöcke, gestapelt auf dem Boden.
Die Schrift ist Gabarito in Stärke 850 als TTF, Überlappungen mit fontTools removeOverlaps entfernt (sonst entstehen Risse)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from kit import _fin
import bmesh
from mathutils import Matrix, Vector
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
def lathe(name, prof, m, seg=64, closed=False):
    """Drehkörper um die Hochachse, prof: Liste aus (Radius, Höhe)."""
    me = bpy.data.meshes.new(name); n = len(prof); vs = [(r * math.cos(a), r * math.sin(a), z) for r, z in prof for a in [k / seg * 2 * math.pi for k in range(seg)]]
    fs = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) % n * seg + (k + 1) % seg, (i + 1) % n * seg + k) for i in range(n if closed else n - 1) for k in range(seg)]
    me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return _fin(o, name, m)
def paper(r, loc, col, seed):
    """Zusammengeknülltes Papier"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=loc); o = bpy.context.object; q = random.Random(seed); c = [Vector((q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(-1, 1))).normalized() for _ in range(26)]
    for v in o.data.vertices: d = sorted((v.co.normalized() - k).length for k in c); v.co *= .8 + min(.3, (d[1] - d[0]) * .55)
    return _fin(o, 'p', mat(col, .9), False)
if KIND == 'wall':
    # Vorname, das O ist ein Basketballkorb. Maße von Korb und Mülleimer stehen auch in src/three/name.js.
    S1 = .86; X, B1, RO = -4.55, 1.45, .275
    y = WALL - .05 - .075; adv = lambda t: pil.getlength(t) / 1000 * S1; line('J', S1, X, y, B1, .15, lambda i: BLK, side=RED)
    CX, CZ, FY = X + adv('J') + RO + .015, B1 + RO - .03, y - .075; group('l1'); WHT = '#f4f1ee'
    rim = lathe('rim', [(RO, -.075), (RO, .075), (RO - .075, .075), (RO - .075, -.075)], mat(BLK, .5), 72, True); rim.data.materials.append(mat(RED, .5))
    for f in rim.data.polygons: f.material_index = int(abs(f.normal.z) < .5); f.use_smooth = abs(f.normal.z) < .5
    rim.rotation_euler = (math.pi / 2, 0, 0); rim.location = (CX, y, CZ); b = rim.modifiers.new('b', 'BEVEL'); b.width = .01; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = .7
    H = [rim, cyl('panel', RO - .07, .04, (CX, y, CZ), mat(WHT, .5), (math.pi / 2, 0, 0), v=64)]
    for w, h, dx, dz in ((.17, .014, 0, .14), (.17, .014, 0, .02), (.014, .134, -.078, .08), (.014, .134, .078, .08)): H.append(box('t', (w, .008, h), (CX + dx, y - .022, CZ + dz), mat(RED), .002))
    RR, RZ, RY = .135, CZ - .035, FY - .02 - .135   # Ring: Radius, Höhe, Abstand
    H += [tube('ring', [(CX + RR * math.cos(a), RY + RR * math.sin(a), RZ) for a in [k / 12 * 2 * math.pi for k in range(12)]], .0155, mat(RED, .45), True), box('arm', (.075, .1, .02), (CX, FY + .01, RZ - .006), mat(RED, .45), .006), box('plate', (.1, .015, .07), (CX, y - .03, RZ - .01), mat(RED, .45), .005)]
    for i in range(9):
        for d in (1, -1):
            H.append(tube('net', [(CX + r * math.cos(a), RY + r * math.sin(a), RZ - z) for k in range(6) for q in [k / 5] for r in [RR - .055 * q ** .7 + .008 * q * q] for a in [(i / 9 + d * q * .24) * 2 * math.pi] for z in [q * .23]], .0058, mat('#ffffff', .9), res=1, u=2))
    L += H; line('nas', S1, CX + RO + .02, y, B1, .15, lambda i: BLK, side=RED)
    # Mülleimer genau unter dem Ring
    group('bin'); K = [lathe('can', [(0, .012), (.15, .012), (.158, .03), (.205, .5), (.197, .5), (.15, .04), (0, .035)], mat(BLK, .55)), lathe('band', [(.2065, .425), (.2125, .43), (.2175, .492), (.216, .503), (.206, .508), (.196, .503), (.196, .47)], mat(RED, .5)), lathe('foot', [(.158, .0), (.166, .004), (.167, .03), (.16, .034)], mat(RED, .5))]
    for o in K: o.location = (CX, RY, 0)
    for i in range(3):   # Rillen
        z = .12 + i * .1; r = .158 + (z - .03) / .47 * .047; o = lathe('rib', [(r - .002, z - .012), (r + .005, z - .006), (r + .005, z + .006), (r - .002, z + .012)], mat('#333036', .55)); o.location = (CX, RY, 0); K.append(o)
    for i, (dx, dy, z, r, c) in enumerate([(-.07, .05, .37, .085, WHT), (.08, .03, .36, .08, '#d8cfc6'), (.0, -.08, .35, .085, WHT), (.02, .02, .44, .075, RED), (-.05, -.03, .28, .1, WHT), (.33, -.1, .055, .062, WHT)]): K.append(paper(r, (CX + dx, RY + dy, z), c, i))
    print('KORB', [round(v, 4) for v in (CX, RZ, -RY)])
    QX, QZ, QW, QH = -3.4, 1.55, 3.6, 2.2
    # Rotes Licht hinter den Buchstaben
    P = 300; im = Image.new('L', (int(QW * P), int(QH * P)), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, S1 * P); at = lambda x, z: ((x - QX + QW / 2) * P, (QH / 2 - (z - QZ)) * P)
    d.text(at(X, B1), 'J', font=f, fill=255, anchor='ls'); d.text(at(CX + RO + .02, B1), 'nas', font=f, fill=255, anchor='ls'); d.ellipse([*at(CX - RO, CZ + RO), *at(CX + RO, CZ - RO)], fill=255)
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
tag(L); can = None
if KIND == 'wall':
    for o in K: o['g'] = 0
    tag(K); can = join(K, 'bin'); bake(can, 512, T + 'bin.png', 60)
o = join(L, 'letters')
bake(o, 1024, T + 'letters.png', 40)
if can: can.hide_render = True   # der Mülleimer wandert beim Skalieren, sein Schatten entsteht auf der Seite
bake(sh, 512, T + 'shade1.png', 110, False); o.hide_render = True
bake(sh, 512, T + 'shade0.png', 110, False); o.hide_render = False
for q in bpy.data.objects:
    if q.type == 'MESH': q.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); sh.select_set(True)
if can: can.select_set(True)
bpy.ops.export_scene.gltf(filepath=T + 'name.glb', use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)

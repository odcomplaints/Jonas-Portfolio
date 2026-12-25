"""Fotostudio neben dem Zimmer.  python studio.py <Zielordner> [preview|part]
Gibt studio.glb, shirt.glb (ein Shirt, Aufhängepunkt im Ursprung) und can.glb samt Texturen aus.
Lage im Zimmer, Kamera und Bewegung stehen in src/three/studio.js, die Drucke entstehen in shirts.py."""
import sys, os, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from kit import *
from kit import _fin
import bmesh, cv2, numpy as np
from mathutils import Euler, Matrix
from mathutils.geometry import delaunay_2d_cdt
T = sys.argv[1] + '/'; PREVIEW, PART = 'preview' in sys.argv, 'part' in sys.argv;   # part: nur Shirt und Teppich neu backen
os.makedirs(T, exist_ok=True); s = reset()
BLK, DRK, GRY, LGT, WHT = '#1d1c1e', '#2c2a2d', '#8f8a88', '#d9d4cf', '#f4f1ee'
RED, DRD, BONE, CARD, CARD2, TAPE = '#e5322d', '#a81d1c', '#efe6da', '#c79a6b', '#b98a5c', '#e0c49a'
WALL, RY, RZ = 2.3, 1.45, 1.52                       # Wand, Tiefe und Höhe der Kleiderstange
SLOTS = [-1.2, -.72, -.24, .24, .72, 1.2]; YAW, SIZE = 34, .92   # wie in studio.js
P = []

# ---- Kleiderstange auf Rollen
group('rack'); W = 1.55
P.append(tube('bar', [(-W - .06, RY, RZ), (0, RY, RZ), (W + .06, RY, RZ)], .019, mat(BLK, .45)))
for e in (-1, 1):
    x = e * W
    P += [cyl('post', .019, RZ - .1, (x, RY, RZ / 2 + .05), mat(BLK, .45), bev=0), tube('foot', [(x, RY - .34, .1), (x, RY, .1), (x, RY + .34, .1)], .019, mat(BLK, .45)), ball('cap', .029, (x + e * .06, RY, RZ), mat(RED, .4)), cyl('ring', .027, .03, (x, RY, RZ - .06), mat(RED, .4))]
    for y in (-.32, .32): P += [cyl('wh', .042, .03, (x, RY + y, .045), mat(DRK, .5), (0, math.pi / 2, 0)), cyl('whc', .016, .034, (x, RY + y, .045), mat(RED, .5), (0, math.pi / 2, 0), bev=.002)]
P.append(tube('low', [(-W, RY, .16), (0, RY, .16), (W, RY, .16)], .013, mat(BLK, .45)))

# ---- Stativ mit Kamera, schaut zur Stange
group('tripod'); C = Vector((2.05, -.35, 0)); ya = math.radians(26)
def cam(x, y, z, about=C): v = Vector((x, y, 0)); v.rotate(Euler((0, 0, ya))); return (about.x + v.x, about.y + v.y, z)
for a in (90, 210, 330):
    a = math.radians(a); e = Vector((math.cos(a) * .3, math.sin(a) * .3))
    P += [tube('leg', [(C.x, C.y, .72), (C.x + e.x * .5, C.y + e.y * .5, .37), (C.x + e.x, C.y + e.y, .03)], .015, mat(BLK, .45)), ball('fo', .023, (C.x + e.x, C.y + e.y, .022), mat(RED, .5), seg=14)]
P += [cyl('hub', .042, .07, (C.x, C.y, .73), mat(DRK, .5)), cyl('col', .016, .24, (C.x, C.y, .86), mat(GRY, .35), bev=0), cyl('head', .036, .05, (C.x, C.y, .98), mat(RED, .4)), tube('pan', [cam(0, -.02, .98), cam(.06, -.15, .93), cam(.09, -.25, .88)], .009, mat(BLK, .5))]
rz = (0, 0, ya)
P += [box('cb', (.25, .1, .16), cam(0, 0, 1.095), mat(BLK, .55), .024, rz), box('ct', (.1, .085, .05), cam(0, 0, 1.19), mat(BLK, .55), .016, rz), box('cband', (.252, .102, .022), cam(0, 0, 1.14), mat(RED, .5), .006, rz),
      cyl('cl', .058, .13, cam(0, .1, 1.09), mat(DRK, .4), (math.pi / 2, 0, ya)), cyl('cl2', .061, .02, cam(0, .14, 1.09), mat(RED, .4), (math.pi / 2, 0, ya)), box('cs', (.12, .006, .085), cam(-.03, -.051, 1.085), mat('#46434a', .3), .004, rz), cyl('btn', .015, .02, cam(.09, 0, 1.18), mat(LGT, .4)), box('vf', (.05, .02, .03), cam(0, -.045, 1.19), mat(DRK, .5), .006, rz)]
for i, (x, z) in enumerate([(.075, 1.115), (.075, 1.08), (.075, 1.045)]): P.append(cyl('kb', .009, .008, cam(x, -.051, z), mat(LGT if i else RED, .4), (math.pi / 2, 0, ya), bev=0, v=12))

# ---- Softbox links hinten
group('softbox'); S = Vector((-2.5, 1.35, 0)); SR = Euler((math.radians(-14), 0, math.radians(48)))
for a in (30, 150, 270):
    a = math.radians(a); P.append(tube('sl', [(S.x, S.y, .42), (S.x + math.cos(a) * .2, S.y + math.sin(a) * .2, .2), (S.x + math.cos(a) * .36, S.y + math.sin(a) * .36, .02)], .012, mat(BLK, .5)))
P += [cyl('st', .015, 1.62, (S.x, S.y, 1.0), mat(GRY, .4), bev=0), cyl('st2', .022, .05, (S.x, S.y, 1.2), mat(RED, .4)), cyl('st3', .022, .05, (S.x, S.y, .44), mat(BLK, .4))]
O = Vector((S.x, S.y, 1.86))
def sb(p): v = Vector(p); v.rotate(SR); return O + v
def frustum(name, a, b, y0, y1, m):
    me = bpy.data.meshes.new(name); q = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    me.from_pydata([sb((x * a[0] / 2, y0, z * a[1] / 2)) for x, z in q] + [sb((x * b[0] / 2, y1, z * b[1] / 2)) for x, z in q], [], [[0, 1, 2, 3], [7, 6, 5, 4]] + [[i, i + 4, (i + 1) % 4 + 4, (i + 1) % 4] for i in range(4)])
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3; o.modifiers.new('n', 'WEIGHTED_NORMAL'); return _fin(o, name, m)
P += [frustum('sbox', (.78, .98), (.2, .2), -.2, .16, mat(BLK, .7)), frustum('srim', (.81, 1.01), (.81, 1.01), -.235, -.195, mat(BLK, .6)), box('lamp', (.17, .22, .19), sb((0, .24, 0)), mat(DRK, .5), .03, SR), box('lampr', (.172, .03, .192), sb((0, .2, 0)), mat(RED, .5), .01, SR), cyl('ta', .03, .06, (S.x, S.y, 1.8), mat(BLK, .5))]
P.append(tube('scab', [sb((0, .35, -.05)), (S.x - .12, S.y + .5, 1.3), (S.x - .16, S.y + .52, .5), (S.x - .1, S.y + .5, .03), (S.x + .16, S.y + .7, .02), (S.x + .24, WALL - .02, .2)], .009, mat(BLK, .6)))
P.append(box('sock', (.09, .02, .09), (S.x + .24, WALL - .01, .2), mat(WHT, .6), .008))
glow = frustum('glow', (.73, .93), (.73, .93), -.242, -.236, mat(WHT, .9, 1.4)); glow['g'] = group.now

# ---- Spiegel lehnt an der Wand (die Spiegelfläche entsteht in studio.js)
group('mirror'); M = Vector((2.62, WALL - .48, .02)); MR = Euler((math.radians(-7), 0, math.radians(-24)))
def arch(w, h, n=24): r = w / 2; return [(-r, 0), (r, 0)] + [(r * math.cos(math.pi * i / n), h - r + r * math.sin(math.pi * i / n)) for i in range(n + 1)]
def stand(o): o.rotation_euler = (Matrix.Rotation(MR.z, 3, 'Z') @ Matrix.Rotation(MR.x + math.pi / 2, 3, 'X')).to_euler(); o.location = M; return o
P.append(stand(slab('mframe', arch(.86, 1.86), .045, (0, 0, 0), mat(BLK, .5), .014)))

# ---- Kartons
def carton(n, w, d, h, x, y, z, rot, open_=False, tape=True):
    group(n); r = math.radians(rot); R = lambda a, b, c: (x + a * math.cos(r) - b * math.sin(r), y + a * math.sin(r) + b * math.cos(r), z + c); e = (0, 0, r)
    if not open_:
        P.append(box('ca', (w, d, h), R(0, 0, h / 2), mat(CARD, .9), .012, e))
        if tape: P.extend([box('tp', (.055, d + .004, .004), R(0, 0, h + .001), mat(TAPE, .5), 0, e), box('tpf', (.055, .004, .07), R(0, -d / 2 - .001, h - .035), mat(TAPE, .5), 0, e)])
    else:
        t = .012
        P.extend([box('cw', (w, t, h), R(0, k * (d / 2 - t / 2), h / 2), mat(CARD, .9), .004, e) for k in (-1, 1)] + [box('cw', (t, d - 2 * t, h), R(k * (w / 2 - t / 2), 0, h / 2), mat(CARD, .9), .004, e) for k in (-1, 1)] + [box('cb', (w - t, d - t, t), R(0, 0, t), mat(CARD2, .9), 0, e)])
        # Klappen hängen an der Oberkante: a = Winkel unter der Waagerechten
        for k, a in ((-1, 52), (1, -38)):
            q, l = math.radians(a), d * .46; P.append(box('fl', (w - .02, l, t), R(0, k * (d / 2 + math.cos(q) * l / 2), h - math.sin(q) * l / 2), mat(CARD, .9), .003, (-k * q, 0, r)))
        for k, a in ((-1, 30), (1, 44)):
            q, l = math.radians(a), w * .4; P.append(box('fl', (l, d - .02, t), R(k * (w / 2 + math.cos(q) * l / 2), 0, h - math.sin(q) * l / 2), mat(CARD2, .9), .003, (0, k * q, r)))
    return R
R = carton('box0', .62, .46, .4, -2.45, .1, 0, 14)
group('box0'); P.append(box('lab', (.2, .003, .13), R(-.14, -.2315, .17), mat(WHT, .8), .001, (0, 0, math.radians(14)))); P += [box('lb', (.15 - i * .03, .003, .012), R(-.14 - i * .012, -.2335, .205 - i * .03), mat(BLK if i else RED, .8), 0, (0, 0, math.radians(14))) for i in range(3)]
R2 = carton('box1', .44, .36, .27, -2.52, .16, .402, -9)
R3 = carton('box2', .56, .46, .34, .72, 1.86, 0, -8, True)
group('box2')   # Shirts liegen schon in der offenen Kiste
for i, c in enumerate([BONE, RED, BLK]): P.append(box('fold', (.4, .3, .07), R3(.01 * (i - 1), .01, .09 + i * .075), mat(c, .95), .03, (0, 0, math.radians(-8 + 3 * i))))
carton('box3', .4, .34, .24, -.62, 1.92, 0, 11)

# ---- Klebeband
def roll(x, y, z, rot, c, r=.085, w=.055):
    n = 40; me = bpy.data.meshes.new('roll'); ring = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]; vs = [(a * q, b * q, z0) for q, z0 in ((r, 0), (r, w), (r * .62, w), (r * .62, 0)) for a, b in ring]
    me.from_pydata(vs, [], [[k * n + i, k * n + (i + 1) % n, ((k + 1) % 4) * n + (i + 1) % n, ((k + 1) % 4) * n + i] for k in range(4) for i in range(n)])
    o = bpy.data.objects.new('roll', me); bpy.context.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o.location = (x, y, z); o.rotation_euler = rot; b = o.modifiers.new('b', 'BEVEL'); b.width = .005; b.segments = 2; b.limit_method = 'ANGLE'; o.modifiers.new('n', 'WEIGHTED_NORMAL'); P.append(_fin(o, 'roll', mat(c, .45)))
    core = cyl('core', r * .64, w - .006, (x, y, z), mat(CARD2, .9), bev=0); core.location = Vector((x, y, z)) + Matrix.Rotation(rot[0], 3, 'X') @ Vector((0, 0, w / 2)) if not rot[2] else Vector((x, y, z)); core.rotation_euler = rot
    # Rollenkern ist hohl
    bpy.context.view_layer.objects.active = core; bm = bmesh.new(); bm.from_mesh(core.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES'); bm.to_mesh(core.data); bm.free(); core.modifiers.new('s', 'SOLIDIFY').thickness = .006; P.append(core)
group('tape'); roll(-.86, -1.42, .026, (0, 0, 0), RED); roll(-.66, -1.32, .026, (0, 0, 0), BLK, .07, .05); group('box1'); roll(-2.47, .12, .676, (0, 0, 0), TAPE, .075)

# ---- Monstera: herzförmige Blätter mit Schlitzen, an langen Stielen aus dem Topf
group('plant'); PX, PY = -1.98, .95; GRN, GRN2, STEM = '#3d7a48', '#5b9a55', '#4d8447'
half = [(0, 0), (.15, -.13), (.33, -.11), (.46, .04), (.5, .22), (.47, .42), (.38, .62), (.24, .82), (.09, .97), (0, 1.04)]
def smooth(p, n=8):
    g = lambda i: np.array(p[min(len(p) - 1, max(0, i))]); return [tuple(.5 * ((2 * g(i)) + (g(i + 1) - g(i - 1)) * t + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * t * t + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * t ** 3)) for i in range(len(p) - 1) for t in np.arange(n) / n] + [p[-1]]
def leaf(size, base, az, tilt, c, cuts=(.1, .3, .5, .69), roll_=0):
    side = []; todo = list(cuts)
    for i, (x, y) in enumerate(smooth(half)):
        # Schlitz: vom Rand schräg nach innen zur Mittelrippe
        if i > 24 and todo and y > todo[0]: q = todo.pop(0); side += [(x, y), (x * .3, y - .1), (x * .97, y + .055)]
        elif not side or y > side[-1][1] + .001 or i < 30: side.append((x, y))
    ring = side + [(-x, y) for x, y in side[1:-1]][::-1]; V = [Vector(p) for p in ring]; n = len(V)
    poly = np.array(ring, np.float32); V += [Vector((x, y)) for y in np.arange(-.1, 1, .07) for x in np.arange(-.49, .5, .07) if cv2.pointPolygonTest(poly, (float(x), float(y)), True) > .025]
    vs, _, fs, *_ = delaunay_2d_cdt(V, [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-5)
    bend = lambda x, y: -.34 * max(0, y - .15) ** 2 + .26 * abs(x) - .5 * x * x - .1 * max(0, -y)
    M_ = Matrix.Translation(base) @ Matrix.Rotation(az - math.pi / 2, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Rotation(roll_, 4, 'Y') @ Matrix.Scale(size, 4)
    me = bpy.data.meshes.new('leaf'); me.from_pydata([M_ @ Vector((p.x, p.y, bend(p.x, p.y))) for p in vs], [], [list(t) for t in fs]); me.update()
    o = bpy.data.objects.new('leaf', me); bpy.context.collection.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .006; P.append(_fin(o, 'leaf', mat(c, .7)))
    P.append(tube('rib', [M_ @ Vector((0, y, bend(0, y) + .004)) for y in (.0, .3, .6, .92)], .0045, mat('#8dbb78', .7), res=1))
P += [cyl('pot', .135, .27, (PX, PY, .135), mat(WHT, .6), r2=.175, bev=.014, v=48), cyl('potb', .152, .05, (PX, PY, .13), mat(RED, .6), r2=.1595, bev=0, v=48), cyl('soil', .155, .02, (PX, PY, .268), mat('#4a3429', 1), bev=0), cyl('stake', .016, .6, (PX, PY + .02, .54), mat('#8a6446', .9))]
for az, reach, z, size, tilt, c, cuts in [(-75, .27, .5, .4, -34, GRN, (.1, .3, .5, .69)), (-140, .3, .62, .39, -26, GRN2, (.1, .3, .5, .69)), (-10, .3, .6, .4, -28, GRN, (.1, .3, .5, .69)), (165, .25, .82, .36, -14, GRN, (.12, .36, .58)), (40, .24, .8, .35, -8, GRN2, (.12, .36, .58)), (-105, .17, .88, .37, -30, GRN, (.1, .3, .5, .69)), (-45, .15, 1.04, .32, -4, GRN2, (.12, .36, .58)), (110, .1, 1.06, .29, 16, GRN, (.2, .5))]:
    a = math.radians(az); b_ = Vector((PX + math.cos(a) * reach, PY + math.sin(a) * reach, z)); P.append(tube('stem', [(PX + math.cos(a) * .03, PY + math.sin(a) * .03, .26), (PX + math.cos(a) * reach * .45, PY + math.sin(a) * reach * .45, z * .72 + .08), tuple(b_)], .0085, mat(STEM, .7), res=2)); leaf(size, b_, a, math.radians(tilt), c, cuts)

# ---- Teppich: verzogenes Schachbrett
group('rug'); w, h = 1500, 1000; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / w * 9, yy / h * 6
q = u + .42 * np.sin(v * 1.15 + .6) + .16 * np.sin(u * 1.4), v + .4 * np.sin(u * .95) + .13 * np.sin(v * 1.9 + 1)
f = np.sin(q[0] * math.pi) * np.sin(q[1] * math.pi); k = np.clip(f * 45 + .5, 0, 1)[..., None]
rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32); im = rgb(BLK) * k + rgb(BONE) * (1 - k)
d = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]); im[d < 66] = rgb(BONE); im[d < 48] = rgb(RED); cv2.imwrite(T + 'rug_tex.png', im.astype(np.uint8))
def rrect(w, d, r, n=10):
    return [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for cx, cy, a in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)] for i in range(n + 1)]
rug = slab('rug', rrect(3.0, 1.9, .1), .024, (.12, -.92, 0), mat(BONE, .95), .008, (0, 0, math.radians(-3)))
m = bpy.data.materials.new('rugm'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(T + 'rug_tex.png'); tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Generated'], tx.inputs['Vector']); nt.links.new(tx.outputs[0], b.inputs['Base Color'])
rug.data.materials.clear(); rug.data.materials.append(m)
def flat_uv(o):
    """Teppich von oben aufs Bild legen, die Unterseite entfällt."""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.5], context='FACES'); lo = [min(v.co[i] for v in bm.verts) for i in (0, 1)]; hi = [max(v.co[i] for v in bm.verts) for i in (0, 1)]
    for l in list(bm.loops.layers.uv.values()): bm.loops.layers.uv.remove(l)
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for l in f.loops: l[uv].uv = [.004 + .992 * (l.vert.co[i] - lo[i]) / (hi[i] - lo[i]) for i in (0, 1)]
    bm.to_mesh(o.data); bm.free()

# ---- Shirt: aus dem Umriss des Fotos eine gewölbte Vorder- und Rückseite mit Falten
def cloth(name, W=.78):
    im = cv2.imread(f'{H}/shirts/{name}.png', cv2.IMREAD_UNCHANGED); a = (im[..., 3] > 127).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a); k = 1 + st[1:, 4].argmax(); a = (lab == k).astype(np.uint8)
    x0, y0, w, h = st[k][:4]; a = cv2.copyMakeBorder(a[y0:y0 + h, x0:x0 + w], 2, 2, 2, 2, cv2.BORDER_CONSTANT); h, w = a.shape; k = W / w
    c = max(cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0].astype(np.float32)
    z = 3; c = np.stack([np.convolve(np.r_[c[-z:, i], c[:, i], c[:z, i]], np.ones(2 * z + 1) / (2 * z + 1), 'valid') for i in (0, 1)], 1)[::7]
    d = cv2.distanceTransform(a, cv2.DIST_L2, 5); step = 15
    pts = [(x, y) for j, y in enumerate(np.arange(step, h, step * .87)) for x in np.arange(step * (.5 if j % 2 else 1), w, step) if d[int(y), int(x)] > step * .55]
    V = [Vector((float(p[0]), float(p[1]))) for p in c] + [Vector((float(p[0]), float(p[1]))) for p in pts]; n = len(c)
    vs, _, fs, *_ = delaunay_2d_cdt(V, [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-4)
    at = lambda x, y: d[min(h - 1, max(0, int(y))), min(w - 1, max(0, int(x)))]
    def depth(x, y):
        b = 1 - math.exp(-at(x, y) / 34); u, v = x / w - .5, y / h
        fold = (math.sin(u * 27 + math.sin(v * 5) * 1.3) * .5 + math.sin(u * 49 - v * 4 + 1) * .28) * (max(0, v - .25) * 1.15) * max(0, 1 - abs(u) / .33) ** .5
        drape = math.sin((abs(u) * 1.6 + v) * 19) * .35 * max(0, abs(u) - .24) * 3
        neck = math.exp(-(((u - .012) / .085) ** 2 + ((v - .055) / .085) ** 2) ** 2)   # Kragenöffnung liegt weiter hinten
        return b * (.052 + .017 * fold + .012 * drape) - neck * .075 * b
    out = []
    for side in ('front', 'back'):
        me = bpy.data.meshes.new(side); co = [((p.x - w / 2) * k, -depth(p.x, p.y) if side == 'front' else .036 * (1 - math.exp(-at(p.x, p.y) / 34)), -.1 - p.y * k) for p in vs]
        me.from_pydata(co, [], [list(t) for t in fs]); me.update(); bm = bmesh.new(); bm.from_mesh(me)
        for t in bm.faces:
            t.normal_update()
            if t.normal.y * (-1 if side == 'front' else 1) < 0: t.normal_flip()
        uv = bm.loops.layers.uv.new('UVMap')
        for t in bm.faces:
            for l in t.loops: p = vs[l.vert.index]; l[uv].uv = (p.x / w, 1 - p.y / h)
        bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(side, me); bpy.context.collection.objects.link(o); out.append(_fin(o, side, mat('#ffffff', .95)))
    top = -.135
    return [*out, tube('hook', [(0, .03, -.005), (0, .012, .03), (0, -.025, .012), (0, -.012, -.04), (0, 0, -.075), (0, 0, top)], .0055, mat(GRY, .35)), tube('arms', [(-.2, 0, top - .085), (-.06, 0, top - .03), (0, 0, top), (.06, 0, top - .03), (.2, 0, top - .085)], .012, mat(RED, .45))]

light(.82, 165, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0)
group.now = -1; floor = quad('sfloor', 9, 7, (0, WALL - 3.5, 0), mat('#ffffff'), (-math.pi / 2, 0, 0)); wall = quad('swall', 9, 4, (0, WALL, 2), mat('#ffffff'))
if not PREVIEW: apply_mods([*P, glow])
G = P + [rug]; [o.modifiers and apply_mods([o]) for o in [rug]]; flat_uv(rug); tag([*G, glow]) if not PREVIEW else None

if PREVIEW:
    col = [BLK, BONE, BLK, RED, WHT, BLK]
    for i, x in enumerate(SLOTS):
        for o in cloth('npm-run-dev'):
            if o.name.startswith(('front', 'back')): o.data.materials.clear(); o.data.materials.append(mat(col[i], .95))
            o.matrix_world = Matrix.Translation((x, RY, RZ)) @ Matrix.Rotation(math.radians(YAW), 4, 'Z') @ Matrix.Scale(SIZE, 4)
    camera((2.0, -7.5, 2.9), (.05, .6, .92), 46); s.render.resolution_x, s.render.resolution_y = 1100, 620; s.cycles.samples = 14; s.cycles.use_denoising = True
    s.render.filepath = T + 'preview.png'; bpy.ops.render.render(write_still=True); sys.exit()

def out(objs, path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.hide_render = False; o.data.materials.clear(); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)
hide = lambda objs, v=True: [setattr(o, 'hide_render', v) for o in objs]

# 1. Ein Shirt allein: nur das Licht auf weißem Stoff, die Farbe kommt später dazu
hide([*G, glow, floor, wall]); f, bk, *hang = cloth('npm-run-dev'); hg = join(hang, 'hanger')
f.name, bk.name = 'front', 'back'; bake(hg, 256, T + 'hanger.png', 48); hg.hide_render = True
# Für den Stoff härteres Streiflicht, damit die Falten auch auf hellen Shirts zu sehen sind
bg, key = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1], bpy.data.objects['key']; was = (bg.default_value, key.matrix_world.copy(), key.data.energy, key.data.size)
bg.default_value, key.location, key.data.energy, key.data.size = .5, (-2.6, -1.9, 1.5), 92, .9; key.rotation_euler = (Vector((0, 0, -.35)) - key.location).to_track_quat('-Z', 'Y').to_euler()
bake(f, 768, T + 'shirt_light.png', 96, False); bake(bk, 256, T + 'shirt_back.png', 48, False)
bg.default_value, key.matrix_world, key.data.energy, key.data.size = was
# 2. Studio mit Shirts als Schattenwerfern
hide([*G, floor, wall], False); shadow = []
for x in SLOTS:
    for o in (f, bk):
        c = o.copy(); c.matrix_world = Matrix.Translation((x, RY, RZ)) @ Matrix.Rotation(math.radians(YAW), 4, 'Z') @ Matrix.Scale(SIZE, 4); bpy.context.collection.objects.link(c); shadow.append(c)
    # etwas dunkler als Weiß, damit unter der Stange Schatten bleibt
hide([f, bk, hg]); dark = mat('#5a5656', .95)
for c in shadow: c.data = c.data.copy(); c.data.materials.clear(); c.data.materials.append(dark)
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = rug
a = join(P, 'studio'); bake(rug, 1024, T + 'rug.png', 40, False)
if PART: unwrap(a, .002); bake = lambda *_, **k: None
bake(a, 2048, T + 'studio.png', 30, margin=.002)
bake(floor, 640, T + 'floor1.png', 110, False); bake(wall, 640, T + 'wall1.png', 110, False)
hide([a, rug, glow, *shadow]); bake(floor, 640, T + 'floor0.png', 110, False); bake(wall, 640, T + 'wall0.png', 110, False)
# 3. Cola-Dose für den Schreibtisch
hide([floor, wall]); 
prof = [(0, .004), (.026, 0), (.03, .004), (.041, .018), (.042, .024), (.042, .132), (.035, .148), (.0335, .153), (.031, .1535), (.03, .148), (0, .148)]; n = 48; cx, cy, cz = .56, .9, .775
me = bpy.data.meshes.new('can'); me.from_pydata([(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n), cz + z) for r, z in prof for i in range(n)], [], [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(len(prof) - 1) for i in range(n)])
# UV: Mantel als Etikett (u rundum, v nach Höhe), Metall oben und unten bekommt eigene Streifen
uv = me.uv_layers.new(name='UVMap'); vz = [0, .02, .03, .09, .12, .84, .9, .94, .96, .97, 1]
for p in me.polygons:
    k, i = divmod(p.index, n)
    for l, (a_, b_) in zip(p.loop_indices, [(i, k), (i + 1, k), (i + 1, k + 1), (i, k + 1)]): uv.data[l].uv = (a_ / n, vz[b_])
can = bpy.data.objects.new('can', me); bpy.context.collection.objects.link(can); _fin(can, 'can', mat(WHT))
can['g'] = 17; tag([can]); 
out([can], T + 'can.glb'); out([f, bk, hg], T + 'shirt.glb'); out([a, rug, glow, floor, wall], T + 'studio.glb'); print('Gruppen (studio.js):', GROUPS)

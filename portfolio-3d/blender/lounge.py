"""Wohnzimmer rechts neben dem Zimmer.  python lounge.py <Zielordner> [preview|day|night] [klein]
preview zeichnet ein Bild. day gibt lounge.glb und die Texturen bei Tag aus, night dieselben am Abend mit Lampe und Fernseher.
Danach pack.py. Lage im Raum, Kamera und Bewegung stehen in src/three/lounge.js."""
import sys, os, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from kit import *
from kit import _fin
import bmesh, cv2, numpy as np
from mathutils import Euler, Matrix
T = sys.argv[1] + '/'; MODE = sys.argv[2] if len(sys.argv) > 2 else 'day'; NIGHT = 'night' in sys.argv; PREVIEW = 'preview' in sys.argv
os.makedirs(T, exist_ok=True); s = reset()
BLK, DRK, GRY, LGT, WHT = '#1d1c1e', '#2c2a2d', '#8f8a88', '#d9d4cf', '#f4f1ee'
RED, DRD, BONE, WOOD, SILV = '#e5322d', '#a81d1c', '#efe6da', '#b07f55', '#c9c6c3'
SOFA, SOFA2 = '#cfc4b8', '#c3b7aa'
WALL = 2.3; P = []; bpy.context.view_layer.update()

def pillow(name, size, loc, m, rot=(0, 0, 0), e=.38, e2=None, seg=40):
    """Weiches Kissen: ein Quader mit bauchigen Flächen."""
    e2 = e2 or e; f = lambda v, q: math.copysign(abs(v) ** q, v); vs, fs, n, k = [], [], seg, seg // 2
    for j in range(k + 1):
        a = -math.pi / 2 + math.pi * j / k
        for i in range(n): b = 2 * math.pi * i / n; vs.append((size[0] / 2 * f(math.cos(a), e) * f(math.cos(b), e2), size[1] / 2 * f(math.cos(a), e) * f(math.sin(b), e2), size[2] / 2 * f(math.sin(a), e)))
    fs = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(k) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; return _fin(o, name, m)
def place(objs, loc, deg):
    """In eigenen Koordinaten Gebautes an seinen Platz stellen."""
    bpy.context.view_layer.update(); M = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(deg), 4, 'Z')
    for o in objs: o.matrix_world = M @ o.matrix_world
    P.extend(objs)

# ---- Couch: steht links, schaut zum Fernseher
group('couch'); fab, fab2 = mat(SOFA, .95), mat(SOFA2, .95); W, D = 2.15, .96; C = []
C += [pillow('base', (W, D, .3), (0, 0, .25), fab2, e=.16), pillow('back', (W - .1, .28, .66), (0, D / 2 - .13, .5), fab, e=.24, e2=.2)]
for k in (-1, 1): C += [pillow('arm', (.27, D + .02, .5), (k * (W / 2 - .1), 0, .36), fab, e=.3, e2=.22), pillow('seat', (.86, .76, .23), (k * .43, -.1, .46), fab, e=.3, e2=.2), pillow('bk', (.85, .25, .5), (k * .43, .24, .73), fab, (math.radians(-12), 0, 0), e=.42, e2=.3)]
for x in (-.9, .9):
    for y in (-.36, .36): C.append(cyl('leg', .026, .11, (x, y, .055), mat(BLK, .5), r2=.032, bev=.004))
C += [pillow('p1', (.46, .17, .46), (-.68, .02, .78), mat(RED, .95), (math.radians(-20), math.radians(9), math.radians(16)), e=.5), pillow('p2', (.4, .15, .4), (-.36, -.06, .74), mat(BLK, .95), (math.radians(-24), math.radians(-12), math.radians(-7)), e=.5), pillow('p3', (.5, .17, .36), (.68, .0, .74), mat(WHT, .95), (math.radians(-22), math.radians(-5), math.radians(-14)), e=.5)]
# Decke über der Armlehne
n, m_ = 22, 14; vs = []
for i in range(n):
    u = i / (n - 1) * 1.02 - .51
    for j in range(m_):
        v = j / (m_ - 1) * .42 - .21; r = .16; a = max(-1, min(1, u / .26)); L = max(0, abs(u) - .26)
        x = math.sin(a * 1.45) * r; z = math.cos(a * 1.45) * r * .52 - L * (1 + .1 * math.sin(v * 24)); vs.append((x * (1 + .06 * math.sin(v * 30 + u * 6) * (L > 0)) + math.copysign(.012 + .01 * math.sin(v * 27), x) * min(1, L * 9), v * (1 + .06 * math.sin(u * 5)), z + .012 * math.sin(v * 26)))
me = bpy.data.meshes.new('blanket'); me.from_pydata(vs, [], [[i * m_ + j, i * m_ + j + 1, (i + 1) * m_ + j + 1, (i + 1) * m_ + j] for i in range(n - 1) for j in range(m_ - 1)]); o = bpy.data.objects.new('blanket', me); bpy.context.collection.objects.link(o)
o.location = (W / 2 - .1, -.16, .578); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .022; so.offset = 1; o.modifiers.new('u', 'SUBSURF').render_levels = 1; o.modifiers['u'].levels = 1; C.append(_fin(o, 'blanket', mat(DRD, 1)))
place(C, (-2.02, .22, 0), 78)

# ---- Kleiner Beistelltisch mit Popcorn, Heften und Controller, steht links neben der Couch
group('table'); TX, TY = -2.27, -1.36; TZ = .42; P += [cyl('top', .36, .036, (TX, TY, TZ), mat(BLK, .45), bev=.012, v=64)]
for a in (100, 220, 340): a = math.radians(a); P.append(tube('tl', [(TX + math.cos(a) * .22, TY + math.sin(a) * .22, TZ - .01), (TX + math.cos(a) * .29, TY + math.sin(a) * .29, .02)], .015, mat(BLK, .5)))
Z = TZ + .02
P += [box('mag', (.24, .31, .014), (TX - .11, TY + .02, Z + .008), mat(WHT, .7), .003, (0, 0, .5)), box('mag2', (.22, .29, .014), (TX - .1, TY + .03, Z + .022), mat(RED, .7), .003, (0, 0, .22)), box('mt', (.12, .03, .002), (TX - .11, TY + .115, Z + .03), mat(WHT, .7), 0, (0, 0, .22))]
def lathe(name, prof, loc, m, v=40):
    me = bpy.data.meshes.new(name); k = len(prof); me.from_pydata([(r * math.cos(2 * math.pi * i / v), r * math.sin(2 * math.pi * i / v), z) for r, z in prof for i in range(v)], [], [[j * v + i, j * v + (i + 1) % v, (j + 1) * v + (i + 1) % v, (j + 1) * v + i] for j in range(k - 1) for i in range(v)])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; return _fin(o, name, m)
P.append(lathe('bowl', [(0, 0), (.06, 0), (.115, .05), (.135, .105), (.128, .105), (.106, .055), (0, .02)], (TX + .17, TY + .11, Z), mat(RED, .5)))
rnd = np.random.RandomState(4)
for i in range(46):
    a, r = rnd.uniform(0, 6.28), .108 * math.sqrt(rnd.rand()); P.append(ball('pop', rnd.uniform(.017, .024), (TX + .17 + math.cos(a) * r, TY + .11 + math.sin(a) * r, Z + .088 + (.108 - r) * .42 + rnd.uniform(-.006, .008)), mat('#f8ecd0' if i % 4 else '#f3d58f', .9), (1, rnd.uniform(.75, 1), .85), (rnd.rand() * 3, rnd.rand() * 3, 0), seg=10))
def pad(x, y, z, rot, c, k=1):
    """Controller"""
    o = [pillow('pb', (.115, .075, .036), (0, 0, 0), mat(c, .5), e=.45)] + [pillow('pg', (.05, .1, .034), (q * .056, -.03, -.004), mat(c, .5), (0, 0, q * .38), e=.6) for q in (-1, 1)] + [cyl('st', .0125, .02, (q * .026, -.022, .02), mat(BLK if c != BLK else GRY, .5), bev=.003, v=18) for q in (-1, 1)] + [cyl('bt', .0065, .008, (.047 + dx, .008 + dy, .018), mat(RED, .4), bev=0, v=12) for dx, dy in ((.011, 0), (-.011, 0), (0, .011), (0, -.011))] + [box('dp', (.026, .008, .008), (-.046, .008, .018), mat(DRK, .5), .002), box('dp', (.008, .026, .008), (-.046, .008, .018), mat(DRK, .5), .002)]
    bpy.context.view_layer.update(); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(k, 4)
    for q in o: q.matrix_world = M @ q.matrix_world
    P.extend(o)
pad(TX + .09, TY - .2, Z + .024, .4, WHT, 1.15)

# ---- Sideboard aus Hohlblocksteinen und Betonplatten, Fernseher an der Wand, Konsole
def concrete(name, a, b, scale=5):
    """Roher Beton: wolkig, mit Poren und leichter Struktur."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links.new; bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = .95; bs.inputs['Specular IOR Level'].default_value = .1
    co = N.new('ShaderNodeTexCoord').outputs['Object']; n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 8; n1.inputs['Roughness'].default_value = .68; L(co, n1.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .34; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = lin(a); r.color_ramp.elements[1].color = lin(b); L(n1.outputs['Fac'], r.inputs['Fac'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 62; n2.inputs['Detail'].default_value = 2; L(co, n2.inputs['Vector']); r2 = N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .3; r2.color_ramp.elements[1].position = .4; r2.color_ramp.elements[0].color = (.34, .33, .32, 1); L(n2.outputs['Fac'], r2.inputs['Fac'])
    mx = N.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L(r.outputs[0], mx.inputs[1]); L(r2.outputs[0], mx.inputs[2]); L(mx.outputs[0], bs.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .008; L(n2.outputs['Fac'], bp.inputs['Height']); L(bp.outputs[0], bs.inputs['Normal']); return m
CON, CON2 = concrete('beton', '#77746f', '#aaa69f'), concrete('platte', '#8d8a84', '#b9b5ae', 3)
def carve(o, tools):
    for c in tools: m = o.modifiers.new('x', 'BOOLEAN'); m.object = c; m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for c in tools: bpy.data.objects.remove(c)
    return o
def block(x, y, z, rot=0, w=.42, h=.21, d=.36):
    """Hohlblockstein, die beiden Kammern zeigen nach vorn."""
    o = box('hb', (w, d, h), (0, 0, 0), CON, .007); carve(o, [box('c', (w / 2 - .055, d * 2, h - .075), (k * (w / 4 - .008), 0, 0), CON, .022) for k in (-1, 1)]); o.location = (x, y, z); o.rotation_euler = (0, 0, rot); return o
group('board'); BX, BY = .62, 1.98; BW = 1.94; ZB = .53
P += [block(BX + x, BY + dy, .105, r) for x, dy, r in ((-.72, 0, .03), (.0, .01, -.02), (.72, -.005, .025))] + [box('pl', (BW, .42, .05), (BX, BY, .235), CON2, .008)]
P += [block(BX + x, BY + dy, .365, r) for x, dy, r in ((-.7, .005, -.03), (.03, 0, .02), (.73, .01, -.02))] + [box('pl', (BW, .43, .055), (BX + .015, BY, .4975), CON2, .008, (0, 0, .008))]
for i, (c, w, h) in enumerate([(RED, .018, .17), (BLK, .018, .17), (BONE, .018, .17), (DRD, .02, .17), (GRY, .018, .17), (WHT, .018, .17), (BLK, .022, .17), (RED, .018, .17)]): P.append(box('case', (w, .14, h), (BX - .435 + i * .0245, BY - .08, .26 + h / 2), mat(c, .6), .002, (0, 0 if i < 7 else -.2, 0)))
for i, c in enumerate([BONE, RED, BLK]): P.append(box('book', (.2, .26, .03), (BX + .385, BY - .05, .276 + i * .031), mat(c, .8), .004, (0, 0, .08 * (i - 1))))
group('tv'); TVY, TVZ, TW, TH = 2.15, 1.45, 1.8, 1.04
P += [box('tvb', (TW, .035, TH), (BX, TVY, TVZ), mat(BLK, .4), .012), box('tvh', (.8, .05, .5), (BX, TVY + .035, TVZ - .1), mat(DRK, .6), .02), box('tvm', (.3, .1, .3), (BX, TVY + .09, TVZ), mat(BLK, .5), .01), box('led', (.03, .004, .006), (BX, TVY - .019, TVZ - TH / 2 + .012), mat(RED, .5, 2), 0)]
tvs = quad('tv_screen', TW - .035, TH - .04, (BX, TVY - .0185, TVZ + .006), mat(WHT)); tvs['g'] = group.now
group('console'); KX, KY, KZ = BX + .42, BY - .04, ZB - .152 + .0
P += [box('kc', (.3, .24, .07), (KX, KY, KZ + .192), mat(BLK, .35), .014), box('kt', (.315, .255, .016), (KX, KY, KZ + .234), mat(WHT, .5), .007), box('kb', (.315, .255, .016), (KX, KY, KZ + .158), mat(WHT, .5), .007), box('kl', (.1, .004, .006), (KX + .06, KY - .121, KZ + .205), mat(RED, .4, 1.5), 0), box('ks', (.13, .004, .005), (KX - .06, KY - .121, KZ + .185), mat(GRY, .4), 0)]
pad(BX - .62, BY - .06, ZB + .02, -.5, BLK, 1.15)

# ---- DJ-Pult: Stehtisch mit Betonplatte, zwei Player, Mischpult und Pad-Controller. Hinten (+y) steht der DJ.
# Drehteller, Anzeigen und Pads bewegen sich, sie entstehen in src/three/dj.js mit denselben Maßen.
group('dj'); JX, JY, JZ = .2, -.28, .8; o = [box('dt', (1.72, .6, .055), (0, 0, JZ - .0275), CON2, .01)]
for k in (-1, 1):
    o += [tube('dl', [(k * .7, .2, JZ - .05), (k * .76, .25, .015)], .018, mat(BLK, .45)), tube('dl', [(k * .7, -.2, JZ - .05), (k * .76, -.25, .015)], .018, mat(BLK, .45)), box('dq', (.03, .46, .025), (k * .705, 0, JZ - .068), mat(BLK, .45), .006), tube('dr', [(k * .738, -.232, .28), (k * .738, .232, .28)], .012, mat(RED, .45))]
o.append(tube('dr', [(-.738, 0, .28), (.738, 0, .28)], .012, mat(RED, .45)))
def knob(x, y, z, r, c, h=.022): return [cyl('kn', r, h, (x, y, z + h / 2), mat(c, .5), r2=r * .86, bev=.002, v=20), box('kd', (.003, r * .8, .002), (x, y + r * .4, z + h + .0005), mat(WHT if c != WHT else BLK, .5), 0)]
def fader(x, y, z, l, c, at=.3, flat=False):
    a, b = ((l, .006), (.012, .026)) if flat else ((.006, l), (.026, .012)); d = (at - .5) * l * 1.4; return [box('fs', (*a, .002), (x, y, z), mat('#0c0b0d', .8), 0), box('fc', (*b, .016), (x + (d if flat else 0), y + (0 if flat else d), z + .009), mat(c, .5), .003)]
for k in (-1, 1):   # Player
    x, z = k * .42, JZ + .062
    o += [box('pl', (.33, .42, .058), (x, 0, JZ + .033), mat(BLK, .5), .012), cyl('jr', .128, .016, (x, .055, z + .008), mat(SILV, .35), bev=.004, v=72), cyl('ji', .108, .008, (x, .055, z + .017), mat(DRK, .5), bev=.002, v=72)]
    o += [box('ps', (.24, .1, .012), (x, -.137, z + .004), mat(DRK, .4), .004), cyl('pb', .017, .01, (x - .135, .172, z + .004), mat(RED, .4), bev=.002, v=24), cyl('pb', .017, .01, (x - .135, .128, z + .004), mat(BONE, .4), bev=.002, v=24)] + fader(x + .147, .02, z, .15, WHT, .4 + k * .15)
    o += [box('hc', (.032, .016, .008), (x - .075 + i * .05, -.072, z + .003), mat([RED, BONE, GRY, RED][i], .5), .002) for i in range(4)]
z = JZ + .078; o += [box('mx', (.3, .42, .074), (0, 0, JZ + .041), mat(WHT, .5), .012), box('mf', (.27, .39, .004), (0, 0, z), mat('#e3ddd7', .6), .001)]; z += .002
for i in range(4):
    x = -.099 + i * .066
    for j in range(4): o += knob(x, -.155 + j * .05, z, .0125, [RED, BLK, BLK, DRK][j])
    o += fader(x, .09, z, .1, BLK, [.75, .5, .85, .35][i])
o += fader(0, .172, z, .11, RED, .35, True)
z = JZ + .046; o += [box('pc', (.23, .3, .042), (.715, .02, JZ + .025), mat(DRD, .5), .012)] + [y for i in range(4) for y in knob(.715 - .072 + i * .048, -.1, z, .011, WHT)] + [box('pf', (.186, .186, .003), (.715, .05, z), mat(BLK, .6), .001)]
# Dose Limo und zwei Platten links auf dem Tisch
o += [box('lp', (.2, .2, .006), (-.7, .03, JZ + .004), mat(RED, .7), .001, (0, 0, .12)), box('lp', (.2, .2, .006), (-.705, .02, JZ + .011), mat(BONE, .7), .001, (0, 0, -.1)), cyl('lc', .075, .001, (-.705, .02, JZ + .0147), mat(BLK, .6), bev=0, v=48), cyl('lc', .024, .001, (-.705, .02, JZ + .0155), mat(RED, .6), bev=0, v=24)]
place(o, (JX, JY, 0), 0)

# ---- Eigene Standboxen: Gehäuse aus Beton, schwarze Front, je zwei rote Tieftöner, darüber Mittel- und Hochtöner
CONE = []
def lathe_y(n, prof, loc, m, v=56): o = lathe(n, prof, loc, m, v); o.rotation_euler = (math.pi / 2, 0, 0); return o
def tower(name, x, y, deg):
    group(name); O = []; w, d, h, z0 = .44, .38, 1.2, .07; fy = -d / 2 - .012; cz = z0 + h / 2; front = mat('#19181b', .7)
    O += [box('gh', (w, d, h), (0, 0, cz), CON2, .014), box('fr', (w - .035, .03, h - .035), (0, -d / 2 + .003, cz), front, .012)] + [cyl('fu', .024, z0, (a * .16, b * .13, z0 / 2), mat(BLK, .4), bev=.003, v=20) for a in (-1, 1) for b in (-1, 1)]
    def driver(pz, r, col, cap):
        q = [lathe_y('ri', [(r + .02, 0), (r + .02, .006), (r + .012, .012), (r, .012), (r - .002, 0)], (0, fy, pz), mat('#38363a', .45)), lathe_y('su', [(r, .004), (r - r * .07, .016), (r - r * .17, .004)], (0, fy, pz), mat('#0f0e10', .85))]
        c = [lathe_y('cone', [(r * .84, .005), (r * .36, -.034), (r * .34, -.034)], (0, fy, pz), mat(col, .8)), lathe_y('cone', [(r * .37, -.035), (r * .3, -.012), (r * .16, 0), (0, .004)], (0, fy, pz), mat(cap, .6))]
        q += [cyl('scr', .006, .005, (math.cos(a) * (r + .011), fy - .013, pz + math.sin(a) * (r + .011)), mat(SILV, .4), (math.pi / 2, 0, 0), bev=0, v=10) for a in [math.pi / 6 + i * math.pi / 3 for i in range(6)]]
        for e in c:
            e['g'] = group.now
            if sum(f.normal.z * f.area for f in e.data.polygons) < 0: e.data.flip_normals()   # nach vorn, sonst bleibt die Schale beim Backen schwarz
        CONE.extend(c); C_.extend(c); return q
    for e in O[:2]: carve(e, [cyl('c', r, .16, (0, -d / 2, pz), mat(BLK), (math.pi / 2, 0, 0), bev=0, v=48) for pz, r in ((z0 + .21, .128), (z0 + .57, .128), (z0 + .875, .066))])
    C_ = []; O += driver(z0 + .21, .152, RED, '#1d1c1e') + driver(z0 + .57, .152, RED, '#1d1c1e') + driver(z0 + .875, .078, BONE, RED)
    O += [lathe_y('ht', [(.062, 0), (.06, .008), (.04, .004), (.026, -.006), (.022, -.004), (.012, .006), (0, .009)], (0, fy, z0 + 1.055), mat(SILV, .35)), box('bdg', (.07, .004, .012), (.13, fy - .004, z0 + 1.15), mat(RED, .4), .001)]
    place(O, (x, y, 0), deg); bpy.context.view_layer.update(); M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(deg), 4, 'Z')
    for c in C_: c.matrix_world = M @ c.matrix_world
tower('spkL', -.68, 1.84, -8); tower('spkR', 1.94, 1.84, 8)

# ---- Dartscheibe, das Bild der Scheibe zeichnet die Seite
group('dart'); DX, DZ, DR = 2.36, 1.72, .27
P += [cyl('dk', DR + .055, .05, (DX, WALL - .026, DZ), mat(BLK, .9), (math.pi / 2, 0, 0), bev=.012, v=72), cyl('ds', DR, .03, (DX, WALL - .06, DZ), mat(BONE, .9), (math.pi / 2, 0, 0), bev=.003, v=72)]
dartq = quad('dartface', DR * 2, DR * 2, (DX, WALL - .0765, DZ), mat(WHT)); dartq['g'] = group.now

# ---- Bogenlampe hinter der Couch
group('lamp'); LX, LY = -2.78, 1.72; A = [(LX, LY, .05), (LX, LY, 1.35), (LX + .22, LY - .22, 1.98), (LX + .72, LY - .74, 2.12), (LX + 1.03, LY - 1.06, 1.86)]
P += [cyl('lb', .17, .045, (LX, LY, .0225), mat(BLK, .45), bev=.01, v=48), tube('arc', A, .014, mat(BLK, .4), u=14), cyl('lj', .022, .05, (LX, LY, .5), mat(RED, .4))]
hx, hy, hz = A[-1]; P += [lathe('shade', [(.0, .1), (.03, .1), (.05, .08), (.12, .055), (.175, -.03), (.19, -.1), (.184, -.1), (.168, -.03), (.115, .046), (0, .068)], (hx, hy, hz - .06), mat(RED, .5), 48)]
bulb = ball('bulb', .07, (hx, hy, hz - .11), mat('#fff3dc', .8, 4 if NIGHT else 1)); bulb['g'] = group.now

# ---- Bilder über der Couch, Fotos kommen auf der Seite dazu
PIC = [(-1.68, 1.72, .62, .47), (-1.14, 1.7, .32, .43)]; PQ = []
for i, (x, z, w, h) in enumerate(PIC):
    group(f'pic{i}'); P += [box('fr', (w, .03, h), (x, WALL - .02, z), mat(BLK, .5), .006), box('pp', (w - .04, .004, h - .04), (x, WALL - .0365, z), mat(WHT, .9), 0)]
    q = quad(f'pic{i}', w - .13, h - .13, (x, WALL - .0395, z), mat(WHT, .9)); q['g'] = group.now; PQ.append(q)

# ---- Zimmerpflanze rechts: Bogenhanf im Topf
group('plant'); PX, PY = 2.78, 1.62; P += [lathe('pot', [(0, 0), (.13, 0), (.165, .26), (.15, .265), (.14, .22), (0, .22)], (PX, PY, 0), mat(WHT, .6), 48), cyl('soil', .142, .01, (PX, PY, .222), mat('#4a3429', 1), bev=0)]
for i in range(13):
    a = i * 2.4; r = .02 + .075 * math.sqrt(i / 13); h = (.86 - .5 * r / .1) * (1 + .1 * math.sin(i * 5)); lean = .1 + r * 2.2; n = 9; vs = []
    for j in range(n):
        u = j / (n - 1); ww = .036 * (1 - u ** 3.2) * (.8 + .5 * math.sin(u * 2.6)); tw = a + math.pi / 2 + u * .7; cx = PX + math.cos(a) * (r + lean * u * u * .32); cy = PY + math.sin(a) * (r + lean * u * u * .32); zz = .2 + h * u
        for k, q in ((-1, 0), (0, .009), (1, 0)): vs.append((cx + math.cos(tw) * ww * k + math.cos(a) * -q, cy + math.sin(tw) * ww * k + math.sin(a) * -q, zz))
    me = bpy.data.meshes.new('blade'); me.from_pydata(vs, [], [[j * 3 + k, j * 3 + k + 1, j * 3 + k + 4, j * 3 + k + 3] for j in range(n - 1) for k in range(2)]); o = bpy.data.objects.new('blade', me); bpy.context.collection.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .007; P.append(_fin(o, 'blade', mat(['#3d7a48', '#5b9a55', '#4d8447'][i % 3], .7)))

# ---- Teppich: große ruhige Flächen, rote Sonne, dunkler Bogen
group('rug'); w, h = 1500, 1040; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / w * 3, yy / h * 2.08; im = np.zeros((h, w, 3), np.float32)
rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
def paint(sd, c): k = np.clip(sd * 260 + .5, 0, 1)[..., None]; im[:] = im * (1 - k) + rgb(c) * k   # sd: Abstand zum Rand in Metern, innen positiv
paint(np.ones_like(u), '#ddd0bf'); paint(v - (1.28 + .2 * np.sin(u * 1.35 + .4)), '#c9b8a4'); paint(v - (1.7 + .13 * np.sin(u * 1.7 + 2.4)), '#8b8580')
q = np.hypot(u - 2.2, v - .8); paint(.5 - q, RED); q = np.hypot(u - .92, v - 1.12); paint(np.minimum(.74 - q, q - .52), '#262427'); paint(np.minimum(.36 - q, q - .22), '#262427')
fib = np.random.RandomState(2).normal(0, 1, (h, w)).astype(np.float32); im *= (1 + .045 * cv2.GaussianBlur(fib, (0, 0), 1.1) * 3 + .02 * np.sin(yy * .75))[..., None]; cv2.imwrite(T + 'rug_tex.png', np.clip(im, 0, 255).astype(np.uint8))
def rrect(w, d, r, n=12): return [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for cx, cy, a in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)] for i in range(n + 1)]
rug = slab('lrug', rrect(3.0, 2.08, .05), .022, (.2, -.34, 0), mat(BONE, .95), .008, (0, 0, math.radians(3)))
m = bpy.data.materials.new('rugm'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(T + 'rug_tex.png'); tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Generated'], tx.inputs['Vector']); nt.links.new(tx.outputs[0], b.inputs['Base Color'])
rug.data.materials.clear(); rug.data.materials.append(m)
def flat_uv(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.5], context='FACES'); lo = [min(v.co[i] for v in bm.verts) for i in (0, 1)]; hi = [max(v.co[i] for v in bm.verts) for i in (0, 1)]
    for l in list(bm.loops.layers.uv.values()): bm.loops.layers.uv.remove(l)
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for l in f.loops: l[uv].uv = [.004 + .992 * (l.vert.co[i] - lo[i]) / (hi[i] - lo[i]) for i in (0, 1)]
    bm.to_mesh(o.data); bm.free()

# ---- Licht
def area(name, loc, to, energy, size, col, sy=None):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.size = size; l.color = lin(col)[:3]
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
if NIGHT:
    light(.1, 7, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0, '#a9b4ff')
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value = lin('#c9c4e6')
    area('lamp', (hx, hy, hz - .17), (hx, hy, 0), 34, .26, '#ffb469'); area('tv', (BX, TVY - .06, TVZ), (BX, -2, TVZ - .5), 14, 1.7, '#ff9a86', .95); area('led', (BX, TVY + .03, TVZ), (BX, WALL + 1, TVZ), 11, 1.7, '#ff2f26', .94)
else: light(.82, 165, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0)
FL = '#e9e4df'; group.now = -1; floor = quad('lfloor', 10, 7, (0, WALL - 3.5, 0), mat(FL if NIGHT else '#ffffff', 1), (-math.pi / 2, 0, 0)); wall = quad('lwall', 10, 4.4, (0, WALL, 2.2), mat(FL if NIGHT else '#ffffff', 1))
if PREVIEW:
    col = bpy.data.materials.new('scr'); tvs.data.materials.clear(); tvs.data.materials.append(mat(DRD, .5, .6))
    close = 'close' in sys.argv; camera((-1.2, -2.6, 1.3) if close else (1.8, -7.5, 2.9), (.3, 1.9, .7) if close else (.05, .6, .92), 40 if close else 46); s.render.resolution_x, s.render.resolution_y = 1100, 620; s.cycles.samples = 14; s.cycles.use_denoising = True
    s.render.filepath = T + 'preview.png'; bpy.ops.render.render(write_still=True); sys.exit()

L_ = [*P, rug, bulb, tvs, dartq, *PQ, *CONE]; apply_mods(L_); flat_uv(rug); tag(L_)
def out(objs, path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.hide_render = False; o.data.materials.clear(); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)
hide = lambda objs, v=True: [setattr(o, 'hide_render', v) for o in objs]
N_ = '_n' if NIGHT else ''; bpy.ops.object.select_all(action='DESELECT')
a = join(P, 'lounge'); cones = join(CONE, 'cones')
bake(rug, 1024, T + f'lrug{N_}.png', 40, False)
bake(cones, 256, T + f'cones{N_}.png', 40)
SMALL = 'klein' in sys.argv   # nur Teppich und Membranen neu, für andere Farben
if SMALL: unwrap(a, .002)
else: bake(a, 2048, T + f'lounge{N_}.png', 44 if NIGHT else 30, margin=.002)
if not SMALL: bake(floor, 640, T + f'floor1{N_}.png', 160 if NIGHT else 110, False); bake(wall, 640, T + f'wall1{N_}.png', 160 if NIGHT else 110, False)
if not NIGHT and not SMALL: hide([a, rug, cones, bulb, tvs, dartq, *PQ]); bake(floor, 640, T + 'floor0.png', 110, False); bake(wall, 640, T + 'wall0.png', 110, False)
out([a, rug, cones, bulb, tvs, dartq, *PQ, floor, wall], T + 'lounge.glb' if not NIGHT else T + 'lounge_n.glb'); print('Gruppen (lounge.js):', GROUPS)

"""Wohnzimmer rechts neben dem Zimmer.  python lounge.py <Zielordner> [preview|day|night]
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

# ---- Couchtisch mit Popcorn, Heften und Controller
group('table'); TX, TY = .12, -.42; TZ = .375; P += [cyl('top', .46, .04, (TX, TY, TZ), mat(BLK, .45), bev=.012, v=64)]
for a in (100, 220, 340): a = math.radians(a); P.append(tube('tl', [(TX + math.cos(a) * .3, TY + math.sin(a) * .3, TZ - .01), (TX + math.cos(a) * .37, TY + math.sin(a) * .37, .02)], .018, mat(WOOD, .6)))
Z = TZ + .02
P += [box('mag', (.24, .31, .014), (TX - .2, TY - .08, Z + .008), mat(WHT, .7), .003, (0, 0, .5)), box('mag2', (.22, .29, .014), (TX - .19, TY - .07, Z + .022), mat(RED, .7), .003, (0, 0, .22)), box('mt', (.12, .03, .002), (TX - .2, TY + .015, Z + .03), mat(WHT, .7), 0, (0, 0, .22))]
def lathe(name, prof, loc, m, v=40):
    me = bpy.data.meshes.new(name); k = len(prof); me.from_pydata([(r * math.cos(2 * math.pi * i / v), r * math.sin(2 * math.pi * i / v), z) for r, z in prof for i in range(v)], [], [[j * v + i, j * v + (i + 1) % v, (j + 1) * v + (i + 1) % v, (j + 1) * v + i] for j in range(k - 1) for i in range(v)])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; return _fin(o, name, m)
P.append(lathe('bowl', [(0, 0), (.06, 0), (.115, .05), (.135, .105), (.128, .105), (.106, .055), (0, .02)], (TX + .18, TY + .14, Z), mat(RED, .5)))
rnd = np.random.RandomState(4)
for i in range(46):
    a, r = rnd.uniform(0, 6.28), .108 * math.sqrt(rnd.rand()); P.append(ball('pop', rnd.uniform(.017, .024), (TX + .18 + math.cos(a) * r, TY + .14 + math.sin(a) * r, Z + .088 + (.108 - r) * .42 + rnd.uniform(-.006, .008)), mat('#f8ecd0' if i % 4 else '#f3d58f', .9), (1, rnd.uniform(.75, 1), .85), (rnd.rand() * 3, rnd.rand() * 3, 0), seg=10))
def pad(x, y, z, rot, c, k=1):
    """Controller"""
    o = [pillow('pb', (.115, .075, .036), (0, 0, 0), mat(c, .5), e=.45)] + [pillow('pg', (.05, .1, .034), (q * .056, -.03, -.004), mat(c, .5), (0, 0, q * .38), e=.6) for q in (-1, 1)] + [cyl('st', .0125, .02, (q * .026, -.022, .02), mat(BLK if c != BLK else GRY, .5), bev=.003, v=18) for q in (-1, 1)] + [cyl('bt', .0065, .008, (.047 + dx, .008 + dy, .018), mat(RED, .4), bev=0, v=12) for dx, dy in ((.011, 0), (-.011, 0), (0, .011), (0, -.011))] + [box('dp', (.026, .008, .008), (-.046, .008, .018), mat(DRK, .5), .002), box('dp', (.008, .026, .008), (-.046, .008, .018), mat(DRK, .5), .002)]
    bpy.context.view_layer.update(); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(k, 4)
    for q in o: q.matrix_world = M @ q.matrix_world
    P.extend(o)
pad(TX + .12, TY - .24, Z + .024, .4, WHT, 1.25)

# ---- Fernsehbank, Fernseher, Konsole
group('board'); BX, BY = .62, 1.98; BW = 1.72
P += [box('bt', (BW, .42, .035), (BX, BY, .44), mat(WOOD, .6), .01), box('bb', (BW, .42, .03), (BX, BY, .13), mat(WOOD, .6), .008), box('bback', (BW - .02, .02, .3), (BX, BY + .2, .285), mat('#8f6440', .7), 0)] + [box('bs', (.032, .42, .3), (BX + x, BY, .285), mat(WOOD, .6), .006) for x in (-BW / 2 + .016, -.28, .28, BW / 2 - .016)] + [box('door', (.545, .018, .275), (BX + .573 - .012, BY - .204, .285), mat(BLK, .5), .006), cyl('kn', .014, .02, (BX + .34, BY - .222, .285), mat(RED, .4), (math.pi / 2, 0, 0), bev=.003)]
for x in (-.72, .72):
    for y in (-.15, .15): P.append(cyl('bl', .016, .12, (BX + x, BY + y, .06), mat(BLK, .5), bev=.002))
for i, (c, w, h) in enumerate([(RED, .018, .19), (BLK, .018, .19), (BONE, .018, .19), (DRD, .02, .19), (GRY, .018, .19), (WHT, .018, .19), (BLK, .022, .19), (RED, .018, .19)]): P.append(box('case', (w, .14, h), (BX - .8 + i * .0245, BY - .08, .147 + h / 2), mat(c, .6), .002, (0, 0 if i < 7 else -.18, 0)))
for i, c in enumerate([BONE, RED, BLK]): P.append(box('book', (.2, .26, .03), (BX - .42, BY - .05, .162 + i * .031), mat(c, .8), .004, (0, 0, .08 * (i - 1))))
group('tv'); TVZ, TW, TH = .93, 1.36, .78
P += [box('tvb', (TW, .035, TH), (BX, BY + .03, TVZ), mat(BLK, .4), .012), box('tvh', (.6, .05, .4), (BX, BY + .065, TVZ - .1), mat(DRK, .6), .02), box('tvn', (.12, .04, .12), (BX, BY + .05, .5), mat(BLK, .4), .008), box('tvf', (.46, .22, .014), (BX, BY + .01, .465), mat(BLK, .4), .006), box('led', (.03, .004, .006), (BX, BY + .011, TVZ - TH / 2 + .012), mat(RED, .5, 2), 0)]
tvs = quad('tv_screen', TW - .035, TH - .04, (BX, BY + .0115, TVZ + .006), mat(WHT)); tvs['g'] = group.now
group('console'); KX, KY = BX, BY - .06
P += [box('kc', (.3, .24, .07), (KX, KY, .192), mat(BLK, .35), .014), box('kt', (.315, .255, .016), (KX, KY, .234), mat(WHT, .5), .007), box('kb', (.315, .255, .016), (KX, KY, .15), mat(WHT, .5), .007), box('kl', (.1, .004, .006), (KX + .06, KY - .121, .205), mat(RED, .4, 1.5), 0), box('ks', (.13, .004, .005), (KX - .06, KY - .121, .185), mat(GRY, .4), 0)]

# ---- Zwei Türme wie die Teufel Power HiFi: unten Bass (44 x 76 x 39), darüber Mittelton (31), oben Hochtonhorn mit Bedienfeld (20)
CONE = []
def tower(name, x, y, deg, mir):
    group(name); O = []; ST = .38; bl, gr = mat('#232225', .75), mat('#131214', .8); w, d = .44, .392; z = .035; fy = -d / 2
    def feet(z0): return [cyl('fe', .026, .02, (a * .16, b * .13, z0 - .008), mat(SILV, .3), bev=.003, v=20) for a in (-1, 1) for b in (-1, 1)]
    def ring(px, pz, r, tilt=0): return [lathe_y('ri', [(r + .013, 0), (r + .013, .012), (r + .004, .018), (r - .004, .012), (r - .004, 0)], (px, fy - .002, pz), mat(SILV, .35), tilt)]
    def lathe_y(n, prof, loc, m, tilt=0, v=56): o = lathe(n, prof, loc, m, v); o.rotation_euler = (math.pi / 2, 0, tilt); return o
    def driver(px, pz, r):
        q = [*ring(px, pz, r), lathe_y('sur', [(r, .0), (r - .012, .013), (r - .03, .002)], (px, fy, pz), mat('#0f0e10', .9))]
        c = lathe_y('cone', [(r - .03, .002), (r * .38, -.045), (r * .36, -.03), (r * .2, -.012), (0, -.004)], (px, fy, pz), mat('#3a3739', .9)); c['g'] = group.now; CONE.append(c)
        q += [cyl('scr', .006, .006, (px + math.cos(a) * (r + .006), fy - .017, pz + math.sin(a) * (r + .006)), mat(BLK, .5), (math.pi / 2, 0, 0), bev=0, v=10) for a in [math.pi / 4 + i * math.pi / 4 for i in range(8)]]; return q
    def handle(z0): return [e for k in (-1, 1) for e in (box('ho', (.006, .17, .07), (k * (w / 2 + .0005), .02, z0), mat('#0c0b0d', .9), .002), box('hg', (.016, .15, .02), (k * (w / 2 + .002), .02, z0 + .02), mat(DRK, .6), .007))]
    # Bass: zwei 30er schräg versetzt, dazwischen läuft der gefaltete Reflexkanal
    hb = .75; cz = z + hb / 2; O += feet(z) + [box('sw', (w, d, hb), (0, 0, cz), bl, .018)] + handle(cz + .2)
    r = .136; a = mir * .062; O += driver(-a, cz + .2, r) + driver(a, cz - .2, r)
    O += [box('port', (.4, .006, .034), (0, fy, cz), mat('#080708', .9), .002, (0, math.atan2(.09 * mir, .4), 0))]
    for px, pz in ((mir * .165, cz + .31), (-mir * .165, cz - .31)): O.append(box('po', (.055, .006, .085), (px, fy, pz), mat('#080708', .9), .01))
    # Mittelton
    z += hb + .02; hm = .31; cz = z + hm / 2; O += feet(z) + [box('md', (w, d, hm), (0, 0, cz), bl, .018)]
    def horn(hw, hh, hw2, hh2, dp, m, zc):
        me = bpy.data.meshes.new('horn'); N = 36; se = lambda q, a, b, e: (math.copysign(abs(math.cos(q)) ** e, math.cos(q)) * a, math.copysign(abs(math.sin(q)) ** e, math.sin(q)) * b); vs = []
        for k in range(6):
            u = k / 5; e = .28 + u * .5; cu = u ** .6
            for i in range(N): q = 2 * math.pi * i / N; X, Z_ = se(q, hw + (hw2 - hw) * cu, hh + (hh2 - hh) * cu, e); vs.append((X, fy - .004 + u * dp, zc + Z_))
        me.from_pydata(vs, [], [[k * N + i, k * N + (i + 1) % N, (k + 1) * N + (i + 1) % N, (k + 1) * N + i] for k in range(5) for i in range(N)] + [[5 * N + i for i in range(N)]]); o = bpy.data.objects.new('horn', me); bpy.context.collection.objects.link(o); return _fin(o, 'horn', m)
    def cut(target, hw, hh, zc, dp):
        c = box('cut', (hw * 2 - .004, dp * 2, hh * 2 - .004), (0, fy, zc), bl, .03); b = target.modifiers.new('x', 'BOOLEAN'); b.object = c; b.solver = 'EXACT'; bpy.context.view_layer.objects.active = target
        for md in list(target.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
        bpy.data.objects.remove(c)
    cut(O[-1], .175, .125, cz, .1); O += [horn(.19, .138, .105, .1, .07, mat('#2b292d', .6), cz)]
    c = lathe_y('cone', [(.098, .0), (.085, .01), (.07, 0), (.034, -.032), (.02, -.012), (0, -.008)], (0, fy + .062, cz), mat('#3a3739', .9)); c['g'] = group.now; CONE.append(c); O.append(lathe_y('mr', [(.108, 0), (.108, .008), (.098, .01), (.097, 0)], (0, fy + .062, cz), mat(SILV, .35)))
    # Hochton: breites Horn mit Lamellen, rechts Bedienfeld mit großem Drehknopf
    z += hm + .02; ht = .2; cz = z + ht / 2; O += feet(z); top = box('tw', (w, d, ht), (0, 0, cz), bl, .018); O.append(top); hx = -.048
    k = box('cut', (.29, .18, .135), (hx, fy, cz), bl, .02); b = top.modifiers.new('x', 'BOOLEAN'); b.object = k; b.solver = 'EXACT'; bpy.context.view_layer.objects.active = top
    for md in list(top.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.data.objects.remove(k); h_ = horn(.152, .075, .02, .022, .08, mat('#2b292d', .6), cz); h_.location.x = hx; O += [h_, box('thr', (.06, .004, .05), (hx, fy + .077, cz), mat('#080708', .9), 0)]
    O += [box('lam', (.008, .06, .134), (hx + i * .046, fy + .026, cz), mat(BLK, .6), .003, (0, 0, -i * .2)) for i in range(-2, 3)]
    px = .152; O += [box('pan', (.092, .006, .17), (px, fy - .001, cz), mat('#49464a', .4), .004), box('dis', (.066, .004, .026), (px, fy - .005, cz + .058), mat('#0a0a0c', .3), .002), box('dt', (.036, .002, .006), (px - .008, fy - .0075, cz + .058), mat(RED, .5, 2.5), 0), cyl('vol', .0265, .026, (px, fy - .014, cz + .008), mat(SILV, .3), (math.pi / 2, 0, 0), bev=.004), box('vm', (.004, .003, .012), (px, fy - .028, cz + .024), mat(RED, .4), 0)]
    O += [cyl('eq', .0085, .014, (px + dx, fy - .009, cz - .038), mat(SILV, .35), (math.pi / 2, 0, 0), bev=.002, v=18) for dx in (-.028, 0, .028)] + [cyl('pb', .006, .008, (px + dx, fy - .007, cz - .064), mat(RED if dx < 0 else LGT, .4), (math.pi / 2, 0, 0), bev=0, v=14) for dx in (-.028, 0, .028)]
    n0 = len(CONE) - 3; place(O, (x, y, 0), deg); bpy.context.view_layer.update()
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(deg), 4, 'Z')
    for c in CONE[n0:]: c.matrix_world = M @ c.matrix_world
tower('spkL', -.66, 1.86, -7, 1); tower('spkR', 1.9, 1.86, 7, -1)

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
group('plant'); PX, PY = 2.62, 1.55; P += [lathe('pot', [(0, 0), (.13, 0), (.165, .26), (.15, .265), (.14, .22), (0, .22)], (PX, PY, 0), mat(WHT, .6), 48), cyl('soil', .142, .01, (PX, PY, .222), mat('#4a3429', 1), bev=0)]
for i in range(13):
    a = i * 2.4; r = .02 + .075 * math.sqrt(i / 13); h = (.86 - .5 * r / .1) * (1 + .1 * math.sin(i * 5)); lean = .1 + r * 2.2; n = 9; vs = []
    for j in range(n):
        u = j / (n - 1); ww = .036 * (1 - u ** 3.2) * (.8 + .5 * math.sin(u * 2.6)); tw = a + math.pi / 2 + u * .7; cx = PX + math.cos(a) * (r + lean * u * u * .32); cy = PY + math.sin(a) * (r + lean * u * u * .32); zz = .2 + h * u
        for k, q in ((-1, 0), (0, .009), (1, 0)): vs.append((cx + math.cos(tw) * ww * k + math.cos(a) * -q, cy + math.sin(tw) * ww * k + math.sin(a) * -q, zz))
    me = bpy.data.meshes.new('blade'); me.from_pydata(vs, [], [[j * 3 + k, j * 3 + k + 1, j * 3 + k + 4, j * 3 + k + 3] for j in range(n - 1) for k in range(2)]); o = bpy.data.objects.new('blade', me); bpy.context.collection.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .007; P.append(_fin(o, 'blade', mat(['#3d7a48', '#5b9a55', '#4d8447'][i % 3], .7)))

# ---- Teppich: schwarz mit hellen Wellenlinien und rotem Rand
group('rug'); w, h = 1500, 1040; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / w * 3, yy / h * 2.08
f = v * 6.2 + .75 * np.sin(u * 2.3 + .5) + .4 * np.sin(u * 4.6 - v * 2.2) + .5 * np.sin(v * 2.6 + u); q = np.abs((f % 1) - .5) * 2; k = np.clip((.36 + .12 * np.sin(u * 1.9 + v * 3) - q) * 14 + .5, 0, 1)[..., None]
rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (5, 3, 1)], np.float32); im = rgb(BONE) * k + rgb(BLK) * (1 - k); d = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]); im[d < 62] = rgb(BLK); im[d < 46] = rgb(RED); cv2.imwrite(T + 'rug_tex.png', im.astype(np.uint8))
def rrect(w, d, r, n=12): return [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for cx, cy, a in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)] for i in range(n + 1)]
rug = slab('lrug', rrect(3.0, 2.08, .16), .022, (.2, -.34, 0), mat(BONE, .95), .008, (0, 0, math.radians(3)))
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
    area('lamp', (hx, hy, hz - .17), (hx, hy, 0), 34, .26, '#ffb469'); area('tv', (BX, BY - .03, TVZ), (BX, -2, TVZ - .3), 11, 1.3, '#ff8f7a', .7); area('led', (BX, BY + .12, TVZ), (BX, WALL + 1, TVZ), 9, 1.2, '#ff2f26', .6)
else: light(.82, 165, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0)
FL = '#e9e4df'; group.now = -1; floor = quad('lfloor', 10, 7, (0, WALL - 3.5, 0), mat(FL if NIGHT else '#ffffff', 1), (-math.pi / 2, 0, 0)); wall = quad('lwall', 10, 4.4, (0, WALL, 2.2), mat(FL if NIGHT else '#ffffff', 1))
if PREVIEW:
    col = bpy.data.materials.new('scr'); tvs.data.materials.clear(); tvs.data.materials.append(mat(DRD, .5, .6))
    close = 'close' in sys.argv; camera((-1.2, -2.6, 1.3) if close else (1.8, -7.5, 2.9), (-.55, 1.8, .7) if close else (.05, .6, .92), 40 if close else 46); s.render.resolution_x, s.render.resolution_y = 1100, 620; s.cycles.samples = 14; s.cycles.use_denoising = True
    s.render.filepath = T + 'preview.png'; bpy.ops.render.render(write_still=True); sys.exit()

L_ = [*P, rug, bulb, tvs, *PQ, *CONE]; apply_mods(L_); flat_uv(rug); tag(L_)
def out(objs, path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.hide_render = False; o.data.materials.clear(); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)
hide = lambda objs, v=True: [setattr(o, 'hide_render', v) for o in objs]
N_ = '_n' if NIGHT else ''; bpy.ops.object.select_all(action='DESELECT')
a = join(P, 'lounge'); cones = join(CONE, 'cones')
bake(rug, 1024, T + f'lrug{N_}.png', 40, False); bake(cones, 256, T + f'cones{N_}.png', 40)
bake(a, 2048, T + f'lounge{N_}.png', 44 if NIGHT else 30, margin=.002)
bake(floor, 640, T + f'floor1{N_}.png', 160 if NIGHT else 110, False); bake(wall, 640, T + f'wall1{N_}.png', 160 if NIGHT else 110, False)
if not NIGHT: hide([a, rug, cones, bulb, tvs, *PQ]); bake(floor, 640, T + 'floor0.png', 110, False); bake(wall, 640, T + 'wall0.png', 110, False)
out([a, rug, cones, bulb, tvs, *PQ, floor, wall], T + 'lounge.glb' if not NIGHT else T + 'lounge_n.glb'); print('Gruppen (lounge.js):', GROUPS)

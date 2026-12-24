"""Zimmer: modellieren, Licht backen, als GLB + Texturen ausgeben.  python room.py [preview|geo] <Zielordner>"""
import sys, os, math, random
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from kit import *
from kit import _fin
OUT = H + '/../public/models/'; os.makedirs(OUT, exist_ok=True)
PREVIEW = 'preview' in sys.argv
s = reset(); random.seed(4)
BLK, DRK, GRY, LGT, WHT = '#1d1c1e', '#2c2a2d', '#8f8a88', '#d9d4cf', '#f4f1ee'
RED, DRD, BONE, WOOD = '#e5322d', '#a81d1c', '#efe6da', '#c9a27e'
WALL = 1.32
A, B, C, S = [], [], [], []   # A: große Möbel, B: Kleinteile, S: Bildschirme/Bilder (eigene Texturen), C: drehbarer Teil vom Stuhl

# ---- Teppich: weiche, versetzte Formen
group('rug')
def blob(r, seed, n=72):
    rr = random.Random(seed); ph = [rr.uniform(0, 6.28) for _ in range(3)]
    return [((r * (1 + .07*math.sin(3*t+ph[0]) + .05*math.sin(2*t+ph[1]) + .03*math.sin(5*t+ph[2]))) * math.cos(t) * 1.32,
             (r * (1 + .07*math.sin(3*t+ph[0]) + .05*math.sin(2*t+ph[1]) + .03*math.sin(5*t+ph[2]))) * math.sin(t)) for t in [i/n*2*math.pi for i in range(n)]]
for i, (r, c) in enumerate([(.96, DRD), (.85, RED), (.62, BONE), (.49, RED), (.25, DRD)]):
    A.append(slab(f'rug{i}', blob(r, 7), .022 + i*.004, (-.25, -.42, 0), mat(c, .95), .008))

# ---- Tisch
group('desk')
def rrect(w, d, r, n=8):
    o = []
    for cx, cy, a in [(w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)]:
        o += [(cx + r*math.cos(math.radians(a+90*i/n)), cy + r*math.sin(math.radians(a+90*i/n))) for i in range(n+1)]
    return o
A.append(slab('desk', rrect(2.5, .86, .16), .075, (0, .82, .7), mat(WHT, .6), .026))
for x in (-1.05, 1.05):
    for y in (.52, 1.12): A.append(cyl('leg', .03, .7, (x, y, .35), mat(BLK, .5), r2=.045))

# ---- Monitor (breit) + Laptop
group('monitor')
def screen(name, w, h, loc, tilt, yaw):
    r = (math.radians(tilt), 0, math.radians(yaw))
    B.append(box(name, (w, .05, h), loc, mat(BLK, .5), .03, r))
    d = Vector((0, -.0262, 0)); d.rotate(__import__('mathutils').Euler(r))
    S.append(quad(name + '_screen', w - .06, h - .06, Vector(loc) + d, mat('#26252a', .4), r))
# Gebogener Ultrawide im Format 32:9, Krümmung zur Figur hin
mx, my, mz, mh, mr, ma = -.25, 1.2, 1.01, .58, 1.5, .625   # Mitte, Unterkante, Höhe, Radius, halber Winkel
arc = lambda r, a: (mx + r * math.sin(a), my - mr + r * math.cos(a))
angs = [ma * (i / 24 - 1) for i in range(49)]
B.append(slab('mon', [arc(mr, a) for a in angs] + [arc(mr + .045, a) for a in reversed(angs)], mh, (0, 0, mz), mat(BLK, .5), .012))
B.append(slab('monlip', [arc(mr - .004, a * .16) for a in angs] + [arc(mr + .01, a * .16) for a in reversed(angs)], .012, (0, 0, mz + .008), mat(RED, .4), 0))
B.append(slab('monhub', rrect(.34, .1, .045), .3, (mx, my + .075, mz + .12), mat(DRK, .5), .02))
B.append(cyl('monstand', .04, .42, (mx, my + .06, .98), mat(BLK, .5)))
for e in (-1, 1): B.append(tube('monfoot', [(mx, my + .06, .8), (mx + e * .22, my - .1, .79), (mx + e * .4, my - .26, .787)], .017, mat(BLK, .5)))
def curved(name, r, a1, z0, z1, m, n=40):
    """Gebogene Bildfläche mit gleichmäßiger UV."""
    me = bpy.data.meshes.new(name); aa = [a1 * (2 * i / n - 1) for i in range(n + 1)]
    me.from_pydata([(*arc(r, a), z) for z in (z0, z1) for a in aa], [], [[i, i + 1, n + 2 + i, n + 1 + i] for i in range(n)])
    uv = me.uv_layers.new(name='UVMap')
    for i in range(n):
        for k, c in enumerate([(i, 0), (i + 1, 0), (i + 1, 1), (i, 1)]): uv.data[i * 4 + k].uv = (c[0] / n, c[1])
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return _fin(o, name, m, False)
S.append(curved('mon_screen', mr - .002, ma - .016, mz + .03, mz + mh - .025, mat('#26252a', .4)))
group('laptop')
screen('lap', .5, .33, (.915, .83, .975), -16, -24)
B.append(box('lapbase', (.5, .34, .022), (.98, .645, .789), mat(GRY, .45), .01, (0, 0, math.radians(-24))))
B.append(box('lapkeys', (.42, .15, .004), (.995, .67, .802), mat(BLK, .6), .002, (0, 0, math.radians(-24))))

# ---- Tastatur, Maus
group('keyboard')
B.append(box('kb', (.52, .19, .03), (-.12, .6, .79), mat(DRK, .6), .012, (math.radians(3), 0, 0)))
for r in range(4):
    for c in range(12):
        col = RED if (r, c) in ((0, 0), (2, 11), (3, 5)) else (LGT if c in (0, 11) or r == 3 else WHT)
        if r == 3 and 3 < c < 8: 
            if c == 5: B.append(box('sp', (.15, .034, .02), (-.105, .537, .81), mat(RED, .6), .006, seg=2))
            continue
        B.append(box('k', (.034, .034, .02), (-.12 + (c-5.5)*.0405, .663 - r*.042, .815 - r*.002), mat(col, .6), .007, seg=2))
B.append(ball('mouse', .05, (.27, .6, .785), mat(WHT, .5), (.72, 1.1, .6)))

# ---- Tattoo-Maschine im Ständer
group('tattoo')
tx, ty = -1.0, .6
B.append(cyl('tmbase', .085, .03, (tx, ty, .79), mat(BLK, .5)))
B.append(cyl('tmcol', .011, .15, (tx, ty, .87), mat(GRY, .3), bev=0))
R = (math.radians(24), math.radians(28), 0)
def rel(p):
    v = Vector(p); v.rotate(__import__('mathutils').Euler(R)); return Vector((tx, ty, .97)) + v
B.append(cyl('tmgrip', .027, .15, rel((0, 0, -.075)), mat(BLK, .45), R))
for i in range(5): B.append(cyl('tmr', .0295, .008, rel((0, 0, -.13 + i*.025)), mat(DRK, .4), R, bev=.002))
B.append(cyl('tmtip', .016, .06, rel((0, 0, -.175)), mat(GRY, .3), R, r2=.02, bev=.002))
B.append(cyl('tmneedle', .003, .05, rel((0, 0, -.215)), mat(LGT, .3), R, bev=0))
B.append(box('tmframe', (.035, .15, .022), rel((0, .04, .02)), mat(RED, .4), .008, R))
B.append(box('tmback', (.035, .022, .15), rel((0, .108, .085)), mat(RED, .4), .008, R))
B.append(box('tmtop', (.03, .13, .014), rel((0, .05, .15)), mat(GRY, .3), .005, R))
for y in (.03, .075):
    B.append(cyl('coil', .021, .085, rel((0, y, .075)), mat(BLK, .4), R)); B.append(cyl('coilc', .024, .01, rel((0, y, .118)), mat(LGT, .3), R, bev=.002))
B.append(tube('tmcable', [rel((0, .115, .02)), (tx-.02, ty+.2, .84), (tx+.1, ty+.32, .787), (tx+.32, ty+.36, .784)], .007, mat(BLK, .6)))

# ---- Farbkappen
group('ink')
for i, c in enumerate([RED, BLK, WHT]):
    B.append(cyl('ink', .02, .05, (tx+.15+i*.052, ty-.09+i*.012, .8), mat(LGT, .5), r2=.024, bev=.004)); B.append(cyl('inkc', .018, .004, (tx+.15+i*.052, ty-.09+i*.012, .825), mat(c, .3), bev=0))

# ---- Polaroid-Kamera
group('camera')
px, py, pr = .53, .55, math.radians(-14)
def P(x, y, z): return (px + x*math.cos(pr) - y*math.sin(pr), py + x*math.sin(pr) + y*math.cos(pr), .775 + z)
B.append(box('pc', (.18, .15, .07), P(0, 0, .035), mat(WHT, .55), .018, (0, 0, pr)))
B.append(box('pc2', (.18, .1, .09), P(0, .02, .105), mat(WHT, .55), .024, (0, 0, pr)))
B.append(box('pcs', (.03, .102, .092), P(0, .0195, .105), mat(RED, .55), .01, (0, 0, pr)))
B.append(cyl('pcl', .04, .04, P(0, -.045, .1), mat(BLK, .35), (math.pi/2, 0, pr))); B.append(cyl('pcl2', .024, .01, P(0, -.066, .1), mat('#4b4a55', .2), (math.pi/2, 0, pr), bev=.002))
B.append(box('pcf', (.04, .01, .022), P(.06, -.032, .132), mat(LGT, .3), .004, (0, 0, pr))); B.append(box('pcslot', (.13, .01, .008), P(0, -.073, .035), mat(BLK, .5), .002, (0, 0, pr)))

# ---- Stiftebecher
group('cup')
B.append(cyl('cup', .05, .11, (1.12, 1.03, .83), mat(RED, .6), r2=.055))
for i, (c, dx, dy) in enumerate([(BLK, .02, .1), (WHT, -.12, .05), (GRY, .1, -.1)]):
    B.append(cyl('pen', .009, .17, (1.12 + dx*.2, 1.03 + dy*.2, .91), mat(c, .5), (dy, dx, 0), bev=.002)); 

# ---- Arcade-Automat mit Raspberry Pi
group('arcade')
ax, ay, ar = 1.86, .84, math.radians(-10)
prof = [(-.36, 0), (.34, 0), (.34, 1.72), (-.12, 1.78), (-.3, 1.72), (-.3, 1.56), (-.12, 1.5), (-.02, 1.02), (-.38, .88), (-.38, .78), (-.3, .72)]
def ARC(x, y, z): return (ax + x*math.cos(ar) - y*math.sin(ar), ay + x*math.sin(ar) + y*math.cos(ar), z)
side = lambda x, m, h: slab('arcside', [(p[0], p[1]) for p in prof], h, ARC(x, 0, 0), m, .014, (math.pi/2, 0, math.pi/2 + ar))
A.append(side(-.36, mat(RED, .6), .045)); A.append(side(.315, mat(RED, .6), .045))
inner = [(p[0] + (.03 if p[0] < 0 else -.02), min(p[1], 1.74)) for p in prof]
A.append(slab('arcbody', inner, .64, ARC(-.32, 0, .02), mat(BLK, .55), .01, (math.pi/2, 0, math.pi/2 + ar)))
A.append(box('coin', (.2, .02, .26), ARC(0, -.31, .42), mat(DRK, .5), .008, (0, 0, ar)))
for x in (-.045, .045): B.append(box('slot', (.05, .012, .08), ARC(x, -.325, .46), mat(RED, .4), .006, (0, 0, ar)))
sr = (math.radians(11.8), 0, ar)
S.append(quad('arc_screen', .52, .4, ARC(0, -.05, 1.265), mat('#26252a', .4), sr))
S.append(quad('arc_marquee', .58, .13, ARC(0, -.276, 1.645), mat(WHT, .5), (0, 0, ar)))
cp = lambda x, y: ARC(x, y, .955 + (y + .2) * .389)
tl = (math.radians(21), 0, ar)
B.append(cyl('jb', .035, .012, cp(-.16, -.2), mat(DRK, .5), tl)); st = Vector(cp(-.16, -.2)); B.append(cyl('js', .008, .09, st + Vector((0, -.012, .045)), mat(LGT, .3), tl, bev=0)); B.append(ball('jk', .028, st + Vector((0, -.025, .1)), mat(RED, .35)))
for i, (x, y) in enumerate([(.02, -.23), (.09, -.2), (.16, -.19), (.03, -.15), (.1, -.12), (.17, -.11)]): B.append(cyl('btn', .024, .02, cp(x, y), mat([RED, WHT, RED, WHT, RED, WHT][i], .35), tl, bev=.005))
# Raspberry Pi obendrauf
group('pi')
rp = lambda x, y, z: ARC(x, y, 1.765 + z); rr = (math.radians(-4), 0, ar)
B.append(box('rp', (.2, .14, .012), rp(-.02, .12, .02), mat(DRD, .5), .004, rr))
for x, y, w, d, h, c in [(-.03, .12, .045, .045, .012, BLK), (.03, .13, .03, .03, .01, DRK), (.065, .085, .04, .035, .035, LGT), (.065, .125, .04, .035, .035, LGT), (.065, .165, .04, .035, .035, LGT), (-.04, .175, .11, .012, .018, BLK)]:
    B.append(box('rpc', (w, d, h), rp(x, y, .028 + h/2), mat(c, .4), .003, rr, 2))
B.append(tube('rpcab', [rp(-.11, .12, .03), rp(-.24, .14, .02), rp(-.36, .2, -.06), rp(-.39, .28, -.6), rp(-.4, .33, -1.5), rp(-.4, .33, -1.75)], .008, mat(BLK, .6)))

# ---- Wand: Klimmzugstange, Poster, Polaroids, Regal
group('bar')
bx, bz = -1.8, 2.02   # hängt links vom Tisch frei, hier macht die Figur Klimmzüge (src/three/break.js)
for x in (bx - .47, bx + .47):
    A.append(box('pb', (.09, .03, .2), (x, WALL - .015, bz + .02), mat(BLK, .5), .012)); A.append(tube('pba', [(x, WALL - .02, bz + .08), (x, WALL - .2, bz + .05), (x, WALL - .33, bz)], .019, mat(BLK, .5)))
A.append(tube('pbar', [(bx - .8, WALL - .4, bz - .05), (bx - .7, WALL - .34, bz), (bx, WALL - .33, bz), (bx + .7, WALL - .34, bz), (bx + .8, WALL - .4, bz - .05)], .022, mat(BLK, .45)))
for x in (bx - .33, bx + .33): A.append(tube('grip', [(x - .07, WALL - .331, bz), (x + .07, WALL - .331, bz)], .03, mat(RED, .8)))
# Handtuch
tx = bx + .6
A.append(box('towel', (.17, .012, .4), (tx, WALL - .368, bz - .19), mat('#c9c3bd', .95), .005)); A.append(box('towelb', (.17, .012, .3), (tx, WALL - .304, bz - .14), mat('#c9c3bd', .95), .005))
A.append(tube('towelt', [(tx - .08, WALL - .336, bz + .008), (tx + .08, WALL - .336, bz + .008)], .03, mat('#c9c3bd', .95))); A.append(box('towels', (.171, .0135, .03), (tx, WALL - .368, bz - .33), mat(RED, .95), .004))
group('poster'); A.append(box('frame', (.66, .035, .87), (.22, WALL - .02, 2.03), mat(BLK, .5), .014)); S.append(quad('poster', .6, .81, (.22, WALL - .0385, 2.03), mat(WHT), (0, 0, 0)))
for i, (x, z, r) in enumerate([(.76, 2.28, 6), (.8, 1.93, -5), (1.04, 2.12, 3)]):
    group(f'photo{i}'); B.append(box('po', (.2, .008, .24), (x, WALL - .008, z), mat(WHT, .7), .002, (0, math.radians(r), 0), 2)); S.append(quad(f'pola{i}', .196, .235, (x, WALL - .0125, z), mat(WHT), (0, math.radians(r), 0)))
    B.append(ball('pin', .016, (x, WALL - .025, z + .1), mat(RED, .35)))

# ---- Stuhl (statisch, Figur sitzt darauf)
group('chair')
cy = .02
C.append(slab('seat', rrect(.5, .48, .14), .075, (-.12, cy, .44), mat(BLK, .7), .03))
back = box('back', (.46, .07, .5), (-.12, cy - .25, .82), mat(BLK, .7), .034, (math.radians(7), 0, 0)); C.append(back)
C.append(box('backr', (.3, .012, .05), (-.12, cy - .293, .95), mat(RED, .6), .005, (math.radians(7), 0, 0)))
C.append(tube('spine', [(-.12, cy - .06, .43), (-.12, cy - .27, .46), (-.12, cy - .26, .68)], .024, mat(GRY, .4)))
A.append(cyl('gas', .028, .3, (-.12, cy, .29), mat(GRY, .4)))
for i in range(5):
    a = math.radians(72*i + 20); e = (-.12 + .3*math.cos(a), cy + .3*math.sin(a))
    A.append(tube('star', [(-.12, cy, .14), (e[0], e[1], .09)], .022, mat(BLK, .5))); A.append(ball('wheel', .036, (e[0], e[1], .06), mat(DRK, .5)))

group.now = -1

light(.82, 165, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0)
floor = quad('floor', 7, 6, (0, -1.68, 0), mat('#ffffff'), (-math.pi/2, 0, 0)); wall = quad('wall', 7, 4, (0, WALL, 2), mat('#ffffff'))

if PREVIEW:
    camera((3.3, -6.1, 3.1), (.1, .5, 1.05), 27)
    s.render.resolution_x, s.render.resolution_y = 1100, 850; s.cycles.samples = 24; s.cycles.use_denoising = True
    s.render.filepath = '/tmp/w/b/room.png'; bpy.ops.render.render(write_still=True); sys.exit()

apply_mods([*A, *B, *C]); tag([*A, *B, *C, *S])
a, b, c = join(A, 'room_a'), join(B, 'room_b'), join(C, 'chair')
T = sys.argv[-1] + '/'   # Zielordner
N = 28
GEO = 'geo' in sys.argv   # nur Formen neu ausgeben, Texturen behalten
if GEO: bake = lambda o, *_, margin=.004, **k: unwrap(o, margin) if o in (a, b, c) else None
if 'nob' in sys.argv: _b = bake; bake = lambda o, *r, margin=.004, **k: unwrap(o, margin) if o is b else _b(o, *r, margin=margin, **k)
bake(c, 1024, T + 'chair.png', N * 2); bake(a, 2048, T + 'room_a.png', N); bake(b, 2048, T + 'room_b.png', N, margin=.002)
bake(floor, 512, T + 'floor1.png', N*4, False); bake(wall, 512, T + 'wall1.png', N*4, False)
if not GEO:
    for o in [a, b, c, *S]: o.hide_render = True
    bake(floor, 512, T + 'floor0.png', N*4, False); bake(wall, 512, T + 'wall0.png', N*4, False)
print('Gruppen (stage.js):', GROUPS)
for o in bpy.data.objects:
    if o.type == 'MESH': o.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT')
for o in [a, b, c, floor, wall, *S]: o.hide_render = False; o.select_set(True)
bpy.ops.export_scene.gltf(filepath=T + 'room.glb', use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)

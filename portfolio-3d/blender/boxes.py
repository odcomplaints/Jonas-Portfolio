"""Kontaktszene: Umzugskartons, Briefe.  python boxes.py [preview|geo] <Zielordner>"""
import sys, os, math, random
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from kit import *
PREVIEW = 'preview' in sys.argv
s = reset(); random.seed(2)
CARD, CARD2, TAPE, BLK, RED, WHT = '#c4a183', '#b18e70', '#26252a', '#1d1c1e', '#e5322d', '#f4f1ee'
O = []
from mathutils import Euler
NUM = [0]
def carton(loc, size, yaw, opened=False, label=True, band=RED):
    NUM[0] += 1; group(f'box{NUM[0]}')
    w, d, h = size; r = Euler((0, 0, math.radians(yaw)))
    def at(x, y, z):
        v = Vector((x, y, z)); v.rotate(r); return Vector(loc) + v
    t = .012
    if opened:
        O.append(box('bot', (w, d, t), at(0, 0, t/2), mat(CARD, .9), .004, r))
        for sx in (-1, 1): O.append(box('w', (t, d, h), at(sx*(w-t)/2, 0, h/2), mat(CARD, .9), .004, r))
        for sy in (-1, 1): O.append(box('w', (w, t, h), at(0, sy*(d-t)/2, h/2), mat(CARD, .9), .004, r))
        for sx, a in ((-1, 38), (1, 24)):
            rr = Euler((0, math.radians(sx*a), 0)); rr.rotate(r); c = math.cos(math.radians(a)); q = math.sin(math.radians(a))
            O.append(box('flap', (w*.48, d*.98, t*.7), at(sx*(w/2 + w*.24*c), 0, h - w*.24*q), mat(CARD2, .9), .003, rr))
        for sy, a in ((-1, 50), (1, 30)):
            rr = Euler((math.radians(-sy*a), 0, 0)); rr.rotate(r); c = math.cos(math.radians(a)); q = math.sin(math.radians(a))
            O.append(box('flap', (w*.97, d*.45, t*.7), at(0, sy*(d/2 + d*.225*c), h - d*.225*q), mat(CARD2, .9), .003, rr))
    else:
        O.append(box('c', (w, d, h), at(0, 0, h/2), mat(CARD, .9), .014, r))
        O.append(box('tape', (.075, d + .006, .004), at(0, 0, h + .001), mat(band, .5), .001, r, 2))
        for sy in (-1, 1): O.append(box('tape', (.075, .004, h*.34), at(0, sy*(d/2 + .001), h*.83), mat(band, .5), .001, r, 2))
        O.append(box('seam', (.004, d - .02, .003), at(0, 0, h + .0005), mat(CARD2), 0, r))
    if label:
        O.append(box('lab', (w*.3, .003, h*.24), at(w*.27, -d/2 - .001, h*.3), mat(WHT, .8), .001, r, 2))
        for i in range(3): O.append(box('ln', (w*(.2 - .05*(i % 2)), .003, .012), at(w*.27 - w*.025*(i % 2), -d/2 - .003, h*.3 + (1 - i)*.032), mat(BLK, .8), 0, r))
    # Pfeile „oben“
    for k in (0, 1):
        x = -w*.36 + k*.075
        O.append(box('ar', (.014, .003, .07), at(x, -d/2 - .001, h*.3), mat(BLK, .8), 0, r))
        for sg in (-1, 1):
            rr = Euler((0, math.radians(-sg*42), 0)); rr.rotate(r)
            O.append(box('ar', (.012, .003, .045), at(x + sg*.014, -d/2 - .001, h*.3 + .026), mat(BLK, .8), 0, rr))
carton((1.42, 1.0, 0), (.95, .72, .62), -8)
carton((1.3, 1.04, .62), (.66, .54, .44), 9, band=BLK)
carton((.72, .82, 0), (.46, .42, .36), 14, label=False)
carton((1.62, -.12, 0), (.72, .6, .5), 16, opened=True)
carton((.98, -.28, 0), (.34, .32, .28), -18, label=False, band=BLK)
carton((-1.3, .9, 0), (.6, .5, .42), 12, band=BLK)
group('box4')
# Inhalt der offenen Kiste: Klinken aus dem Zimmer
O.append(cyl('roll', .045, .62, (1.52, -.05, .42), mat(WHT, .8), (.25, -.18, 0))); O.append(cyl('rolle', .03, .625, (1.52, -.05, .42), mat(BLK, .8), (.25, -.18, 0)))
O.append(cyl('roll2', .04, .5, (1.66, -.02, .4), mat(RED, .8), (.1, .22, 0)))
O.append(ball('bl', .13, (1.72, -.18, .43), mat(BLK, .6)))
# Briefe
def env(x, y, yaw, z=.006, c=WHT, tilt=(0, 0)):
    NUM[0] += 1; group(f'letter{NUM[0]}')
    r = Euler((tilt[0], tilt[1], math.radians(yaw))); O.append(box('env', (.26, .17, .008), (x, y, z), mat(c, .8), .002, r, 2))
    up = Vector((0, 0, .0045)); up.rotate(r)
    for sg in (-1, 1):
        a = Vector((sg*.062, .034, .0045)); a.rotate(r); rr = Euler((0, 0, sg*math.radians(28))); rr.rotate(r)
        O.append(box('fl', (.148, .003, .002), Vector((x, y, z)) + a, mat('#b9b1aa'), 0, rr))
    O.append(cyl('seal', .014, .004, Vector((x, y, z)) + up, mat(RED, .5), r, bev=.001))
for e in [(-.82, .12, 24), (-1.12, -.32, -12), (.62, .3, 40), (.78, .22, -20, .014, '#d9d4cf'), (.5, -.55, 10), (-.62, .72, -30)]: env(*e)
env(1.1, 1.0, 20, 1.066); env(.74, .8, -12, .366)
group.now = -1
prox = [cyl('p', .16, .9, (0, .05, .55), mat(BLK)), ball('p', .3, (0, .05, 1.35), mat(BLK)), box('p', (.36, .3, .1), (0, 0, .05), mat(BLK), .04)]
light(.82, 165, (-3.6, -3.6, 4.6), (.1, .4, .3), 3.0)
floor = quad('floor', 7, 6, (0, 0, 0), mat('#ffffff'), (-math.pi/2, 0, 0))
if PREVIEW:
    camera((0, -7, 2.6), (.3, .2, .75), 25); s.render.resolution_x, s.render.resolution_y = 1100, 700; s.cycles.samples = 16; s.cycles.use_denoising = True
    s.render.filepath = '/tmp/w/b/boxes.png'; bpy.ops.render.render(write_still=True); sys.exit()
apply_mods(O); tag(O)
o = join(O, 'boxes'); N = 28; T = sys.argv[-1] + '/'
if 'geo' in sys.argv: bake = lambda x, *_, margin=.004, **k: unwrap(x, margin) if x is o else None
bake(o, 2048, T + 'boxes.png', N); bake(floor, 512, T + 'bfloor1.png', N*4, False)
for x in [o, *prox]: x.hide_render = True
bake(floor, 512, T + 'bfloor0.png', N*4, False)
o.hide_render = False
for x in prox: bpy.data.objects.remove(x)
for x in bpy.data.objects:
    if x.type == 'MESH': x.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); floor.select_set(True)
bpy.ops.export_scene.gltf(filepath=T + 'boxes.glb', use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)

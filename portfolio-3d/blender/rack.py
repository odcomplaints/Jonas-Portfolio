"""Kleiderstange mit T-Shirts. Aufruf: python rack.py <Zielordner> [geo]
Neues Shirt: freigestelltes Foto (PNG mit Transparenz, Vorderseite) nach blender/shirts/ legen, unten in SHIRTS
eintragen, dann pack.py laufen lassen und den Text in src/content.js ergänzen."""
import sys, os, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from kit import *
from kit import _fin
import bmesh, cv2, numpy as np
from mathutils.geometry import delaunay_2d_cdt
SHIRTS = ['npm-run-dev']
SLOTS = [1.8, 2.42, 2.12]          # Plätze auf der Stange, links nach rechts gefüllt
WALL, RAIL_Z, RAIL_Y = 1.32, 2.56, 1.32 - .2
WIDTH = .78                        # Breite eines Shirts im Zimmer
T, GEO = sys.argv[1] + '/', 'geo' in sys.argv
os.makedirs(T, exist_ok=True); reset()
BLK, RED, CLOTH = '#1d1c1e', '#e5322d', (0x24, 0x22, 0x27)

def cloth(name, slot):
    """Baut aus dem Umriss des Fotos eine gewölbte Vorder- und Rückseite mit Falten."""
    im = cv2.imread(f'{H}/shirts/{name}.png', cv2.IMREAD_UNCHANGED); a = (im[..., 3] > 127).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a); k = 1 + st[1:, 4].argmax(); a = (lab == k).astype(np.uint8)
    x0, y0, w, h = st[k][:4]; a = cv2.copyMakeBorder(a[y0:y0 + h, x0:x0 + w], 2, 2, 2, 2, cv2.BORDER_CONSTANT); rgb = cv2.copyMakeBorder(im[y0:y0 + h, x0:x0 + w, :3], 2, 2, 2, 2, cv2.BORDER_REPLICATE)
    h, w = a.shape; k = WIDTH / w
    # Foto als Stofftextur: ganz schwarze Stellen auf Stoffgrau anheben, außerhalb des Umrisses auffüllen
    inner = cv2.erode(a, np.ones((5, 5), np.uint8)); tex = np.maximum(rgb, np.array(CLOTH[::-1], np.uint8)); tex[inner == 0] = CLOTH[::-1]
    cv2.imwrite(f'{T}{name}.png', cv2.resize(tex, (1024, 1024), interpolation=cv2.INTER_CUBIC))
    c = max(cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0].astype(np.float32)
    s = 3; c = np.stack([np.convolve(np.r_[c[-s:, i], c[:, i], c[:s, i]], np.ones(2 * s + 1) / (2 * s + 1), 'valid') for i in (0, 1)], 1)[::7]
    d = cv2.distanceTransform(a, cv2.DIST_L2, 5); step = 15
    pts = [(x, y) for j, y in enumerate(np.arange(step, h, step * .87)) for x in np.arange(step * (.5 if j % 2 else 1), w, step) if d[int(y), int(x)] > step * .55]
    V = [Vector((float(p[0]), float(p[1]))) for p in c] + [Vector((float(p[0]), float(p[1]))) for p in pts]; m = len(c)
    vs, _, fs, *_ = delaunay_2d_cdt(V, [(i, (i + 1) % m) for i in range(m)], [], 1, 1e-4)
    def depth(x, y):
        q = d[min(h - 1, max(0, int(y))), min(w - 1, max(0, int(x)))]; b = 1 - math.exp(-q / 34); u, v = x / w - .5, y / h
        body = max(0, 1 - abs(u) / .33) ** .5; fold = (math.sin(u * 27 + math.sin(v * 5) * 1.3) * .5 + math.sin(u * 49 - v * 4 + 1) * .28) * (max(0, v - .25) * 1.15) * body
        drape = math.sin((abs(u) * 1.6 + v) * 19) * .35 * max(0, abs(u) - .24) * 3
        neck = math.exp(-(((u - .012) / .085) ** 2 + ((v - .055) / .085) ** 2) ** 2)   # Kragenöffnung liegt weiter hinten
        return b * (.052 + .017 * fold + .012 * drape) - neck * .075 * b
    X, Z = SLOTS[slot], RAIL_Z - .1; out = []
    for side in ('front', 'back'):
        me = bpy.data.meshes.new(side); co = []
        for p in vs:
            z = depth(p.x, p.y) if side == 'front' else -.8 * depth(p.x, h * .5) * (1 if d[min(h-1, int(p.y)), min(w-1, int(p.x))] > 6 else 0)
            if side == 'back': z = -.036 * (1 - math.exp(-d[min(h-1, int(p.y)), min(w-1, int(p.x))] / 34))
            co.append((X + (p.x - w / 2) * k, RAIL_Y - z, Z - p.y * k))
        f = [list(t) for t in fs]; me.from_pydata(co, [], f); me.update()
        want = -1 if side == 'front' else 1
        bm = bmesh.new(); bm.from_mesh(me)
        for t in bm.faces:
            t.normal_update()
            if t.normal.y * want < 0: t.normal_flip()
        uv = bm.loops.layers.uv.new('UVMap'); bm.verts.ensure_lookup_table()
        for t in bm.faces:
            for l in t.loops: p = vs[l.vert.index]; l[uv].uv = (p.x / w, 1 - p.y / h)
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(side, me); bpy.context.collection.objects.link(o); out.append(o)
    front, back = out; mt = bpy.data.materials.new(name); mt.use_nodes = True; nt = mt.node_tree
    n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{T}{name}.png'); nt.links.new(n.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95
    _fin(front, f'shirt{slot}_front', mt); _fin(back, f'shirt{slot}_back', mat('#242227', .95))
    # Kleiderbügel: Haken über der Stange, Schultern im Shirt
    top = Z - .035 * WIDTH / .78; hang = [tube('hook', [(X, RAIL_Y + .03, RAIL_Z - .005), (X, RAIL_Y + .012, RAIL_Z + .03), (X, RAIL_Y - .025, RAIL_Z + .012), (X, RAIL_Y - .012, RAIL_Z - .04), (X, RAIL_Y, RAIL_Z - .075), (X, RAIL_Y, top)], .0055, mat('#8f8a88', .35)),
      tube('arms', [(X - .2, RAIL_Y, top - .085), (X - .06, RAIL_Y, top - .03), (X, RAIL_Y, top), (X + .06, RAIL_Y, top - .03), (X + .2, RAIL_Y, top - .085)], .012, mat(RED, .45))]
    return front, back, hang

group('rail'); L = []
x0, x1 = 1.36, 2.78
L.append(tube('bar', [(x0, RAIL_Y, RAIL_Z), ((x0 + x1) / 2, RAIL_Y, RAIL_Z), (x1, RAIL_Y, RAIL_Z)], .014, mat(BLK, .45)))
for x in (x0 + .1, x1 - .1):
    L.append(tube('arm', [(x, WALL - .01, RAIL_Z), (x, (WALL + RAIL_Y) / 2, RAIL_Z), (x, RAIL_Y, RAIL_Z)], .012, mat(BLK, .45))); L.append(cyl('flange', .045, .016, (x, WALL - .008, RAIL_Z), mat(BLK, .45), (math.pi / 2, 0, 0)))
for x in (x0, x1): L.append(ball('cap', .02, (x, RAIL_Y, RAIL_Z), mat(RED, .45)))
S = []
for i, n in enumerate(SHIRTS): group(f'shirt{i}'); S.append(cloth(n, i))
group.now = -1
sh = quad('shade', 2.2, 1.7, (2.06, WALL, 2.1), mat('#ffffff')); other = quad('fl', 9, 6, (2, -1.68, 0), mat('#ffffff'), (-math.pi/2, 0, 0))
light(.82, 165, (-3.6, -3.6, 4.6), (.1, .6, .6), 3.0)
hangers = [h for s in S for h in s[2]]; apply_mods(L + hangers); tag(L + hangers + [o for s in S for o in s[:2]])
rail = join(L, 'rail'); parts = [rail]
for i, (f, b, h) in enumerate(S): parts += [f, join([b, *h], f'shirt{i}_back')]
for o in parts:
    if o.name.endswith('front'):
        if not GEO: bake(o, 1024, f'{T}{SHIRTS[int(o.name[5])]}-lit.png', 64, False)
    elif GEO: unwrap(o)
    else: bake(o, 512, T + o.name + '.png', 64)
if not GEO:
    bake(sh, 512, T + 'shade1.png', 90, False)
    for o in parts: o.hide_render = True
    bake(sh, 512, T + 'shade0.png', 90, False)
bpy.ops.object.select_all(action='DESELECT')
for o in [*parts, sh]: o.hide_render = False; o.data.materials.clear(); o.select_set(True)
bpy.ops.export_scene.gltf(filepath=T + 'rack.glb', use_selection=True, export_materials='NONE', export_yup=True, export_normals=False, export_attributes=True)

"""Titelbilder für zwei Projekte: das Kryptographie-Projekt (Chiffrierscheibe) und der Private Messenger Server (Schloss aus Pixeln).

Aufruf: python blender/covers.py ZIELORDNER [cipher|messenger] [samples]
"""
import math, random, sys
import bpy

OUT, WHICH, SAMPLES = sys.argv[1], (sys.argv + ['', 'cipher'])[2] or 'cipher', int(sys.argv[3]) if len(sys.argv) > 3 else 96


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def material(name, color, rough=.5, glow=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough
    if glow: b.inputs['Emission Color'].default_value = lin(color); b.inputs['Emission Strength'].default_value = glow
    return m


def prism(points, z0, z1, mat, bevel=.02, segments=4):
    """Umriss (gegen den Uhrzeigersinn) zu einem Körper mit runden Kanten hochziehen."""
    n = len(points); me = bpy.data.meshes.new('p')
    me.from_pydata([(x, y, z) for z in (z0, z1) for x, y in points], [], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); me.materials.append(mat)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = segments; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50)
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(40))
    return o


def scene(ground, cam, target, lens, w=1600, h=1000):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = SAMPLES; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = w, h
    s.view_settings.view_transform = 'Standard'; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = lin('#fff6f0'); s.world.node_tree.nodes['Background'].inputs[1].default_value = .55
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(material('ground', ground, .9))
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera = c; c.data.lens = lens; c.location = cam
    t = bpy.data.objects.new('t', None); s.collection.objects.link(t); t.location = target; k = c.constraints.new('TRACK_TO'); k.target = t
    for loc, size, power in (((-5, 5, 8), 4, 620), ((6, -3, 6), 6, 170)):
        l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); s.collection.objects.link(l); l.location = loc; l.data.size = size; l.data.energy = power; k = l.constraints.new('TRACK_TO'); k.target = t


def render(name):
    bpy.context.scene.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)


def cipher():
    """Ringe aus Bogenstücken, jeder um einen anderen Schritt verdreht. Nur an einer Stelle liegen die roten Stücke in einer Reihe."""
    scene('#ddd6cf', (-1.2, -6.4, 7.6), (.35, .1, 0), 46); r = random.Random(12)
    light, mid, black, red = material('light', '#f1ece6', .55), material('mid', '#b9b1aa', .55), material('black', '#141315', .35), material('red', '#d9211c', .38)
    N, R0, STEP, W, KEY = 48, .62, .37, .3, math.radians(38)
    for ring in range(9):
        a = 0; ri = R0 + ring * STEP; ro = ri + W; gap = .045 / ri
        runs = [(-1, 2)] if ring % 2 == 0 else [(-2, 3)]; a = runs[0][1]  # das rote Stück liegt auf der Schlüsselachse
        while a < N + runs[0][0]:
            n = min(r.choice([1, 1, 2, 2, 3, 4, 6]), N + runs[0][0] - a); runs.append((a, a + n)); a += n
        for i, (p, q) in enumerate(runs):
            if i and r.random() < .1: continue
            mat = red if i == 0 else r.choices([light, mid, black], [6, 2, 3])[0]; h = .34 if i == 0 else r.choice([.1, .14, .2, .28])
            u, v = KEY + p * math.tau / N + gap, KEY + q * math.tau / N - gap; m = max(3, int((v - u) * ri * 9))
            arc = [u + (v - u) * k / m for k in range(m + 1)]
            prism([(math.cos(t) * ro, math.sin(t) * ro) for t in arc] + [(math.cos(t) * ri, math.sin(t) * ri) for t in arc[::-1]], 0, h, mat, .035)
    prism([(math.cos(t / 64 * math.tau) * .44, math.sin(t / 64 * math.tau) * .44) for t in range(64)], 0, .3, black, .05)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.2, location=(0, 0, .42), segments=64, ring_count=32); bpy.context.object.data.materials.append(red); bpy.ops.object.shade_smooth()
    render('kryptographie')


LOCK = ['...###...', '..##.##..', '..#...#..', '#########', '##o###o##', '####.####', '####.####', '#########', '.##...##.']


def messenger():
    """Sprechblase mit einem Schloss, das zugleich eine Spielfigur aus Pixeln ist."""
    scene('#d9211c', (-.75, -5.0, 8.3), (0, -.3, .25), 52)
    black, white, red = material('black', '#121113', .38), material('white', '#f4efe9', .45), material('red', '#e5251d', .4)
    W, H, K = 1.72, 1.46, .62; pts = []
    for cx, cy, a0 in ((W - K, H - K, 0), (-W + K, H - K, 90), (-W + K, -H + K, 180), (W - K, -H + K, 270)):
        for i in range(17):
            t = math.radians(a0 + i * 90 / 16); pts.append((cx + math.cos(t) * K, cy + math.sin(t) * K))
        if a0 == 180: pts += [(-W + K + .12, -H), (-W + .42, -H - .62), (-W + .5, -H - .66), (-W + K + .95, -H)]
    prism(pts, .12, .62, black, .13, 8); S = .25
    for y, row in enumerate(LOCK):
        for x, c in enumerate(row):
            if c == '.': continue
            px, py, e = (x - 4) * S, (4 - y) * S + .02, S * .455
            prism([(px - e, py - e), (px + e, py - e), (px + e, py + e), (px - e, py + e)], .5, .78, white if c == '#' else red, .035)
    render('private-messenger-server')


cipher() if WHICH == 'cipher' else messenger()

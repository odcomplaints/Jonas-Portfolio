"""Kleine Helfer zum Modellieren und Backen (Blender als Python-Modul)."""
import bpy, math
from mathutils import Vector

def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.view_settings.view_transform = 'Standard'
    return s

_m = {}
def mat(hexcol, rough=.75, emit=0):
    k = (hexcol, rough, emit)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(f'c{hexcol}_{rough}')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(hexcol)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = .25
    if emit:
        b.inputs['Emission Color'].default_value = lin(hexcol)
        b.inputs['Emission Strength'].default_value = emit
    _m[k] = m
    return m

GROUPS = []
def group(name):
    """Alles, was danach entsteht, gehört zu dieser Gruppe (poppt gemeinsam auf, reagiert gemeinsam)."""
    if name not in GROUPS: GROUPS.append(name)
    group.now = GROUPS.index(name)
group.now = -1

def tag(objs):
    """Schreibt die Gruppennummer an jeden Punkt. Den Drehpunkt berechnet die Seite selbst."""
    for o in objs:
        o.data.attributes.new('_GRP', 'FLOAT', 'POINT').data.foreach_set('value', [float(o['g'])] * len(o.data.vertices))

def apply_mods(objs):
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.context.view_layer.update()

def _fin(o, name, m, smooth=True):
    o['g'] = group.now
    o.name = name
    o.data.materials.clear()
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def box(name, size, loc, m, bev=.02, rot=(0, 0, 0), seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, min(size) * .49); b.segments = seg
        n = o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return _fin(o, name, m)

def cyl(name, r, h, loc, m, rot=(0, 0, 0), r2=None, bev=.008, v=32):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .7
        o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return _fin(o, name, m)

def ball(name, r, loc, m, scale=(1, 1, 1), rot=(0, 0, 0), seg=28):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, rotation=rot, segments=seg, ring_count=seg // 2)
    o = bpy.context.object; o.scale = scale
    return _fin(o, name, m)

def tube(name, pts, r, m, cyclic=False, res=3, u=8):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.resolution_u = u
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts):
        p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    s.use_cyclic_u = cyclic; c.use_fill_caps = True
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    return _fin(bpy.context.object, name, m)

def slab(name, outline, h, loc, m, bev=.01, rot=(0, 0, 0)):
    """Flache Form aus einem 2D-Umriss, nach oben extrudiert."""
    me = bpy.data.meshes.new(name); n = len(outline)
    vs = [(x, y, 0) for x, y in outline] + [(x, y, h) for x, y in outline]
    fs = [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .7
        o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return _fin(o, name, m)

def quad(name, w, h, loc, m, rot=(0, 0, 0)):
    """Bildfläche (XZ, Blick nach -Y) mit sauberer UV 0..1."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w/2, 0, -h/2), (w/2, 0, -h/2), (w/2, 0, h/2), (-w/2, 0, h/2)], [], [[0, 1, 2, 3]])
    uv = me.uv_layers.new(name='UVMap')
    for l, c in zip(uv.data, [(0, 0), (1, 0), (1, 1), (0, 1)]): l.uv = c
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    return _fin(o, name, m, False)

def light(strength=1.0, key=260, at=(-3, -4, 5), to=(0, .5, .5), size=3.2, col='#fff4ea'):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = lin('#ffffff'); bg.inputs[1].default_value = strength
    l = bpy.data.lights.new('key', 'AREA'); l.energy = key; l.size = size; l.color = lin(col)[:3]
    o = bpy.data.objects.new('key', l); bpy.context.collection.objects.link(o)
    o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()

def camera(at, to, fov):
    c = bpy.data.cameras.new('cam'); c.angle = math.radians(fov)
    o = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(o)
    o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def unwrap(o, margin=.004):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')

def bake(o, size, path, samples=96, uv=True, margin=.004):
    """Backt Farbe + Licht in eine Textur."""
    s = bpy.context.scene
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if uv: unwrap(o, margin)
    img = bpy.data.images.new(o.name, size, size, alpha=False, float_buffer=False)
    for sl in o.material_slots:
        nt = sl.material.node_tree
        n = nt.nodes.get('bk') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'bk'; n.image = img
        nt.nodes.active = n
    s.cycles.samples = samples; s.cycles.use_denoising = True
    s.render.bake.margin = 6
    b = s.render.bake; b.use_pass_glossy = False; b.use_pass_transmission = False
    bpy.ops.object.bake(type='COMBINED', pass_filter={'EMIT', 'DIRECT', 'INDIRECT', 'DIFFUSE'})
    img.filepath_raw = path; img.file_format = 'PNG'; img.save()
    return img

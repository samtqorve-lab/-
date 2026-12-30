import bpy, math, random, json, os, subprocess
from mathutils import Vector
random.seed(9)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .85
    return m
green = [mat(f'g{i}', c) for i, c in enumerate([(.05,.22,.04), (.11,.3,.05), (.22,.3,.06)])]
dug, bad, line = mat('dug', (.35,.2,.09)), mat('bad', (.7,.04,.02)), mat('line', (.95,.8,.05))

def box(loc, size, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.scale = size; o.data.materials.append(m); return o

tiles = []
for i in range(16):
    for j in range(16):
        t = box((i-7.5, j-7.5, 0), (.96, .96, 1), random.choice(green))
        tree = None
        if random.random() < .3:
            bpy.ops.mesh.primitive_cone_add(radius1=.28, depth=.8, location=(i-7.5, j-7.5, .9))
            tree = bpy.context.object; tree.data.materials.append(green[0])
        tiles.append((i, j, t, tree, t.data.materials[0]))
box((2, 0, .62), (.14, 16, .14), line)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
cam.location = (9, -20, 22)
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 23; sc.camera = cam
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3; sun.rotation_euler = (math.radians(40), math.radians(25), 0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (.3,.45,.7,1); bg.inputs['Strength'].default_value = .7
r = sc.render
r.engine = 'CYCLES'; sc.cycles.samples = 16
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 560, 100
r.image_settings.file_format = 'WEBP'; r.image_settings.quality = 80
os.makedirs('media/anim', exist_ok=True)
files = []
for f in range(24):
    rad = 1.5 + f * .2
    for i, j, t, tree, m in tiles:
        d = math.hypot(i - 6, j - 8)
        inside = d < rad
        t.data.materials[0] = (bad if i > 9 else dug) if inside else m
        t.location.z = -min(1.2, (rad - d) * .35) if inside else 0
        if tree:
            tree.hide_render = inside
    p = f'media/anim/ch{f:02d}.webp'
    r.filepath = os.path.abspath(p)
    bpy.ops.render.render(write_still=True)
    files.append(p)
subprocess.run(['git', 'add', *files], check=True)

p = 'patches/manifest.json'
j = json.load(open(p, encoding='utf-8'))
if not any(s['id'] == 'preschange' for s in j['scripts']):
    j['scripts'].append({'file': 'pres-change.js', 'id': 'preschange'})
    json.dump(j, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

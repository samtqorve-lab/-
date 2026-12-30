import bpy, math, random, json, os, subprocess
from mathutils import Vector
random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
T30 = math.tan(math.radians(30))

def mat(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = 0.8
    return m

rock, soil = mat('rock', (.12,.11,.1)), mat('soil', (.28,.13,.05))
water, leaf = mat('water', (.02,.25,.8)), mat('leaf', (.03,.22,.04))

def link(o, m):
    o.data.materials.append(m); return o

def prism(name, pts, depth, y, m):
    n = len(pts)
    v = [(x, y, z) for x, z in pts] + [(x, y + depth, z) for x, z in pts]
    f = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]
    f += [(i, i+n, (i+1) % n + n, (i+1) % n) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    return link(o, m)

def h(x): return x * T30
def band(a, b, lo, hi): return [(a, h(a)+lo), (b, h(b)+lo), (b, h(b)+hi), (a, h(a)+hi)]

prism('bed', [(-6,-4.5), (6,-4.5), (6,h(6)), (-6,h(-6))], 4, 0, rock)
prism('top', band(3, 6, 0, 1.2), 4, 0, soil)
prism('toe', band(-6, -3, 0, 1.2), 4, 0, soil)
block = [prism('block', band(-3, 3, .02, 1.2), 4, 0, soil)]
for i in range(14):
    x, y = random.uniform(-2.6, 2.6), random.uniform(.4, 3.6)
    bpy.ops.mesh.primitive_cone_add(radius1=.28, depth=.9, location=(x, y, h(x)+1.65))
    block.append(link(bpy.context.object, leaf))
wet = prism('wet', band(-2.98, 2.98, .03, 1.03), .05, -.06, water)
base = {o.name: o.location.copy() for o in block + [wet]}

drops = []
for i in range(90):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=.05)
    o = link(bpy.context.object, water); o.scale.z = 3
    drops.append((o, random.uniform(-6, 6), random.uniform(0, 4), random.random(), random.random()))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
cam.location = (5, -18, 7)
cam.rotation_euler = (Vector((0, 1, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 15; sc.camera = cam
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3; sun.rotation_euler = (math.radians(45), math.radians(20), 0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (.35,.5,.75,1); bg.inputs['Strength'].default_value = .8

r = sc.render
r.engine = 'CYCLES'; sc.cycles.samples = 24
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 450, 100
r.image_settings.file_format = 'WEBP'; r.image_settings.quality = 80
os.makedirs('media/anim', exist_ok=True)
files = []
for f in range(24):
    m = f / 23
    slip = max(0, m - .392) ** 1.5 * 5
    d = Vector((-math.cos(math.radians(30)), 0, -math.sin(math.radians(30)))) * slip
    for o in block + [wet]:
        o.location = base[o.name] + d
    for i, v in enumerate(wet.data.vertices):
        v.co.z = h(v.co.x) + .03 + (max(.02, m) if i % 4 in (2, 3) else 0)
    wet.data.update()
    for o, x, y, p, q in drops:
        o.location = (x, y, h(x) + 1.5 + (1 - (p + f * .17) % 1) * 5)
        o.hide_render = q > m + .15
    path = f'media/anim/ls{f:02d}.webp'
    r.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)
    files.append(path)
subprocess.run(['git', 'add', *files], check=True)

p = 'patches/manifest.json'
j = json.load(open(p, encoding='utf-8'))
if not any(s['id'] == 'presslide' for s in j['scripts']):
    j['scripts'].append({'file': 'pres-slide.js', 'id': 'presslide'})
    json.dump(j, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

import bpy, math, random, json, os, subprocess
from mathutils import Vector
random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .8
    return m
soil, dot = mat('soil', (.3,.18,.08)), mat('dot', (.05,.8,.9))
col, body, red = mat('col', (.9,.45,.05)), mat('body', (.02,.02,.02)), mat('red', (.7,.03,.02))
ground = mat('ground', (.12,.11,.09))

def z(x, y): return max(0, 3.2 * (1 - math.hypot(x, y * 1.2) / 4.3)) + (math.sin(x*3) * math.cos(y*4)) * .06

def mesh(name, v, f, m):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(m); return o

def cube(loc, scale, m, parent=None):
    x, y, h = [s / 2 for s in scale]
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-h, h)]
    o = mesh('c', v, [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)], m)
    o.location = loc; o.parent = parent; return o

n = 60
xs = [-6 + 12 * i / n for i in range(n + 1)]
v = [(x, y, z(x, y)) for x in xs for y in xs]
F = [(i*(n+1)+j, (i+1)*(n+1)+j, (i+1)*(n+1)+j+1, i*(n+1)+j+1) for i in range(n) for j in range(n)]
surf = mesh('surf', v, F, soil)
base = cube((0, 0, -.2), (12, 12, .2), ground)

path = []
for k, y in enumerate((-4.5, -1.5, 1.5, 4.5)):
    a, b = (-5, 5) if k % 2 == 0 else (5, -5)
    path += [(a + (b - a) * i / 3, y, 5.2) for i in range(4)]
drone = bpy.data.objects.new('drone', None); sc.collection.objects.link(drone)
cube((0,0,0), (.6,.4,.2), body, drone)
for a in (-.5, .5):
    for b in (-.5, .5):
        cube((a, b, .1), (.55,.55,.04), red, drone)
beam = [mesh('beam', [(0,0,0)]*2, [], body)]
pyr = mesh('fov', [(0,0,0),(-1.5,-1.1,-3.4),(1.5,-1.1,-3.4),(1.5,1.1,-3.4),(-1.5,1.1,-3.4)], [], dot)
for a, b in ((0,1),(0,2),(0,3),(0,4),(1,2),(2,3),(3,4),(4,1)):
    p, q = Vector(pyr.data.vertices[a].co), Vector(pyr.data.vertices[b].co)
    e = cube((p + q) / 2, (.035, .035, (q - p).length), dot, drone)
    e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = (q - p).to_track_quat('Z', 'Y')

pts = []
for k, (px, py, _) in enumerate(path):
    for i in range(55):
        x, y = px + random.uniform(-1.6, 1.6), py + random.uniform(-1.5, 1.5)
        if abs(x) < 6 and abs(y) < 6:
            pts.append((k, cube((x, y, z(x, y) + .07), (.09,.09,.09), dot)))
cols = []
s = .5
for i in range(-9, 9):
    for j in range(-9, 9):
        x, y = (i + .5) * s, (j + .5) * s
        h = z(x, y)
        if h > .15:
            cols.append((h, cube((x, y, h / 2), (s*.86, s*.86, h), col)))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
cam.location = (12, -17, 14)
cam.rotation_euler = (Vector((0, 0, 1.6)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 17; sc.camera = cam
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3; sun.rotation_euler = (math.radians(40), math.radians(25), 0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (.3,.45,.7,1); bg.inputs['Strength'].default_value = .7
r = sc.render
r.engine = 'CYCLES'; sc.cycles.samples = 16
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 500, 100
r.image_settings.file_format = 'WEBP'; r.image_settings.quality = 80
os.makedirs('media/anim', exist_ok=True)
files = []
for f in range(24):
    k = min(f, 15)
    drone.location = path[k]
    for o in [drone, *drone.children]:
        o.hide_render = f > 15
    for i, o in pts:
        o.hide_render = i > k or f > 17
    for _, o in cols:
        o.hide_render = f < 18
        o.scale.z = min(1, (f - 17) / 6) if f >= 18 else 1
        o.location.z = o.scale.z * _ / 2
    surf.hide_render = f >= 18
    p = f'media/anim/dr{f:02d}.webp'
    r.filepath = os.path.abspath(p)
    bpy.ops.render.render(write_still=True)
    files.append(p)
subprocess.run(['git', 'add', *files], check=True)

p = 'patches/manifest.json'
j = json.load(open(p, encoding='utf-8'))
if not any(s['id'] == 'presdrone' for s in j['scripts']):
    j['scripts'].append({'file': 'pres-drone.js', 'id': 'presdrone'})
    json.dump(j, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

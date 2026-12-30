import bpy, math, colorsys, json, os, subprocess
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def emit(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Specular IOR Level'].default_value = 0
    b.inputs['Emission Color'].default_value = (*col, 1)
    b.inputs['Emission Strength'].default_value = 1
    return m

def box(x, y, z, sx, sy, sz, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m); return o

# (center nm, depth, width)
MIN = [[(2165,.18,20),(2205,.32,22)], [(2170,.35,30)], [(2340,.32,35)]]
def refl(k, l): return .75 - sum(d*math.exp(-((l-c)/w)**2) for c, d, w in MIN[k])
def zone(i, j):
    if (i-2)**2 + (j-7)**2 < 7: return 0
    if (i-7)**2 + (j-6)**2 < 6: return 1
    if (i-5)**2 + (j-2)**2 < 7: return 2
    return -1

tiles = []
for i in range(10):
    for j in range(10):
        m = emit(f't{i}_{j}', (0, 0, 0))
        tiles.append((box(i-4.5, j-4.5, 0, .94, .94, .12, m), m, zone(i, j)))
slabs = [box(0, 0, n*.2, 10, 10, .14, emit(f's{n}', colorsys.hsv_to_rgb(.75*(1-n/23), .7, .6))) for n in range(24)]

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
cam.location = (14, -18, 17)
cam.rotation_euler = (Vector((0, 0, 2.2)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 19; sc.camera = cam
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (.006, .01, .025, 1); bg.inputs['Strength'].default_value = 1
sc.view_settings.view_transform = 'Standard'
r = sc.render
r.engine = 'CYCLES'; sc.cycles.samples = 12
r.resolution_x, r.resolution_y, r.resolution_percentage = 640, 520, 100
r.image_settings.file_format = 'WEBP'; r.image_settings.quality = 85
os.makedirs('media/anim', exist_ok=True)
files = []
for f in range(24):
    l = 2000 + f * 450 / 23
    for n, s in enumerate(slabs):
        s.hide_render = n >= f
    for o, m, k in tiles:
        o.location.z = f * .2
        v = .75 if k < 0 else refl(k, l)
        g = max(0, (v - .35) / .4) ** 1.6 * .85 + .02
        m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (g, g, g, 1)
    path = f'media/anim/hy{f:02d}.webp'
    r.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)
    files.append(path)
subprocess.run(['git', 'add', *files], check=True)

p = 'patches/manifest.json'
j = json.load(open(p, encoding='utf-8'))
if not any(s['id'] == 'preshyper' for s in j['scripts']):
    j['scripts'].append({'file': 'pres-hyper.js', 'id': 'preshyper'})
    json.dump(j, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

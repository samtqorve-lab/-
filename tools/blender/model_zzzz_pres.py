"""Looping 3D scenes for the four presentations, written to media/view{0..3}.webp."""
import bpy, bmesh, math, random, sys, os, re, base64, glob, subprocess
from mathutils import Vector, Euler, noise

N = 36

def driver():
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pillow'])
    s = open(glob.glob('*.html')[0], encoding='utf8').read()
    m = re.findall(r'data:image/jpeg;base64,([A-Za-z0-9+/=]{50000,})', s)
    if m: open('/tmp/earth.jpg', 'wb').write(base64.b64decode(m[0]))
    os.makedirs('media', exist_ok=True)
    for i in [k for k in range(4) if not os.path.exists(f'media/view{k}.webp')]:
        subprocess.check_call([sys.executable, os.path.abspath(__file__), str(i)])
        subprocess.run(['git', 'add', f'media/view{i}.webp'], check=True)

def mat(color, rough=.5, metal=0., emit=0., alpha=1., bump=0., scale=8., var=0.):
    m = bpy.data.materials.new('m'); m.use_nodes = True
    nt = m.node_tree; I = nt.nodes['Principled BSDF'].inputs
    I['Base Color'].default_value = (*color, 1); I['Roughness'].default_value = rough
    I['Metallic'].default_value = metal; I['Alpha'].default_value = alpha
    if emit:
        I['Emission Color'].default_value = (*color, 1); I['Emission Strength'].default_value = emit
    if bump or var:
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        if var:
            r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
            e[0].position, e[1].position = .35, .65
            e[0].color = (*[c * (1 - var) for c in color], 1); e[1].color = (*[min(1, c * (1 + var)) for c in color], 1)
            nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], I['Base Color'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = .08
            nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], I['Normal'])
    return m

def link(name, data, parent=None):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); o.parent = parent
    return o

def obj(bm, m, parent=None, smooth=False):
    me = bpy.data.meshes.new('o'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(m)
    return link('o', me, parent)

def box(size, pos, m, parent=None, bev=.02):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=2, affect='EDGES')
    o = obj(bm, m, parent); o.location = pos; return o

def ball(r, pos, m, scale=(1, 1, 1), seg=48, parent=None):
    bm = bmesh.new()
    bm.loops.layers.uv.new('UVMap')
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r, calc_uvs=True)
    o = obj(bm, m, parent, True); o.location = pos; o.scale = scale; return o

def cyl(r1, r2, d, pos, m, parent=None, rot=(0, 0, 0), seg=24, caps=True):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=caps, segments=seg, radius1=r1, radius2=r2, depth=d)
    o = obj(bm, m, parent, True); o.location = pos; o.rotation_euler = rot; return o

def line(a, b, r, m, parent=None):
    a, b = Vector(a), Vector(b); d = b - a
    o = cyl(r, r, d.length, (a + b) / 2, m, parent, seg=8)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o

def ring(R, r, m):
    cu = bpy.data.curves.new('r', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r
    sp = cu.splines.new('POLY'); sp.points.add(63); sp.use_cyclic_u = True
    for i, p in enumerate(sp.points):
        a = i * math.tau / 64; p.co = (R * math.cos(a), R * math.sin(a), 0, 1)
    cu.materials.append(m); return link('r', cu)

def satellite(s):
    root = link('sat', None)
    gold = mat((.8, .5, .12), .3, 1, bump=.6, scale=14); blue = mat((.01, .03, .18), .18, .8)
    silver = mat((.7, .72, .75), .3, 1)
    box((.5 * s, .5 * s, .6 * s), (0, 0, 0), gold, root, .03 * s)
    for side in (-1, 1):
        line((0, 0, 0), (side * .5 * s, 0, 0), .025 * s, silver, root)
        for i in range(3):
            box((.34 * s, .55 * s, .025 * s), (side * (.55 + .36 * i) * s, 0, 0), blue, root, .004)
    cyl(.26 * s, .08 * s, .12 * s, (0, 0, -.38 * s), silver, root)
    return root

def orbit_scene():
    em = mat((.05, .18, .4), .6)
    if os.path.exists('/tmp/earth.jpg'):
        nt = em.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load('/tmp/earth.jpg')
        nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    earth = ball(2, (0, 0, 0), em, seg=96)
    ball(2.05, (0, 0, 0), mat((.2, .5, 1), 1, emit=.5, alpha=.07), seg=96)
    tilt = Euler((.35, .25, 0))
    ring(3, .006, mat((.3, .8, 1), emit=1.5)).rotation_euler = tilt
    sat = satellite(.55)
    beam = cyl(.35, .02, .8, (0, 0, 0), mat((.2, .9, 1), emit=2, alpha=.18), caps=False)
    camera((0, -10, 2.2), (0, 0, 0), 55)
    def update(t):
        earth.rotation_euler.z = 1.5 + t * .5
        a = -math.pi * .95 + t * math.pi * .9
        p = Vector((3 * math.cos(a), 3 * math.sin(a), 0)); p.rotate(tilt)
        d = -p.normalized()
        sat.location = p; sat.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        beam.location = p + d * .65; beam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    return update

def soil_scene():
    for top, th, col in ((0, .7, (.62, .38, .14)), (-.7, .6, (.3, .2, .12)), (-1.3, .5, (.32, .08, .04)), (-1.8, .9, (.1, .11, .13))):
        box((7, 3, th), (0, 0, top - th / 2), mat(col, .95, bump=1, scale=9, var=.45), bev=.015)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=140, y_segments=60, size=1)
    for v in bm.verts:
        x, y = v.co.x * 3.5, v.co.y * 1.5
        v.co = (x, y, .02 + .22 * abs(math.sin(x * 1.6 + y * .9)) + .08 * noise.noise(Vector((x * 2, y * 2, 0))))
    obj(bm, mat((.72, .45, .17), .9, bump=.5, scale=40), smooth=True)
    ball(.6, (.7, -1.46, -.75), mat((.03, .12, .2), .4, bump=.4, scale=20, var=.5), (1.5, .12, .5))
    stones = [mat((v, v * .9, v * .75), .8) for v in (.15, .25, .4)]
    for _ in range(260):
        ball(random.uniform(.015, .05), (random.uniform(-3.4, 3.4), -1.5, random.uniform(-1.75, -.75)), random.choice(stones), seg=8)
    sat = satellite(.6); sat.location = (-1.6, 0, 1.25)
    waves = [(ring(.5, .025, mat(c, emit=4)), depth, k) for k, (c, depth) in
             enumerate((((.1, .5, 1), .25), ((.2, 1, .3), .7), ((1, .2, .05), 1.6)))]
    camera((2.6, -9.5, 2.4), (0, 0, -.35), 50)
    def update(t):
        sat.location.x = -1.8 + .5 * math.sin(t * math.tau)
        for o, depth, k in waves:
            u = (t * 2 + k / 3) % 1
            o.location = (sat.location.x + k * 1.5, -1.55, 1.6 - u * (1.6 + depth)); o.scale = (.3 + u, .3 + u, 1)
            o.rotation_euler.x = .25
    return update

def mine_scene():
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=220, y_segments=220, size=5)
    for v in bm.verts:
        x, y = v.co.x, v.co.y
        r = math.hypot(x * .85, y) + .15 * noise.noise(Vector((x, y, 0)))
        h = min(0, max(-1.9, (math.floor(r / .45) - 7) * .32))
        if r > 3.6: h = .5 * max(0, noise.noise(Vector((x * .5, y * .5, 2)))) * (r - 3.6)
        v.co.z = h + .05 * noise.noise(Vector((x * 5, y * 5, 1)))
    obj(bm, mat((.3, .19, .11), .95, bump=1, scale=5, var=.6))
    yellow = mat((.9, .55, .02), .35, .3); black = mat((.01, .01, .01), .8)
    trucks = []
    for k in range(3):
        e = link('truck', None)
        box((.34, .2, .14), (0, 0, .15), yellow, e); box((.12, .18, .12), (.24, 0, .14), yellow, e)
        for x in (-.1, .2):
            for y in (-.11, .11): cyl(.065, .065, .05, (x, y, .06), black, e, (math.pi / 2, 0, 0))
        trucks.append(e)
    drone = link('drone', None)
    grey = mat((.6, .62, .65), .3, .8); beam = mat((.2, .9, 1), emit=3); rotor = mat((.5, .5, .5), alpha=.25)
    box((.3, .3, .1), (0, 0, 0), grey, drone)
    for x in (-.3, .3):
        for y in (-.3, .3):
            line((0, 0, 0), (x, y, 0), .022, black, drone); cyl(.17, .17, .008, (x, y, .05), rotor, drone)
    for x in (-.75, .75):
        for y in (-.55, .55): line((0, 0, -.1), (x, y, -1.7), .006, beam, drone)
    for i in range(16):
        a = i * math.tau / 16; box((.14, .1, .04), (2.6 * math.cos(a), 2.6 * math.sin(a), 1.35), beam)
    camera((0, -10.5, 6.4), (0, 0, .05), 48)
    def update(t):
        a = t * math.tau
        drone.location = (2.6 * math.cos(a), 2.6 * math.sin(a), .75)
        for k, e in enumerate(trucks):
            b = a / 3 + k * math.tau / 3
            e.location = (1.95 * math.cos(b) / .85, 1.95 * math.sin(b), -.95); e.rotation_euler.z = b + math.pi / 2
    return update

def eye_scene():
    def cut(r, m):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=r)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.01 or v.co.x < -r * .86], context='VERTS')
        obj(bm, m, smooth=True)
    cut(1.6, mat((.85, .8, .76), .35, bump=.15, scale=12))
    cut(1.53, mat((.55, .09, .03), .6, bump=.4, scale=7, var=.6))
    ball(.72, (-1.22, 0, 0), mat((.55, .8, 1), .03, alpha=.22), (.75, 1, 1))
    lens = ball(.55, (-.9, 0, 0), mat((.9, .85, .5), .05, emit=.15, alpha=.45), (.48, 1, 1))
    iris = mat((.04, .22, .2), .5, bump=1, scale=25, var=.7)
    for z in (-1, 1): box((.09, .3, .42), (-1.17, .1, z * .53), iris)
    line((1.45, .1, -.35), (2.6, .1, -.85), .19, mat((.85, .65, .3), .6, bump=.6, scale=18))
    ball(.07, (1.52, 0, .02), mat((1, .75, .05), emit=2))
    dots = []
    for k, (z, col) in enumerate(((.3, (1, .12, .05)), (0, (.15, 1, .2)), (-.3, (.15, .35, 1)))):
        pts = [Vector((-3.6, -.1, z * 1.1)), Vector((-1.5, -.1, z)), Vector((-.9, -.1, z * .75)), Vector((1.5, -.1, 0))]
        m = mat(col, emit=3)
        for a, b in zip(pts, pts[1:]): line(a, b, .008, m)
        for j in range(4): dots.append((ball(.05, pts[0], m, seg=12), pts, (j + k / 3) / 4))
    camera((-.9, -8.2, 1.3), (-.35, 0, 0), 55)
    def update(t):
        lens.scale.x = .48 + .06 * math.sin(t * math.tau)
        for o, pts, off in dots:
            u = ((t + off) % 1) * 3; i = min(2, int(u)); o.location = pts[i].lerp(pts[i + 1], u - i)
    return update

def camera(pos, look, lens):
    c = bpy.data.cameras.new('cam'); c.lens = lens
    o = link('cam', c); bpy.context.scene.camera = o
    o.location = pos; o.rotation_euler = (Vector(look) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()

def render(i, only=None):
    from PIL import Image
    random.seed(4)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
    W.node_tree.nodes['Background'].inputs['Color'].default_value = (.004, .007, .018, 1) if i == 0 else (.05, .08, .14, 1)
    for energy, rot, color in ((3.5, (.8, .2, .6), (1, .96, .9)), (1.2, (1.2, -.3, -1.2), (.5, .65, 1))):
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = energy; l.color = color; l.angle = .05
        link('sun', l).rotation_euler = rot
    if i < 2:
        star = mat((1, 1, 1), emit=2)
        for _ in range(180):
            ball(.012, (random.uniform(-14, 14), 12, random.uniform(-8, 8)), star, seg=6)
    update = (orbit_scene, soil_scene, mine_scene, eye_scene)[i]()
    S.render.engine = 'CYCLES'
    S.cycles.samples = 24
    S.cycles.use_denoising = False
    S.render.resolution_x, S.render.resolution_y = 640, 360
    S.render.resolution_percentage = 100
    S.render.use_persistent_data = True
    frames = []
    for f in (range(N) if only is None else [only]):
        update(f / N)
        S.render.filepath = f'/tmp/s{i}_{f:03d}.png'
        bpy.ops.render.render(write_still=True)
        frames.append(Image.open(S.render.filepath).convert('RGB'))
    if only is None:
        frames[0].save(f'media/view{i}.webp', save_all=True, append_images=frames[1:], duration=100, loop=0, quality=76)

a = [x for x in sys.argv[1:] if x.isdigit()]
if os.path.basename(sys.argv[0]) == 'model_zzzz_pres.py' and a:
    render(int(a[0]))
elif __name__ == '<run_path>':
    driver()

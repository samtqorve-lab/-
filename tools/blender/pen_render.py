"""انیمیشن‌های Cycles ارائهٔ نفوذ به خاک. اجرا: python pen_render.py SCENE [--test]
فیزیک: ماسهٔ خشک ε'=3, ε''=0.03 → δp=λ√ε'/(2πε'') ؛ تابش 40° و شکست طبق اسنل."""
import os, sys, math, random, bpy
from mathutils import Vector
from PIL import Image

N, TEST = 36, '--test' in sys.argv
SC = sys.argv[1]
TI = math.radians(40)
TR = math.asin(math.sin(TI) / math.sqrt(3))

def mat(name, col, rough=.8, metal=0, emit=0, alpha=1, grain=0, scale=14):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    def put(k, v): b.inputs[k].default_value = v
    put('Base Color', (*col, 1)); put('Roughness', rough); put('Metallic', metal); put('Alpha', alpha)
    if emit: put('Emission Color', (*col, 1)); put('Emission Strength', emit)
    if grain:
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 9
        nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
        rn = nt.nodes.new('ShaderNodeValToRGB'); r = rn.color_ramp
        r.elements[0].position, r.elements[1].position = .35, .68
        r.elements[0].color = (*[c * .5 for c in col], 1); r.elements[1].color = (*[min(1, c * 1.35) for c in col], 1)
        nt.links.new(no.outputs['Fac'], rn.inputs['Fac'])
        nt.links.new(rn.outputs['Color'], b.inputs['Base Color'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = grain; bp.inputs['Distance'].default_value = .08
        nt.links.new(no.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def add(o, m):
    o.data.materials.append(m); return o
def box(size, loc, m, bevel=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.modifiers.new('b', 'BEVEL').width = bevel; return add(o, m)
def tube(pts, r, m):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, v in zip(s.points, pts): p.co = (*v, 1)
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); return add(o, m)

def terrain(w, y0, y1, m, height, n=140):
    V = [(-w/2 + w*i/n, y0 + (y1-y0)*j/n) for j in range(n+1) for i in range(n+1)]
    F = [(a, a+1, a+n+2, a+n+1) for j in range(n) for a in range(j*(n+1), j*(n+1)+n)]
    me = bpy.data.meshes.new('g'); me.from_pydata([(x, y, height(x, y)) for x, y in V], [], F)
    o = bpy.data.objects.new('g', me); bpy.context.scene.collection.objects.link(o)
    return add(o, m), V

def dunes(x, y):
    return .09*math.sin(2.1*x + 1.3*math.sin(1.7*y)) * min(1, y*1.5) + .015*math.sin(9*x+4*y) * min(1, y*3)

def satellite(p):
    gold = mat('au', (.75, .45, .1), .32, 1, grain=.6, scale=9)
    cell, alu = mat('pv', (.012, .025, .12), .18, .6), mat('al', (.6, .62, .65), .35, 1)
    x, y, z = p
    box((.45, .4, .5), p, gold)
    for s in (-1, 1):
        tube([(x, y, z), (x+s*1.25, y, z)], .02, alu)
        for k in range(3):
            box((.27, .025, .42), (x+s*(.45+k*.29), y, z), cell, .004)
    ant = box((1.2, .35, .05), (x+.1, y-.05, z-.34), alu); ant.rotation_euler.y = -TI

def wave(path, color, lam, amp=.11, r=.022):
    """قطار موج روی مسیر شکسته؛ path = [(شروع, پایان, نسبت طول موج, دامنهٔ اول, دامنهٔ آخر)]"""
    pts, s = [], 0
    for (a, b, lk, a0, a1) in path:
        a, b = Vector(a), Vector(b); d = b - a; L = d.length
        side = Vector((-d.z, 0, d.x)).normalized(); n = max(2, int(L/.015))
        for i in range(n):
            u = i/n; s += L/n/(lam*lk)
            pts.append((a + d*u, side, s, amp*(a0 + (a1-a0)*u)))
    m = mat('w', color, emit=4)
    cur = []
    def update(t):
        for o in cur: bpy.data.objects.remove(o)
        cur.clear(); head = (t*1.0) % 1 * len(pts)*1.35; run = []
        for i, (p, side, ph, a) in enumerate(pts):
            if head - len(pts)*.38 < i <= head:
                run.append(p + side*a*math.sin(math.tau*(ph - t*3)))
        if len(run) > 1: cur.append(tube(run, r, m))
    return update

def beam(x, color, lam, depth):
    """ماهواره → سطح → داخل خاک تا عمق نفوذ (توان e^-1 یعنی دامنهٔ میدان e^-0.5)"""
    y = -.06
    hit = (x, y, 0)
    top = (x - math.tan(TI)*2.4, y, 2.4)
    end = (x + math.tan(TR)*depth, y, -depth)
    return wave([(top, hit, 1, 1, 1), (hit, end, 1/math.sqrt(3), 1, .6)], color, lam)

def soil(x, w, col, depth=2.6, name='s'):
    return box((w, 2.2, depth), (x, 1.1, -depth/2 - .02), mat(name, col, .95, grain=.9))

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
sand, rock = (.55, .34, .14), (.13, .12, .12)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
bg = W.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.1, .18, .35, 1); bg.inputs['Strength'].default_value = .7
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.5; sun.angle = .02; sun.color = (1, .92, .8)
so = bpy.data.objects.new('sun', sun); S.collection.objects.link(so); so.rotation_euler = (.8, -.5, .3)
random.seed(7)
ups = []

def pebbles(x0, x1, z=0):
    m = mat('pb', (.25, .16, .08), .9, grain=1, scale=30)
    for _ in range(90):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(.012, .045),
            location=(random.uniform(x0, x1), random.uniform(.25, 2), z+.03))
        o = add(bpy.context.object, m); o.scale.z = .55

if SC == 'depth':   # C ، L ، P : عمق 0.5 ، 2.2 ، 6.3 متر (1 متر = 0.36 واحد)
    soil(0, 7.6, sand); terrain(7.6, 0, 2.2, mat('g', sand, .95, grain=1), dunes); pebbles(-3.7, 3.7)
    for x, col, lam, d in ((-2.2, (1, .12, .05), .18, .5), (-.1, (.1, 1, .3), .42, 2.2), (2.0, (.1, .55, 1), .9, 6.3)):
        ups.append(beam(x, col, lam, d*.36))
        tube([(x-.3, -.07, -d*.36), (x+.9, -.07, -d*.36)], .008, mat('m', col, emit=2))
    satellite((-2.9, .4, 2.55))
elif SC == 'wet':   # خاک خشک در برابر مرطوب
    for x, col, d in ((-1.85, sand, 2.0), (1.85, (.12, .065, .025), .25)):
        soil(x, 3.5, col, name=str(x)); terrain(3.5, 0, 2.2, mat('g', col, .9, grain=1), dunes)[0].location.x = x
        ups.append(beam(x-.2, (.1, 1, .3), .42, d))
    satellite((-3.0, .4, 2.55)); satellite((.7, .4, 2.55))
elif SC == 'sand':  # آبراههٔ مدفون زیر ماسه (SIR-A، 1981)
    ch = lambda x: -.55 - .65*math.exp(-((x-.5)/.75)**2)
    soil(0, 7.6, rock, 1.0).location.z = -1.75
    bed = mat('bed', (.22, .17, .13), .9, grain=1, scale=7)
    terrain(7.6, 0, 2.2, bed, lambda x, y: ch(x - .45*math.sin(2.4*y)))
    terrain(7.6, -.002, -.001, bed, lambda x, y: ch(x) if y < -.0015 else -1.3, 140)
    box((7.6, 2.2, 1.25), (0, 1.1, -.63), mat('cv', sand, 1, alpha=.3, grain=.5))
    terrain(7.6, 0, 2.2, mat('g', sand, .95, alpha=.55, grain=1), dunes)
    ups.append(beam(.15, (.1, 1, .3), .42, 1.15)); satellite((-2.6, .4, 2.55))
elif SC == 'insar': # نشست زمین در اثر برداشت آب
    box((7.6, 2.2, 1.2), (0, 1.1, -2.0), mat('r', rock, .9, grain=.8))
    box((7.6, 2.2, .9), (0, 1.1, -.95), mat('aq', (.03, .2, .45), .25, grain=.3, scale=5))
    ground, V = terrain(7.6, 0, 2.2, mat('g', (.3, .2, .08), .95, grain=1), lambda x, y: 0)
    sm = mat('sk', (.42, .25, .1), .95, grain=.8)
    me = bpy.data.meshes.new('sk'); n = 140; xs = [-3.8 + 7.6*i/n for i in range(n+1)]
    me.from_pydata([(x, 0, z) for z in (-.5, 0) for x in xs], [], [(i, i+1, i+n+2, i+n+1) for i in range(n)])
    skirt = bpy.data.objects.new('sk', me); S.collection.objects.link(skirt); add(skirt, sm)
    def sink(t):
        k = .5 - .5*math.cos(math.tau*t)
        for v, (x, y) in zip(ground.data.vertices, V):
            v.co.z = dunes(x, y)*.4 - .42*k*math.exp(-(x*x)/1.6)
        ground.data.update()
        for i, x in enumerate(xs): me.vertices[n+1+i].co.z = dunes(x, 0)*.4 - .42*k*math.exp(-(x*x)/1.6)
        me.update()
    ups.append(sink)
    tube([(0, -.05, .25), (0, -.05, -1.15)], .06, mat('p', (.5, .5, .55), .3, 1))
    ups.append(beam(0, (.1, .8, 1), .3, .02)); satellite((-2.6, .4, 2.55))
else:
    raise SystemExit('unknown scene')

cam = bpy.data.cameras.new('c'); cam.lens = 49
cam.dof.use_dof = True; cam.dof.focus_distance = 11; cam.dof.aperture_fstop = 1.4
co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
co.location = (1.4, -10.8, 3.0)
co.rotation_euler = (Vector((0, .3, .3)) - co.location).to_track_quat('-Z', 'Y').to_euler()
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
S.cycles.samples = 16 if TEST else 64; S.cycles.use_denoising = True; S.cycles.transparent_max_bounces = 16
S.render.resolution_x, S.render.resolution_y = (640, 480) if TEST else (960, 720)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
os.makedirs('media/pres', exist_ok=True)
frames = []
for f in ([26] if TEST else range(N)):
    for u in ups: u(f/N)
    S.render.filepath = f'/tmp/{SC}_{f:02d}.png'; bpy.ops.render.render(write_still=True)
    frames.append(Image.open(S.render.filepath).convert('RGB'))
if not TEST:
    frames[0].save(f'media/pres/{SC}.webp', save_all=True, append_images=frames[1:], duration=110, loop=0, quality=86, method=6)

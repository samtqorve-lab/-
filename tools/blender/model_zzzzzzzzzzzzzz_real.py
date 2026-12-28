"""Realistic chapter animations -> media/anim/real{n}.webp (missing only)."""
import sys, os, re, glob, math, random, base64, subprocess
IDS = (0, 1, 2)
SELF = 'tools/blender/model_zzzzzzzzzzzzzz_real.py'
N = 36

def render(C):
    import bpy
    from mathutils import Vector
    from PIL import Image
    random.seed(C + 1)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
    BG = W.node_tree.nodes['Background']
    def link(o): S.collection.objects.link(o); return o
    def mat(col, rough=.5, metal=0, emit=0, trans=0, ior=1.45, tex=None, bump=0, scale=8, alpha=1):
        m = bpy.data.materials.new('m'); m.use_nodes = True
        nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
        I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough
        I['Metallic'].default_value = metal; I['Alpha'].default_value = alpha
        I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior
        if emit:
            I['Emission Color'].default_value = (*col, 1); I['Emission Strength'].default_value = emit
        if tex:
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(tex)
            nt.links.new(t.outputs[0], I['Base Color'])
        if bump:
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8
            p = nt.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump
            nt.links.new(n.outputs['Fac'], p.inputs['Height']); nt.links.new(p.outputs[0], I['Normal'])
        return m
    def put(m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, smooth=False):
        o = bpy.context.object; o.location = loc; o.rotation_euler = rot; o.data.materials.append(m); o.parent = parent
        if smooth:
            for p in o.data.polygons: p.use_smooth = True
        return o
    def box(d, loc, m, parent=None, bev=.02):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object
        for v in o.data.vertices: v.co.x *= d[0]; v.co.y *= d[1]; v.co.z *= d[2]
        put(m, loc, parent=parent)
        if bev: o.modifiers.new('b', 'BEVEL').width = bev
        return o
    def ball(r, loc, m, seg=64, parent=None):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r); return put(m, loc, parent=parent, smooth=True)
    def rod(a, b, r, m, parent=None):
        a, b = Vector(a), Vector(b); d = b - a
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=16)
        return put(m, (a + b) / 2, d.to_track_quat('Z', 'Y').to_euler(), parent)
    def sun(rot, e):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = (1, .95, .88); l.angle = .02
        link(bpy.data.objects.new('s', l)).rotation_euler = rot
    def camera(pos, tgt, lens):
        c = bpy.data.cameras.new('c'); c.lens = lens; o = link(bpy.data.objects.new('c', c)); S.camera = o
        o.location = pos; o.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    def satellite(s):
        root = link(bpy.data.objects.new('sat', None)); root.scale = (s, s, s)
        gold = mat((.75, .45, .08), .32, 1, bump=.7, scale=9); silver = mat((.65, .67, .7), .3, 1)
        cell = mat((.008, .015, .09), .18, .6); black = mat((.01, .01, .012), .25)
        box((.55, .5, .65), (0, 0, 0), gold, root, .05)
        for side in (-1, 1):
            rod((0, 0, 0), (side * .55, 0, 0), .022, silver, root)
            for i in range(3):
                x = side * (.72 + .42 * i)
                box((.4, .025, .62), (x, 0, 0), silver, root, .005)
                for u in range(4):
                    for v in range(6):
                        box((.088, .012, .092), (x - .144 + .096 * u, -.02, -.25 + .1 * v), cell, root, .002)
        rod((0, 0, -.32), (0, 0, -.55), .16, black, root); rod((0, 0, -.55), (0, 0, -.57), .13, mat((.05, .2, .4), .02, 1), root)
        rod((.1, 0, .32), (.1, 0, .6), .012, silver, root); ball(.11, (.1, 0, .62), silver, 24, root).scale.z = .3
        return root
    def wave(a, b, col, amp, cycles, n=48):
        a, b = Vector(a), Vector(b); d = b - a; side = d.cross((0, 1, 0)).normalized()
        m = mat(col, emit=4); dots = [ball(.028, a, m, 8) for _ in range(n)]
        def upd(t):
            for i, o in enumerate(dots):
                u = i / (n - 1); o.location = a + d * u + side * amp * math.sin((u * cycles - t * 3) * math.tau)
        return upd

    if C == 0:  # Sun -> Earth -> satellite
        BG.inputs[0].default_value = (.0006, .0008, .002, 1)
        star = mat((.8, .86, 1), emit=1.5)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); first = put(star)
        for i in range(500):
            o = first if i == 0 else link(first.copy())
            o.location = Vector([random.gauss(0, 1) for _ in range(3)]).normalized() * 90; o.scale = (random.uniform(.02, .07),) * 3
        src = open(glob.glob('*.html')[0], encoding='utf8').read()
        open('/tmp/earth.jpg', 'wb').write(base64.b64decode(re.findall(r'data:image/jpeg;base64,([A-Za-z0-9+/=]{50000,})', src)[0]))
        earth = ball(3.2, (0, 0, -3.1), mat((1, 1, 1), .7, tex='/tmp/earth.jpg'), 160)
        ball(3.28, (0, 0, -3.1), mat((.15, .4, 1), emit=.7, alpha=.07), 96)
        ball(.55, (-4.6, 2, 2.9), mat((1, .62, .18), emit=9), 48)
        satellite(.55).location = (2.5, -.5, 1.7)
        sun((.6, -.8, 0), 4.5)
        ws = [wave((-4.1, 1.7, 2.6), (-.2, -.8, .02), (1, .7, .15), .09, 9),
              wave((-.2, -.8, .02), (2.4, -.5, 1.45), (.15, .75, 1), .09, 6)]
        camera((0, -11, 2.6), (-.4, 0, .5), 46)
        def upd(t):
            earth.rotation_euler = (math.radians(65), 0, 1.6 + .25 * t)
            for w in ws: w(t)
    elif C == 1:  # glass prism dispersion
        BG.inputs[0].default_value = (.012, .014, .02, 1)
        box((14, 8, .2), (0, 0, -1.6), mat((.025, .025, .03), .22))
        v = [(-1, -.8, -.75), (1, -.8, -.75), (0, -.8, .98), (-1, .8, -.75), (1, .8, -.75), (0, .8, .98)]
        me = bpy.data.meshes.new('p'); me.from_pydata(v, [], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
        me.materials.append(mat((.92, .96, 1), .01, trans=1, ior=1.52)); p = link(bpy.data.objects.new('p', me))
        p.modifiers.new('b', 'BEVEL').width = .025
        cols = [(1, .01, .01), (1, .22, 0), (1, .8, 0), (.02, .8, .05), (0, .55, 1), (.02, .05, 1), (.3, 0, .8)]
        wm = mat((1, 1, 1), emit=5)
        rod((-5, -.82, -.55), (-.52, -.82, .08), .045, wm)
        rod((-.52, -.82, .08), (.48, -.82, .14), .022, wm)
        dots = []
        for i, col in enumerate(cols):
            a, b = (.48, -.82, .14), (4.8, -.82, .5 - .27 * i)
            m = mat(col, emit=4); rod(a, b, .026, m)
            dots.append((ball(.055, a, m, 12), Vector(a), Vector(b)))
        white = ball(.075, (0, 0, 0), mat((1, 1, 1), emit=8), 16)
        for loc, col, e in (((-3, -3, 4), (.6, .7, 1), 250), ((4, 1, 3), (1, .8, .6), 200)):
            l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.color = col; l.size = 3
            o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        camera((.2, -10, 2.3), (.1, 0, -.15), 55)
        def upd(t):
            white.location = Vector((-5, -.82, -.55)).lerp(Vector((-.52, -.82, .08)), t)
            for i, (o, a, b) in enumerate(dots): o.location = a.lerp(b, (t + i * .02) % 1)
    else:  # vegetation / water / soil reflectance
        BG.inputs[0].default_value = (.35, .52, .8, 1); BG.inputs[1].default_value = .7
        sun((.75, .5, .4), 4)
        box((2.1, 3, .4), (-2.2, 0, -.2), mat((.045, .085, .018), .95, bump=1, scale=30))
        box((2.1, 3, .36), (0, 0, -.24), mat((.008, .06, .09), .04, bump=.06, scale=5))
        box((2.1, 3, .4), (2.2, 0, -.2), mat((.25, .12, .05), .95, bump=1.2, scale=14))
        pebble = mat((.2, .11, .055), .9)
        for _ in range(110):
            ball(random.uniform(.02, .07), (random.uniform(1.25, 3.15), random.uniform(-1.4, 1.4), .01), pebble, 7)
        leaves = [mat((.02, g, .012), .6, bump=1, scale=25) for g in (.1, .16, .23)]
        trunk = mat((.09, .045, .02), .9, bump=1)
        for x, y in ((-2.8, -.8), (-1.8, -.5), (-2.5, .4), (-1.6, .9), (-2.9, 1.1)):
            rod((x, y, 0), (x, y, .55), .05, trunk)
            for _ in range(45):
                d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized() * random.random() ** .4
                ball(random.uniform(.07, .12), (x + d.x * .36, y + d.y * .36, .72 + d.z * .3), random.choice(leaves), 8)
        bars = []
        bc = [(.02, .1, 1), (.02, .7, .05), (1, .02, .01), (.35, 0, .04)]
        for x, vals in ((-2.2, (.05, .12, .06, .5)), (0, (.08, .06, .04, .01)), (2.2, (.11, .17, .23, .3))):
            for k, val in enumerate(vals):
                bars.append((box((.3, .2, 1), (x - .54 + .36 * k, -1.7, 0), mat(bc[k], .3, emit=.35)), val * 3.4))
        camera((0, -10.5, 5.2), (0, -.2, .35), 52)
        def upd(t):
            g = min(1, t * N / (N - 1) * 1.6); g = g * g * (3 - 2 * g)
            for o, h in bars: o.scale.z = max(.02, h * g); o.location.z = o.scale.z / 2

    r = S.render; r.engine = 'CYCLES'; S.cycles.samples = 80
    S.cycles.use_denoising = True; r.use_persistent_data = True
    S.view_settings.view_transform = 'Filmic'; S.view_settings.look = 'Medium High Contrast'
    r.resolution_x, r.resolution_y, r.resolution_percentage = 960, 540, 100
    frames = []
    for f in range(N):
        upd(f / N)
        r.filepath = f'/tmp/real{C}_{f:02d}.png'; bpy.ops.render.render(write_still=True)
        frames.append(Image.open(r.filepath).convert('RGB'))
    d = [90] * N
    if C == 2: d[-1] = 2500
    os.makedirs('media/anim', exist_ok=True)
    frames[0].save(f'media/anim/real{C}.webp', save_all=True, append_images=frames[1:], duration=d, loop=0, quality=80, method=6)

def driver():
    for c in IDS:
        p = f'media/anim/real{c}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath(SELF), str(c)])
        subprocess.run(['git', 'add', p], check=True)
    # نمایش در درسنامه
    js = 'patches/course4.js'
    s = open(js, encoding='utf-8').read()
    if 'real' not in s:
        s = s.replace('const A={0:', "const A={1:'تجزیهٔ نور در منشور',2:'بازتاب گیاه، آب و خاک (ستون‌ها: آبی، سبز، قرمز، فروسرخ نزدیک)',0:")
        s = s.replace('${B}a${i}.webp', "${B}${i<3?'real':'a'}${i}.webp")
        open(js, 'w', encoding='utf-8').write(s)
    subprocess.run(['git', 'add', js], check=True)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-1]))

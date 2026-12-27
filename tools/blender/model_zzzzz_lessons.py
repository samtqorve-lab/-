"""3D scenes for the lessons, written to media/les{0..7}.webp (only the missing ones)."""
import os, sys, math, random, subprocess

N = 30

def driver():
    for i in range(8):
        if not os.path.exists(f'media/les{i}.webp'):
            subprocess.check_call([sys.executable, os.path.abspath(__file__), str(i)])
        subprocess.run(['git', 'add', f'media/les{i}.webp'], check=True)

def render(i, only=None):
    import bpy, bmesh
    from mathutils import Vector, noise
    from PIL import Image
    g = {'__file__': 'h'}
    exec(open('tools/blender/model_zzzz_pres.py', encoding='utf-8').read().split("\na = [x for x")[0], g)
    mat, link, obj, box, ball, cyl, line, ring, satellite, camera = (g[k] for k in
        'mat link obj box ball cyl line ring satellite camera'.split())
    random.seed(7)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
    W.node_tree.nodes['Background'].inputs['Color'].default_value = (.025, .045, .09, 1)
    for e, rot in ((3.5, (.7, .3, .5)), (1.2, (1.2, -.4, -1.2))):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; link('s', l).rotation_euler = rot

    def terrain(n, height, mats, pick, size=3.2):
        """Grid terrain; pick(x, y) chooses the material of each face."""
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=size)
        for v in bm.verts: v.co.z = height(v.co.x, v.co.y)
        for f in bm.faces:
            c = f.calc_center_median(); f.material_index = pick(c.x, c.y)
        o = obj(bm, mats[0])
        for m in mats[1:]: o.data.materials.append(m)
        return o

    hill = lambda x, y: .9 * noise.noise(Vector((x * .6, y * .6, 3))) + .2 * noise.noise(Vector((x * 2, y * 2, 1)))
    green = mat((.04, .22, .04), .9, bump=1, scale=9, var=.7); water = mat((.01, .08, .2), .12, bump=.3, scale=6)
    soil = mat((.35, .2, .09), .95, bump=1, scale=8, var=.5); town = mat((.35, .36, .38), .8, var=.6, scale=20)
    land = lambda x, y: 1 if hill(x, y) < -.12 else (3 if x > 1 and y < -.5 else (2 if noise.noise(Vector((x, y, 9))) > .15 else 0))
    cols = ((1, .05, .03), (1, .45, .02), (.9, .85, .05), (.05, .8, .1), (.02, .4, 1), (.3, .05, .8))
    cam = ((0, -10, 5.5), (0, 0, 0), 50)

    if i == 0:   # spectrum through a prism
        box((1, .5, 1), (0, 0, 0), mat((.6, .8, 1), .02, alpha=.25), bev=.05)
        line((-4, 0, -.5), (-.5, 0, 0), .06, mat((1, 1, 1), emit=4))
        waves = []
        for k, c in enumerate(cols):
            m = mat(c, emit=3); z = 1.5 - k * .6
            waves.append([(ball(.05, (0, 0, 0), m, seg=8), j / 40, z, 3 + k * 1.1) for j in range(40)])
        cam = ((0, -10, 1), (0, 0, 0), 48)
        def update(t):
            for w in waves:
                for o, u, z, fr in w:
                    o.location = (.5 + u * 3.4, 0, z * u + .16 * math.sin((u * fr - t * 2) * math.tau))
    elif i == 1:   # passive and active sensing
        terrain(120, hill, (green, water, soil, town), land)
        ball(.45, (-3.4, 1, 2.8), mat((1, .6, .05), emit=6))
        a = satellite(.5); a.location = (-.9, 0, 2.3)
        b = satellite(.5); b.location = (2, 0, 2.3)
        sun = mat((1, .75, .1), emit=4); radar = mat((.1, .8, 1), emit=4)
        p = [ball(.08, (0, 0, 0), sun, seg=8) for _ in range(6)]
        q = [ring(.3, .02, radar) for _ in range(3)]
        def update(t):
            for k, o in enumerate(p):
                u = (t + k / 6) % 1 * 2
                A, B, C = Vector((-3.4, 1, 2.8)), Vector((-1.8, 0, .2)), Vector((-.9, 0, 2.2))
                o.location = A.lerp(B, u) if u < 1 else B.lerp(C, u - 1)
            for k, o in enumerate(q):
                u = (t + k / 3) % 1; d = 1 - abs(2 * u - 1)
                o.location = (2, 0, 2 - 1.8 * d); o.scale = (.4 + d,) * 3
    elif i == 2:   # spatial resolution: coarse to fine pixels
        boxes = []
        for k, n in enumerate((4, 10, 28)):
            s = 2.4 / n
            for a in range(n):
                for b in range(n):
                    x, y = -1.2 + (a + .5) * s, -1.2 + (b + .5) * s
                    h = .5 + hill(x * 2, y * 2)
                    m = (water, green, soil, town)[0 if h < .35 else 1 if h < .55 else 2 if h < .75 else 3]
                    boxes.append(box((s * .92, s * .92, max(.1, h)), (x + (k - 1) * 2.75, y, h / 2), m, bev=.006))
        sat = satellite(.55)
        def update(t):
            sat.location = (-2.9 + 5.8 * (.5 - .5 * math.cos(t * math.tau)), 0, 2.2)
    elif i == 3:   # band composite: three layers merge
        layers = []
        for c in ((.9, .05, .03), (.05, .7, .08), (.03, .2, .95)):
            m = [mat(tuple(v * f for v in c), .6) for f in (1, .12, .55, .3)]
            layers.append(terrain(60, lambda x, y: .25 * hill(x, y), m, land, 2))
        final = terrain(100, lambda x, y: .25 * hill(x, y), (green, water, soil, town), land, 2)
        final.location = (0, 0, -1.6)
        def update(t):
            s = .5 - .5 * math.cos(t * math.tau)
            for k, o in enumerate(layers): o.location.z = .3 + (k * .9) * (1 - s) + k * .06
        cam = ((5.5, -8, 4.5), (0, 0, 0), 50)
    elif i == 4:   # spectral signatures: vegetation, water, rock
        data = ((-2.3, green, (.08, .15, .07, .95, .45, .25)), (0, water, (.14, .12, .06, .02, .01, .01)),
                (2.3, soil, (.18, .25, .35, .45, .55, .5)))
        bars = []
        for x, m, vals in data:
            box((1.9, 1.6, .3), (x, -.4, -.15), m)
            for k, v in enumerate(vals):
                c = ((.02, .2, 1), (.05, .8, .1), (1, .05, .03), (.5, 0, .08), (.6, .2, .4), (.5, .35, .5))[k]
                bars.append((box((.22, .22, 1), (x - .75 + k * .3, .6, 0), mat(c, .3, emit=.6), bev=.02), v * 2.2))
        def update(t):
            s = min(1, (.5 - .5 * math.cos(t * math.tau)) * 1.5)
            for o, h in bars:
                o.scale.z = max(.03, h * s); o.location.z = o.scale.z / 2
        cam = ((0, -10, 4), (0, 0, .5), 52)
    elif i == 5:   # thermal: surface temperature colours and rising heat
        ms = [mat(c, .6, emit=.7) for c in ((.01, .02, .3), (.3, .02, .35), (.9, .08, .02), (1, .6, .02))]
        temp = lambda x, y: max(0, min(3, int((noise.noise(Vector((x * .7, y * .7, 5))) * 1.4 + .5 + (.5 if x > 1 and y < 0 else 0)) * 3)))
        terrain(120, lambda x, y: .4 * hill(x, y), ms, temp)
        for _ in range(60):
            x, y = random.uniform(1.1, 3), random.uniform(-3, -.1); h = random.uniform(.15, .8)
            box((.18, .18, h), (x, y, h / 2), ms[random.choice((2, 3))])
        heat = mat((1, .25, .02), emit=3, alpha=.6)
        p = [(ball(.04, (0, 0, 0), heat, seg=8), random.uniform(1, 3), random.uniform(-3, 0), random.random()) for _ in range(70)]
        def update(t):
            for o, x, y, off in p: o.location = (x, y, .3 + 2 * ((t + off) % 1))
    elif i == 6:   # InSAR fringes over a subsiding bowl
        ms = [mat(c, .5, emit=.35) for c in cols]
        sink = lambda x, y: -1.3 * math.exp(-(x * x + y * y) / 2.2)
        o = terrain(130, lambda x, y: 0, ms, lambda x, y: int(-sink(x, y) * 30) % 6)
        base = [(v.co.x, v.co.y) for v in o.data.vertices]
        sat = satellite(.55)
        def update(t):
            s = .5 - .5 * math.cos(t * math.tau)
            for v, (x, y) in zip(o.data.vertices, base): v.co.z = sink(x, y) * s
            o.data.update(); sat.location = (-2.5 + 5 * t, .5, 2)
    else:   # LiDAR scanning a forest
        terrain(100, lambda x, y: .5 * hill(x, y), (soil,), lambda x, y: 0)
        for _ in range(110):
            x, y = random.uniform(-3, 3), random.uniform(-3, 3); h = random.uniform(.35, .9); z = .5 * hill(x, y)
            cyl(.035, .025, h * .4, (x, y, z + h * .2), soil)
            cyl(.22, 0, h * .8, (x, y, z + h * .7), green, seg=14)
        sat = satellite(.5); laser = mat((.1, 1, .2), emit=6)
        beam = cyl(.012, .012, 1, (0, 0, 0), laser)
        dots = [(ball(.04, (x / 10, 0, .5 * hill(x / 10, 0) + 1), laser, seg=8), x / 10) for x in range(-30, 31, 2)]
        def update(t):
            x = -3 + 6 * t
            sat.location = (x, 0, 2.7); beam.location = (x, 0, 1.45); beam.scale.z = 2.3
            for o, dx in dots: o.hide_render = dx > x

    camera(*cam if i not in (1, 2) else ((0, -11, 6), (0, 0, .6), 50))
    S.render.engine = 'CYCLES'; S.cycles.samples = 20; S.cycles.use_denoising = False
    S.render.resolution_x, S.render.resolution_y = 640, 360
    S.render.resolution_percentage = 100; S.render.use_persistent_data = True
    frames = []
    for f in (range(N) if only is None else [only]):
        update(f / N)
        S.render.filepath = f'/tmp/l{i}_{f:03d}.png'
        bpy.ops.render.render(write_still=True)
        frames.append(Image.open(S.render.filepath).convert('RGB'))
    if only is None:
        os.makedirs('media', exist_ok=True)
        frames[0].save(f'media/les{i}.webp', save_all=True, append_images=frames[1:], duration=110, loop=0, quality=76)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-1]))

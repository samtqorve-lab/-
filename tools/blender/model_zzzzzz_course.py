"""Step-by-step stills for the course: media/course/c{chapter}_{step}.webp (missing only)."""
import os, sys, math, random, subprocess
OUT = 'media/course'

def render(c, k):
    import bpy
    from PIL import Image
    g = {'__file__': 'h'}
    exec(open('tools/blender/model_zzzz_pres.py', encoding='utf-8').read().split("\na = [x for x")[0], g)
    mat, link, box, ball, cyl, line, ring, satellite, camera = (g[n] for n in
        'mat link box ball cyl line ring satellite camera'.split())
    random.seed(c)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
    W.node_tree.nodes['Background'].inputs['Color'].default_value = (.025, .045, .09, 1)
    for e, r in ((3.5, (.7, .3, .5)), (1.2, (1.2, -.4, -1.2))):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; link('s', l).rotation_euler = r
    green, water, soil = mat((.04, .3, .05), .9), mat((.01, .1, .35), .15), mat((.35, .2, .09), .95)
    town = mat((.4, .4, .42), .8)
    sunm, red, blue = mat((1, .6, .05), emit=5), mat((1, .05, .02), emit=3), mat((.05, .5, 1), emit=3)
    cols = [mat(x, emit=2) for x in ((.3, .05, .8), (.02, .4, 1), (.05, .8, .1), (.9, .85, .05), (1, .4, .02), (1, .03, .02))]
    def sat(p, s=.55):
        o = satellite(s); o.location = p
    def ground(mats=(green, water, soil), y=0):
        for i, m in enumerate(mats): box((1.9, 2.2, .3), ((i - 1) * 1.95, y, -.15), m)
    def pixels(n, x0=0, w=4, f=None):
        s = w / n
        for i in range(n):
            for j in range(n):
                x, y = -w / 2 + (i + .5) * s, -w / 2 + (j + .5) * s
                m = water if abs(y - math.sin(x * 1.5) * .6) < .35 else town if x > .5 and y > .5 else soil if x < -.6 else green
                box((s * .93, s * .93, .15), (x + x0, y, 0), f(m) if f else m, bev=.004)
    def path(a, b, m, n=14):
        for i in range(n):
            ball(.05, tuple(p + (q - p) * i / n for p, q in zip(a, b)), m, seg=8)
    cam = ((0, -10, 5), (0, 0, .7), 48)
    if c == 0:
        ground(); ball(.45, (-3, 0, 2.8), sunm)
        if k >= 1: path((-3, 0, 2.8), (0, 0, 0), sunm)
        if k >= 2: sat((2.3, 0, 2.6)); path((0, 0, 0), (2.3, 0, 2.6), blue)
    elif c == 1:
        box((1, .6, 1.4), (-.6, 0, 1), mat((.6, .8, 1), .02, alpha=.25))
        line((-4, 0, .5), (-.8, 0, 1), .05, mat((1, 1, 1), emit=4))
        for i, m in enumerate(cols): line((-.3, 0, 1), (3, 0, 2 - i * .3), .035, m)
        if k >= 1:
            line((-.3, 0, 1), (3, 0, -.1), .06, mat((.35, 0, 0), emit=2))
            line((-.3, 0, 1), (3, 0, 2.5), .02, mat((.6, .2, 1), emit=2))
        if k >= 2:
            for _ in range(160):
                ball(.035, (random.uniform(.8, 2), random.uniform(-.8, .8), random.uniform(-.3, 2.8)), mat((.7, .8, 1), alpha=.6), seg=6)
    elif c == 2:
        ground()
        if k >= 1:
            vals = ((.08, .15, .07, .9), (.14, .12, .06, .02), (.18, .25, .33, .45))
            for i, v in enumerate(vals):
                for j, h in enumerate(v):
                    z = h * 2.5 + .03
                    box((.3, .3, z), ((i - 1) * 1.95 - .55 + j * .37, 0, z / 2), cols[(1, 2, 5, 0)[j]])
        if k >= 2:
            for i, (col, h) in enumerate((((.02, .8, .05), .72), ((.9, .05, .02), -.6), ((.9, .7, .05), .15))):
                box((1.2, .3, abs(h) * 1.5), ((i - 1) * 1.95, -1.4, abs(h) * .75), mat(col, emit=1))
    elif c == 3:
        ball(1.3, (0, 0, 0), water)
        for _ in range(45):
            u, v = random.uniform(0, 6.28), random.uniform(-1.2, 1.2)
            ball(.22, (1.17 * math.cos(v) * math.cos(u), 1.17 * math.cos(v) * math.sin(u), 1.17 * math.sin(v)), green, seg=12)
        o = ring(1.8, .015, sunm); o.rotation_euler = (math.pi / 2, 0, .5)
        sat((0, 0, 1.8), .35)
        if k >= 1:
            for a in (.2, .9, 1.6):
                o = ring(1.32, .035, red); o.rotation_euler = (math.pi / 2, 0, a)
        if k >= 2:
            ring(3.4, .02, blue); sat((3.4 * math.cos(-2.3), 3.4 * math.sin(-2.3), 0), .35)
        cam = ((0, -11, 5), (0, 0, 0), 50)
    elif c == 4:
        if k < 2: pixels((7, 28)[k])
        else:
            for i, m in enumerate(cols):
                box((2.6, 2.6, .08), (-1.5, 0, i * .4), m)
            for i in range(8): box((.3, .5, (i + 1) * .3), (.8 + i * .32, 0, (i + 1) * .15), mat((i / 8,) * 3))
    elif c == 5:
        if k == 0:
            for i, v in enumerate((.12, .35, .7)):
                pixels(16, 0, 3, lambda m, v=v: mat((v,) * 3))
                for o in S.collection.all_objects:
                    if o.type == 'MESH' and not o.get('z'): o.location.z += i * .9; o['z'] = 1
        elif k == 1:
            swap = {green: mat((.7, .02, .02)), soil: mat((.2, .35, .3)), water: mat((.005, .02, .08)), town: mat((.3, .5, .6))}
            pixels(28, f=lambda m: swap[m])
        else:
            flat = {m: mat(x, emit=.8) for m, x in ((green, (.02, .6, .05)), (soil, (.8, .5, .05)), (water, (.02, .2, .9)), (town, (.8, .03, .03)))}
            pixels(28, f=lambda m: flat[m])
    elif c == 6:
        if k < 2:
            ground((water, soil, green)); sat((-2.6, 0, 2.8))
            for i in range(1, 5):
                o = ring(.25 * i, .02, blue); o.location = (-2.6 + .6 * i, 0, 2.8 - .62 * i); o.rotation_euler = (0, -.8, 0)
            if k == 1:
                for x in (-1, .6, 2.2): sat((x, 0, 2.8), .4)
                line((-2.6, 0, 3.15), (2.2, 0, 3.15), .03, sunm)
        else:
            for i in range(14, 0, -1):
                r = i * .2
                o = ring(r, .1, cols[i % 6]); o.location = (0, 0, -.9 * math.exp(-r * r / 2))
            sat((-2, 0, 2)); sat((2, 0, 2))
    else:
        ground((soil, soil, soil))
        for i in range(36):
            x, y, h = random.uniform(-2.8, 2.8), random.uniform(-1, 1), random.uniform(.4, .9)
            if k < 2: cyl(.22, 0, h, (x, y, h / 2), green, seg=14)
            else:
                t = (x + 2.8) / 5.6
                box((.3, .3, h), (x, y, h / 2), mat((.1 + t, .05, 1 - t), emit=1))
        if k < 2: sat((0, 0, 3)); line((0, 0, 2.7), (0, 0, .2), .02, red)
        if k == 1:
            for _ in range(350):
                x = random.uniform(-2.8, 2.8)
                ball(.025, (x, random.uniform(-1.1, -.9), random.choice((0, random.uniform(.3, 1)))), red, seg=6)
    camera(*cam)
    S.render.engine = 'CYCLES'; S.cycles.samples = 32; S.cycles.use_denoising = False
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 960, 540, 100
    S.render.filepath = f'/tmp/c{c}_{k}.png'
    bpy.ops.render.render(write_still=True)
    os.makedirs(OUT, exist_ok=True)
    Image.open(S.render.filepath).convert('RGB').save(f'{OUT}/c{c}_{k}.webp', quality=82)

def driver():
    for c in range(8):
        for k in range(3):
            p = f'{OUT}/c{c}_{k}.webp'
            if not os.path.exists(p):
                subprocess.check_call([sys.executable, os.path.abspath(__file__), str(c), str(k)])
            subprocess.run(['git', 'add', p], check=True)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-2]), int(sys.argv[-1]))

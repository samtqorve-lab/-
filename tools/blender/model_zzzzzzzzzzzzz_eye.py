"""Extra 3D scenes for presentation 4 (human vision): media/eye{0..7}.webp, only the missing ones."""
import os, sys, math, random, subprocess

N = 30

def driver():
    for i in range(8):
        p = f'media/eye{i}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath(__file__), str(i)])
        subprocess.run(['git', 'add', p], check=True)

def render(i, only=None):
    import bpy, bmesh
    from mathutils import Vector
    from PIL import Image
    g = {'__file__': 'h'}
    exec(open('tools/blender/model_zzzz_pres.py', encoding='utf-8').read().split("\na = [x for x")[0], g)
    mat, link, obj, box, ball, cyl, line, ring, satellite, camera = (g[k] for k in
        'mat link obj box ball cyl line ring satellite camera'.split())
    random.seed(11)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
    W.node_tree.nodes['Background'].inputs['Color'].default_value = (.02, .035, .075, 1)
    for e, rot in ((3.2, (.7, .35, .4)), (1.3, (1.1, -.5, -1.2))):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; link('s', l).rotation_euler = rot

    white = mat((.85, .83, .8), .35, bump=.12, scale=14)
    irism = mat((.05, .24, .28), .45, bump=1, scale=22, var=.8)
    black = mat((.002, .002, .002), .15)
    green = mat((.04, .3, .05), .7, bump=.8, scale=10, var=.6)
    red, grn, blu = mat((1, .04, .02), emit=3), mat((.1, 1, .15), emit=3), mat((.08, .25, 1), emit=3)
    sunm = mat((1, .6, .05), emit=6)
    cam = ((0, -10, 1.5), (0, 0, 0), 50)

    def eyeball(pos, r=.7):
        e = link('eye', None); e.location = pos
        ball(r, (0, 0, 0), white, parent=e)
        ball(r * .5, (0, -r * .88, 0), irism, (1, .3, 1), parent=e)
        ball(r * .2, (0, -r * 1.02, 0), black, (1, .25, 1), parent=e)
        ball(r * .55, (0, -r * .82, 0), mat((.7, .85, 1), .02, alpha=.15), (1, .55, 1), parent=e)
        return e

    def flow(path, m, n=5, r=.07):
        pts = [Vector(p) for p in path]
        for a, b in zip(pts, pts[1:]): line(a, b, .012, m)
        dots = [ball(r, pts[0], m, seg=10) for _ in range(n)]
        def move(t):
            for k, o in enumerate(dots):
                u = ((t + k / n) % 1) * (len(pts) - 1); j = min(len(pts) - 2, int(u))
                o.location = pts[j].lerp(pts[j + 1], u - j)
        return move

    if i == 0:      # sun -> leaf -> eye
        ball(.6, (-3.3, 0, 2), sunm)
        for k in range(14):
            a = k * 2.4; rr = .15 + k * .055
            ball(.42, (rr * math.cos(a), rr * math.sin(a) * .5, -1.4 + k * .035), green, (1, .55, .12), seg=24).rotation_euler = (.3, .2, a)
        e = eyeball((3, 0, .6)); e.rotation_euler.z = -1.2
        f = [flow(((-2.8, 0, 1.7), (0, -.3, -.8)), sunm), flow(((0, -.3, -.8), (2.3, -.25, .45)), grn)]
        def update(t):
            for m in f: m(t)
    elif i == 1:    # Rayleigh scattering in the air
        ball(.5, (-4, 0, 1.6), sunm)
        mols = [(random.uniform(-2, 2), random.uniform(-.6, .6), random.uniform(-.2, 1.8)) for _ in range(90)]
        for p in mols: ball(.045, p, mat((.5, .6, .8), .3), seg=8)
        f = [flow(((-3.6, 0, 1.5), (4.2, 0, .4)), red, 9)]
        for k in range(7):
            p = mols[k * 11]
            d = Vector((random.uniform(-1.6, 1.6), -.4, random.uniform(-2.2, -1)))
            f.append(flow(((-3.6, 0, 1.5), p, Vector(p) + d), blu, 3, .06))
        def update(t):
            for m in f: m(t)
    elif i == 2:    # pupil opens and closes
        ball(2, (0, 0, 0), white, seg=96)
        ball(1.05, (0, -1.75, 0), irism, (1, .28, 1), seg=96)
        pupil = ball(.4, (0, -2.06, 0), black, (1, .12, 1))
        for k in range(70):
            a = k * math.tau / 70
            line((.45 * math.cos(a), -2.04, .45 * math.sin(a)), (.98 * math.cos(a + .08), -1.93, .98 * math.sin(a + .08)),
                 .009, mat((.2, .45, .35), .5))
        lamp = ball(.3, (3.3, -1, 1.8), sunm)
        def update(t):
            s = .5 - .5 * math.cos(t * math.tau)
            pupil.scale = (1.55 - s, .12, 1.55 - s); lamp.scale = (.3 + 1.1 * s,) * 3
        cam = ((0, -9, .6), (0, 0, 0), 55)
    elif i == 3:    # rods and cones
        box((8, 3, .4), (0, 0, -1.7), mat((.25, .07, .04), .8, bump=1, scale=12, var=.6))
        rod = mat((.45, .4, .75), .4, bump=.3, scale=30)
        cones = [mat(c, .35, emit=.25) for c in ((.9, .1, .05), (.1, .7, .12), (.1, .2, .9))]
        for a in range(19):
            for b in range(5):
                x, y = -3.6 + a * .4 + random.uniform(-.06, .06), -1 + b * .5 + random.uniform(-.06, .06)
                if abs(x) < .9 or (a + b) % 5 == 0:
                    m = cones[0 if (a * 7 + b * 3) % 10 < 6 else 1 if (a * 7 + b * 3) % 10 < 9 else 2]
                    cyl(.15, .15, .5, (x, y, -1.25), m); cyl(.15, .03, .7, (x, y, -.65), m)
                else:
                    cyl(.1, .1, 1.5, (x, y, -.75), rod); ball(.1, (x, y, 0), rod, seg=12)
        ph = mat((1, .95, .6), emit=6)
        p = [(ball(.05, (0, 0, 0), ph, seg=8), random.uniform(-3.5, 3.5), random.uniform(-1.1, 1.1), random.random()) for _ in range(45)]
        def update(t):
            for o, x, y, off in p: o.location = (x, y, 2.2 - 2.3 * ((t + off) % 1))
        cam = ((0, -10, 2.6), (0, 0, -.4), 50)
    elif i == 4:    # three cone classes and their sensitivity curves
        bars = []
        for x, m, peak, w in ((-2.4, blu, 420, 26), (0, grn, 530, 40), (2.4, red, 560, 45)):
            cyl(.35, .35, .9, (x, .5, -1.5), m); cyl(.35, .05, 1.1, (x, .5, -.5), m)
            for k in range(21):
                l = 390 + k * 15; v = math.exp(-((l - peak) / w) ** 2 / 2)
                bars.append((box((.07, .07, 1), (x - .9 + k * .09, -.4, 0), m, bev=.005), v * 1.6, k))
        def update(t):
            for o, h, k in bars:
                v = max(.03, h * (.82 + .18 * math.sin(t * math.tau - k * .35)))
                o.scale.z = v; o.location.z = .3 + v / 2
        cam = ((0, -10, 2), (0, 0, .1), 50)
    elif i == 5:    # eye and satellite look at the same land
        for a in range(16):
            for b in range(8):
                m = green if (a * 5 + b * 3) % 7 < 4 else mat((.35, .2, .08), .9, bump=1, scale=8, var=.5)
                box((.48, .48, .15), (-3.75 + a * .5, -1.75 + b * .5, -1.6), m)
        e = eyeball((-2.4, 0, .4)); e.rotation_euler = (.9, 0, 0)
        s = satellite(.9); s.location = (2.3, 0, 1.7)
        wedge = mat((.3, .8, 1), emit=1.5, alpha=.14)
        for x, z, r in ((-2.4, -.45, .8), (2.3, .1, 1.3)):
            cyl(r, .05, z + 1.55, (x, 0, (z - 1.55) / 2), wedge, seg=4, caps=False)
        f = [flow(((-2.4, 0, -1.5), (-2.4, 0, -.1)), grn, 3), flow(((2.3, 0, -1.5), (2.3, 0, 1.3)), red, 5)]
        def update(t):
            for m in f: m(t)
    elif i == 6:    # binocular convergence on a target
        eyes = [eyeball((x, -2.2, 0), .55) for x in (-1.3, 1.3)]
        for e in eyes: e.rotation_euler.z = math.pi
        target = ball(.25, (0, 2, 0), sunm)
        rays = [cyl(.015, .015, 1, (0, 0, 0), grn, seg=8) for _ in eyes]
        def update(t):
            y = 1.6 + 1.8 * math.sin(t * math.tau); target.location.y = y
            for e, r in zip(eyes, rays):
                a = Vector(e.location); d = Vector((0, y, 0)) - a
                e.rotation_euler.z = math.atan2(d.y, d.x) + math.pi / 2
                r.location = a + d / 2; r.scale.z = d.length; r.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        cam = ((0, -9, 11), (0, -.35, 0), 45)
    else:           # visual pathway, seen from above
        eyes = [eyeball((x, -2.6, 0), .5) for x in (-1.4, 1.4)]
        for e in eyes: e.rotation_euler.z = math.pi
        pink = mat((.75, .38, .36), .6, bump=1, scale=5, alpha=.45)
        for x in (-1.05, 1.05): ball(1.25, (x, 1.9, -.5), pink, (1, 1.2, .5))
        a, b = mat((1, .45, .03), emit=3), mat((.05, .7, 1), emit=3)
        f = []
        for path, m in ((((-1.65, -2.2, 0), (-.55, -.7, 0), (-1.2, .5, 0), (-1.1, 2, 0)), a),
                        (((-1.15, -2.2, 0), (0, -.7, .05), (1.2, .5, 0), (1.1, 2, 0)), b),
                        (((1.15, -2.2, 0), (0, -.7, -.05), (-1.0, .5, 0), (-.8, 2, 0)), a),
                        (((1.65, -2.2, 0), (.55, -.7, 0), (1.0, .5, 0), (.8, 2, 0)), b)):
            f.append(flow(path, m, 6))
        def update(t):
            for m in f: m(t)
        cam = ((0, -4.2, 13), (0, -.45, 0), 52)

    camera(*cam)
    S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = False
    S.render.resolution_x, S.render.resolution_y = 720, 405
    S.render.resolution_percentage = 100; S.render.use_persistent_data = True
    frames = []
    for f_ in (range(N) if only is None else [only]):
        update(f_ / N)
        S.render.filepath = f'/tmp/e{i}_{f_:03d}.png'
        bpy.ops.render.render(write_still=True)
        frames.append(Image.open(S.render.filepath).convert('RGB'))
    if only is None:
        os.makedirs('media', exist_ok=True)
        frames[0].save(f'media/eye{i}.webp', save_all=True, append_images=frames[1:], duration=110, loop=0, quality=78)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-1]))

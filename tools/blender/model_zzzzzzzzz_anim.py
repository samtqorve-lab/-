"""Course animations: media/anim/a{chapter}.webp (missing only)."""
import os, sys, math, random, subprocess
IDS = (0, 3, 6, 7, 8, 15)
N = 24

def render(c, only=None):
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
    sunm, red, blue = mat((1, .6, .05), emit=5), mat((1, .05, .02), emit=3), mat((.05, .5, 1), emit=3)
    def sat(p, s=.55):
        o = satellite(s); o.location = p; return o
    def ground():
        for i, m in enumerate((green, water, soil)): box((1.9, 2.2, .3), ((i - 1) * 1.95, 0, -.15), m)
    cam = ((0, -10, 5), (0, 0, .9), 48)
    if c == 0:
        ground(); ball(.45, (-3, 0, 2.8), sunm); sat((2.3, 0, 2.6))
        dots = [ball(.07, (0, 0, 0), sunm, seg=8) for _ in range(7)]
        def update(t):
            for i, o in enumerate(dots):
                u = (t + i / 7) % 1 * 2
                o.location = (-3 + 3 * u, 0, 2.8 - 2.8 * u) if u < 1 else (2.3 * (u - 1), 0, 2.6 * (u - 1))
    elif c == 3:
        ball(1.3, (0, 0, 0), water)
        spots = []
        for _ in range(45):
            u, v = random.uniform(0, 6.28), random.uniform(-1.2, 1.2)
            spots.append((ball(.22, (0, 0, 0), green, seg=12), u, v))
        o = ring(1.8, .012, sunm); o.rotation_euler = (math.pi / 2, 0, 0)
        ring(3.2, .012, blue)
        polar, geo = sat((0, 0, 1.8), .3), sat((0, -3.2, 0), .3)
        def update(t):
            a = t * math.tau
            polar.location = (1.8 * math.sin(a * 3), 0, 1.8 * math.cos(a * 3))
            geo.location = (3.2 * math.cos(a - 1.57), 3.2 * math.sin(a - 1.57), 0)
            for o, u, v in spots:
                o.location = (1.17 * math.cos(v) * math.cos(u + a), 1.17 * math.cos(v) * math.sin(u + a), 1.17 * math.sin(v))
        cam = ((0, -11, 5), (0, 0, 0), 50)
    elif c == 6:
        ground(); sat((-2.6, 0, 2.8))
        waves = [ring(.3, .025, blue) for _ in range(3)]
        echo = ring(.3, .025, red)
        for o in waves + [echo]: o.rotation_euler = (0, -.8, 0)
        def update(t):
            for i, o in enumerate(waves):
                u = (t + i / 3) % 1
                o.location = (-2.6 + 2.6 * u, 0, 2.8 - 2.8 * u); o.scale = (.4 + 2 * u,) * 3
            u = (t * 2) % 1
            echo.location = (-2.6 * u, 0, 2.8 * u); echo.scale = (2 - 1.5 * u,) * 3
    elif c in (7, 8):
        ground()
        for _ in range(30):
            x, y, h = random.uniform(-2.8, 2.8), random.uniform(-1, 1), random.uniform(.4, .9)
            cyl(.22, 0, h, (x, y, h / 2), green, seg=14)
        craft = sat((0, 0, 2.8), .5)
        beams = [cyl(.012, .012, 2.6, (0, 0, 1.4), red if c == 7 else sunm)]
        marks = []
        for i in range(48):
            x = -2.8 + i * .12
            marks.append((ball(.045, (x, -1.15, random.uniform(.05, .8) if c == 7 else .05), red if c == 7 else blue, seg=6), x))
        def update(t):
            x = -2.8 + 5.6 * t
            craft.location = (x, 0, 2.8); beams[0].location = (x, 0, 1.4)
            for o, mx in marks: o.hide_render = mx > x
    else:
        cols = [(box((.14, 1.6, 1), (-2.6 + i * .15, 0, .25), water), -2.6 + i * .15) for i in range(36)]
        sat((0, 0, 3)); beam = cyl(.025, .025, 1, (0, 0, 1.6), sunm)
        pulse = ball(.13, (0, 0, 2), red)
        def update(t):
            h = lambda x: .5 + .18 * math.sin(x * 2 - t * math.tau)
            for o, x in cols: o.scale.z = h(x); o.location.z = h(x) / 2
            top = h(0)
            beam.scale.z = 2.7 - top; beam.location.z = (2.7 + top) / 2
            u = 1 - abs(2 * t - 1)
            pulse.location.z = 2.7 - (2.7 - top) * u
    camera(*cam)
    S.render.engine = 'CYCLES'; S.cycles.samples = 14; S.cycles.use_denoising = False
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 560, 315, 100
    S.render.use_persistent_data = True
    frames = []
    for f in (range(N) if only is None else [only]):
        update(f / N)
        S.render.filepath = f'/tmp/a{c}_{f:02d}.png'
        bpy.ops.render.render(write_still=True)
        frames.append(Image.open(S.render.filepath).convert('RGB'))
    if only is None:
        os.makedirs('media/anim', exist_ok=True)
        frames[0].save(f'media/anim/a{c}.webp', save_all=True, append_images=frames[1:], duration=120, loop=0, quality=74)

def driver():
    for c in IDS:
        p = f'media/anim/a{c}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath('tools/blender/model_zzzzzzzzz_anim.py'), str(c)])
        subprocess.run(['git', 'add', p], check=True)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-1]))

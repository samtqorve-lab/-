"""Chapters 7-18: media/anim/real{6..17}.webp, each committed as soon as it is rendered."""
import sys, os, re, math, random, subprocess, textwrap, colorsys
SELF = 'tools/blender/model_zzzzzzzzzzzzzzzz_real3.py'
N = 30
CAP = {9: 'نقاط کنترل و خطای مکانی', 10: 'مکعب دادهٔ فراطیفی', 11: 'آشکارسازی تغییر: کوچک‌شدن دریاچه',
       12: 'تشخیص هدف: سبز درست، قرمز هشدار نادرست', 13: 'محاسبهٔ حجم برداشت معدن', 14: 'گسیل ریزموج: خاک خشک و مرطوب',
       16: 'تضعیف نور در جو', 17: 'رشد گیاه و نقشهٔ NDVI'}

def render(C):
    g = {'C': C, 'math': math, 'random': random}
    src = open('tools/blender/model_zzzzzzzzzzzzzz_real.py', encoding='utf-8').read()
    exec(textwrap.dedent(src.split('def render(C):\n')[1].split('    if C == 0:')[0]), g)
    bpy, S, BG, Image, mat, box, ball, rod, sun, camera, satellite = (g[k] for k in
        'bpy S BG Image mat box ball rod sun camera satellite'.split())
    sun((.7, .5, .4), 3.5)
    BG.inputs[0].default_value = (.3, .45, .7, 1); BG.inputs[1].default_value = .6
    def space():
        BG.inputs[0].default_value = (.002, .004, .012, 1); BG.inputs[1].default_value = 1
    def hsv(h, s=.85, v=.6): return colorsys.hsv_to_rgb(h, s, v)
    def paint(m, col):
        I = m.node_tree.nodes['Principled BSDF'].inputs; I['Base Color'].default_value = (*col, 1)
        I['Emission Color'].default_value = (*col, 1)
    def terrain(h, col=(.2, .13, .06), nx=80, ny=60):
        v = [(-4 + 8 * i / nx, -3 + 6 * j / ny, h(-4 + 8 * i / nx, -3 + 6 * j / ny)) for j in range(ny + 1) for i in range(nx + 1)]
        f = [(a, a + 1, a + nx + 2, a + nx + 1) for j in range(ny) for a in range(j * (nx + 1), j * (nx + 1) + nx)]
        me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f)
        me.materials.append(mat(col, .9, bump=.8, scale=14))
        o = bpy.data.objects.new('t', me); S.collection.objects.link(o); return o
    hills = lambda x, y: .35 * math.sin(x * 1.3) * math.cos(y * 1.1) + .15 * math.sin(x * 3 + y * 2)
    def drone():
        root = bpy.data.objects.new('d', None); S.collection.objects.link(root)
        dark = mat((.02, .02, .025), .3, .6); white = mat((.7, .72, .75), .3)
        box((.36, .24, .12), (0, 0, 0), white, root, .05)
        for x in (-.36, .36):
            for y in (-.3, .3):
                rod((0, 0, 0), (x, y, .05), .025, dark, root)
                ball(.17, (x, y, .09), mat((.1, .1, .12), alpha=.35), 24, root).scale.z = .04
        ball(.07, (0, 0, -.1), dark, 16, root)
        return root
    def beam(col, r=.012):
        return rod((0, 0, 0), (0, 0, 1), r, mat(col, emit=5))
    def aim(o, a, b):
        V = g['Vector']; a, b = V(a), V(b); d = b - a
        o.location = (a + b) / 2; o.scale.z = d.length; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    cam = ((0, -10, 6), (0, 0, .4), 48)

    if C == 6:  # side-looking radar and InSAR fringes over a subsidence bowl
        bowl = lambda x, y: math.exp(-((x - .8) ** 2 + y ** 2) / 1.6)
        o = terrain(lambda x, y: .4 * hills(x, y) - .5 * bowl(x, y))
        ms = [mat(hsv(k / 12), .8, emit=.25) for k in range(12)]
        for m in ms: o.data.materials.append(m)
        faces = [(p, bowl(p.center.x, p.center.y), p.center.x) for p in o.data.polygons]
        sat = satellite(.55); sat.location = (-3.2, 0, 3.2); pulse = beam((.2, .8, 1), .03); cam = ((0, -11, 6.5), (0, 0, 1.1), 40)
        def frame(t):
            sweep = -4 + 10 * t
            for p, d, x in faces:
                p.material_index = 1 + int(d * 36) % 12 if x < sweep and d > .04 else 0
            u = (t * 5) % 1
            end = g['Vector']((min(sweep, 4), 0, 0))
            a = sat.location.lerp(end, u); aim(pulse, a, a.lerp(end, .18))
    elif C == 7:  # airborne lidar builds a point cloud
        terrain(hills, (.05, .09, .02)); d = drone(); d.scale = (1.4,) * 3; laser = beam((1, .03, .02))
        pts = []
        for i in range(30):
            for j in range(20):
                x, y = -3.8 + i * .26, -2.6 + j * .27
                z = hills(x, y) + (random.random() * .6 if random.random() < .3 else 0)
                pts.append((ball(.035, (x, y, z + .06), mat(hsv(.65 - max(0, min(1, z + .5)) * .65), emit=2), 6), x))
        def frame(t):
            x = -3.8 + 7.6 * t; d.location = (x, 0, 2.8)
            y = 2.6 * math.sin(t * math.tau * 9); aim(laser, (x, 0, 2.7), (x, y, hills(x, y)))
            for o, px in pts: o.hide_render = px > x
    elif C == 8:  # UAV lawnmower survey with photo footprints
        terrain(hills, (.12, .11, .04)); d = drone()
        for _ in range(160):
            x, y = random.uniform(-3.8, 3.8), random.uniform(-2.8, 2.8)
            ball(random.uniform(.06, .13), (x, y, hills(x, y) + .08), mat((.015, .09, .012), .8, bump=1), 8)
        path = []
        for j, y in enumerate((-2, -.7, .7, 2)):
            xs = [-3 + i * .857 for i in range(8)]
            path += [(x, y) for x in (xs if j % 2 == 0 else xs[::-1])]
        shots = [box((.8, 1.1, .015), (x, y, .62), mat((.5, .8, 1), emit=1, alpha=.22), bev=0) for x, y in path]
        def frame(t):
            k = min(len(path) - 1, int(t * len(path)))
            d.location = (*path[k], 1.8)
            for i, o in enumerate(shots): o.hide_render = i > k
    elif C == 9:  # control points: true (white) vs measured (red)
        terrain(lambda x, y: .3 * hills(x, y))
        pairs = []
        for x in (-2.6, 0, 2.6):
            for y in (-1.6, 1.4):
                z = .3 * hills(x, y)
                rod((x, y, z), (x, y, z + .5), .03, mat((.8, .8, .8)))
                ball(.13, (x, y, z + .55), mat((1, 1, 1), emit=1), 24)
                ex, ey = random.uniform(-.55, .55), random.uniform(-.55, .55)
                pairs.append((ball(.11, (x, y, z + .55), mat((1, .02, .01), emit=3), 24), beam((1, .7, .05)), x, y, z + .55, ex, ey))
        def frame(t):
            k = min(1, t * 1.7)
            for o, line, x, y, z, ex, ey in pairs:
                o.location = (x + ex * k, y + ey * k, z); aim(line, (x, y, z), (x + ex * k + .001, y + ey * k, z))
    elif C == 10:  # hyperspectral cube: one image per wavelength
        space()
        cells = [(i, j, random.random()) for i in range(10) for j in range(7)]
        layers = []
        for k in range(12):
            layer = []
            for i, j, w in cells:
                v = .15 + .75 * abs(math.sin(w * 3 + k * .5 * (1 + (i > 4))))
                layer.append(box((.36, .36, .06), (-1.8 + i * .4, -1.2 + j * .4, 0), mat(hsv(.78 - k * .07, .85, v), .5, emit=.6), bev=.008))
            layers.append(layer)
        cam = ((5.5, -8, 5), (0, 0, .2), 52)
        def frame(t):
            gap = .09 + .3 * math.sin(math.pi * t)
            for k, layer in enumerate(layers):
                for o in layer: o.location.z = (k - 5.5) * gap
    elif C == 11:  # change detection: shrinking lake
        bed = lambda x, y: .25 * (x * x / 6 + y * y / 3) - .6 + .06 * math.sin(3 * x) * math.sin(4 * y)
        o = terrain(bed, (.25, .17, .08))
        red = mat((1, .03, .01), .7, emit=.8); o.data.materials.append(red)
        water = box((8, 6, .02), (0, 0, 0), mat((.004, .07, .13), .05, bump=.08, scale=6), bev=0)
        faces = [(p, p.center.z) for p in o.data.polygons]
        def frame(t):
            level = .15 - .5 * min(1, t * 1.5); water.location.z = level
            for p, z in faces: p.material_index = int(t > .7 and level < z < .15)
    elif C == 12:  # target detection with true and false alarms
        terrain(lambda x, y: 0, (.1, .13, .05))
        marks = []
        for i in range(16):
            x, y = -3.3 + (i % 4) * 2.2 + random.uniform(-.4, .4), -2.2 + (i // 4) * 1.45
            house = i % 3 != 0
            if house:
                box((.5, .4, .3), (x, y, .15), mat((.6, .6, .62), .6))
                box((.54, .44, .1), (x, y, .35), mat((.35, .06, .03), .6))
            else:
                ball(.3, (x, y, .15), mat((.02, .1, .015), .9, bump=1), 16).scale.z = .7
            if house or i == 6:
                col = (.02, 1, .1) if house else (1, .03, .02)
                m = mat(col, emit=4)
                frame_parts = [box((.9, .05, .05), (x, y + s * .4, .5), m) for s in (-1, 1)]
                frame_parts += [box((.05, .8, .05), (x + s * .45, y, .5), m) for s in (-1, 1)]
                marks.append((frame_parts, x))
        scan = box((.05, 6, .05), (0, 0, .7), mat((.3, .8, 1), emit=5))
        def frame(t):
            sx = -4 + 8.5 * t; scan.location.x = sx
            for parts, x in marks:
                for o in parts: o.hide_render = x > sx
    elif C == 13:  # open pit: blocks removed bench by bench
        cols = [(.3, .2, .1), (.22, .14, .09), (.15, .12, .11), (.35, .26, .13), (.1, .09, .09)]
        ms = [mat(c, .95, bump=1, scale=18) for c in cols]
        blocks = []
        for i in range(16):
            for j in range(12):
                x, y = -3.75 + i * .5, -2.75 + j * .5
                depth = max(0, 5 - int(math.hypot(x / 1.35, y) * 2))
                for k in range(5):
                    o = box((.49, .49, .24), (x, y, -.12 - k * .25), ms[k])
                    if k < depth: blocks.append((o, k + .3 * random.random()))
        box((8, 6, .1), (0, 0, -1.3), ms[4]); d = drone(); blocks.sort(key=lambda b: b[1]); cam = ((0, -8, 7), (0, 0, -.5), 46)
        def frame(t):
            n = int(len(blocks) * min(1, t * 1.25))
            for i, (o, _) in enumerate(blocks): o.hide_render = i < n
            d.location = (2.5 * math.cos(t * math.tau), 1.6 * math.sin(t * math.tau), 1.6)
    elif C == 14:  # passive microwave: dry soil emits more than wet soil
        box((3.4, 3, .6), (-1.9, 0, -.3), mat((.3, .17, .07), .95, bump=1.2, scale=16))
        box((3.4, 3, .6), (1.9, 0, -.3), mat((.05, .028, .015), .25, bump=.8, scale=16))
        sat = satellite(.55); sat.location = (0, 0, 3.4)
        waves = []
        for x, power in ((-1.9, 1.0), (1.9, .4)):
            for k in range(4):
                bpy.ops.mesh.primitive_torus_add(major_radius=.8, minor_radius=.012 + .025 * power, major_segments=96)
                o = bpy.context.object; o.data.materials.append(mat((1, .35, .03), emit=1 + 5 * power)); waves.append((o, x, k / 4))
        def frame(t):
            for o, x, phase in waves:
                u = (t * 2 + phase) % 1; o.location = (x * (1 - .7 * u), 0, .1 + 2.6 * u); o.scale = (1 - .5 * u,) * 3
    elif C == 15:  # radar altimeter over a moving sea
        space()
        o = terrain(lambda x, y: 0, (.004, .07, .14)); o.data.materials[0] = mat((.004, .07, .14), .08, bump=.25, scale=9)
        sat = satellite(.65); sat.location = (0, 0, 3.6)
        down, up = beam((1, .7, .05), .05), beam((.1, .8, 1), .05)
        base = [(v, v.co.x, v.co.y) for v in o.data.vertices]
        cam = ((0, -11, 4.5), (0, 0, 1.9), 42)
        def frame(t):
            for v, x, y in base:
                v.co.z = .16 * math.sin(1.8 * x + y - t * math.tau) + .07 * math.sin(3.5 * y - 2 * t * math.tau)
            u = (t * 2) % 1; top, low = 3.2, .15
            going = u < .5; z = top - (top - low) * (u * 2 if going else 2 - u * 2)
            down.hide_render = not going; up.hide_render = going
            aim(down if going else up, (0, 0, z), (0, 0, z + .45))
    elif C == 16:  # Beer-Lambert attenuation through the atmosphere
        space()
        terrain(lambda x, y: .2 * hills(x, y) - .4, (.06, .1, .03))
        box((8, 3, 1.6), (0, 0, 1.3), mat((.35, .55, .9), emit=.15, alpha=.12), bev=0)
        for _ in range(220):
            ball(random.uniform(.015, .045), (random.uniform(-3.8, 3.8), random.uniform(-1.4, 1.4), random.uniform(.55, 2.05)), mat((.7, .8, 1), emit=.6), 6)
        photons = [(ball(.05, (0, 0, 0), mat((1, .75, .1), emit=6), 8), random.uniform(-.7, .7), random.random(), i % 100 >= 63) for i in range(100)]
        cam = ((0, -11, 3), (0, 0, 1.1), 46)
        def frame(t):
            for o, x, phase, lost in photons:
                u = (t + phase) % 1; z = 3.6 - 4 * u; o.location = (x, -1.5, z)
                o.hide_render = lost and z < 1.2 + .6 * math.sin(phase * 40)
    else:  # C == 17: crop growth and NDVI map
        box((8, 6, .2), (0, 0, -.1), mat((.16, .09, .04), .95, bump=1, scale=14))
        plants = []
        for i in range(14):
            for j in range(9):
                x, y = -3.4 + i * .52, -2.2 + j * .55
                vigor = max(.15, min(1, .65 + .4 * math.sin(x) * math.cos(y * 1.3)))
                m = mat((.02, .2, .02), .7, bump=1, scale=20)
                plants.append((ball(.24, (x, y, .15), m, 12), m, vigor))
        def frame(t):
            grow = min(1, t * 1.8)
            for o, m, v in plants:
                o.scale = (.2 + grow * v,) * 3
                paint(m, hsv(.33 * v * grow) if t > .6 else (.02, .1 + .15 * v, .015))

    camera(*cam)
    r = S.render; r.engine = 'CYCLES'; S.cycles.samples = 16 if os.environ.get('TEST') else 56
    S.cycles.use_denoising = True; r.use_persistent_data = True
    S.view_settings.view_transform = 'Filmic'; S.view_settings.look = 'Medium High Contrast'
    r.resolution_x, r.resolution_y, r.resolution_percentage = 960, 540, 100
    frames = []
    for f in ([int(N * .8)] if os.environ.get('TEST') else range(N)):
        frame(f / N)
        r.filepath = f'/tmp/real{C}_{f:02d}.png'; bpy.ops.render.render(write_still=True)
        frames.append(Image.open(r.filepath).convert('RGB'))
    if os.environ.get('TEST'):
        frames[0].save(f'/tmp/test{C}.png'); return
    frames[0].save(f'media/anim/real{C}.webp', save_all=True, append_images=frames[1:], duration=110, loop=0, quality=80, method=6)

def publish(c):
    js = 'patches/course4.js'
    s = open(js, encoding='utf-8').read()
    done = sorted(int(m) for m in re.findall(r'real(\d+)\.webp', ' '.join(os.listdir('media/anim'))))
    s = re.sub(r"\$\{[^{}]*\?'real':'a'\}", "${[%s].includes(i)?'real':'a'}" % ','.join(map(str, done)), s)
    head = s.split('const A=')[1].split(';')[0]
    if c in CAP and not re.search(r'[{,]%d:' % c, head):
        s = s.replace('const A={', "const A={%d:'%s'," % (c, CAP[c]))
    open(js, 'w', encoding='utf-8').write(s)
    git = lambda *a: subprocess.run(['git', *a], check=False)
    git('add', js, f'media/anim/real{c}.webp')
    if os.environ.get('GITHUB_ACTIONS'):
        git('config', 'user.name', 'github-actions'); git('config', 'user.email', 'github-actions@users.noreply.github.com')
        git('commit', '-m', f'animation for chapter {c + 1}')
        git('pull', '--rebase', '--autostash'); git('push')

def driver():
    for c in range(6, 18):
        if os.path.exists(f'media/anim/real{c}.webp'):
            continue
        if subprocess.run([sys.executable, os.path.abspath(SELF), str(c)]).returncode == 0:
            publish(c)
        else:
            print('FAILED chapter', c)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-1]))

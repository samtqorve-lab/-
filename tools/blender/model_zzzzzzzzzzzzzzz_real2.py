"""Chapters 4-6: media/anim/real{3,4,5}.webp (missing only). Helpers come from ..._real.py"""
import sys, os, math, random, subprocess, textwrap
SELF = 'tools/blender/model_zzzzzzzzzzzzzzz_real2.py'
N = 36

def render(C):
    g = {'C': C, 'math': math, 'random': random, 'glob': __import__('glob'), 're': __import__('re'), 'base64': __import__('base64')}
    src = open('tools/blender/model_zzzzzzzzzzzzzz_real.py', encoding='utf-8').read()
    exec(textwrap.dedent(src.split('def render(C):\n')[1].split('    if C == 0:')[0]), g)
    bpy, S, BG, Image, Vector, mat, box, ball, rod, sun, camera, satellite = (g[k] for k in
        'bpy S BG Image Vector mat box ball rod sun camera satellite'.split())
    T = os.environ.get('TEST')
    r = S.render; r.engine = 'CYCLES'; S.cycles.samples = 16 if T else 80
    S.cycles.use_denoising = True; r.use_persistent_data = True
    S.view_settings.view_transform = 'Filmic'; S.view_settings.look = 'Medium High Contrast'
    r.resolution_x, r.resolution_y, r.resolution_percentage = 960, 540, 100
    def shot(name):
        r.filepath = f'/tmp/r{C}_{name}.png'; bpy.ops.render.render(write_still=True)
        return Image.open(r.filepath).convert('RGB')
    dur = [90] * N

    if C == 3:  # polar (sun-synchronous) and geostationary orbits
        BG.inputs[0].default_value = (.0006, .0008, .002, 1)
        import glob, re, base64
        s = open(glob.glob('*.html')[0], encoding='utf8').read()
        open('/tmp/earth.jpg', 'wb').write(base64.b64decode(re.findall(r'data:image/jpeg;base64,([A-Za-z0-9+/=]{50000,})', s)[0]))
        earth = ball(1.6, (0, 0, 0), mat((1, 1, 1), .7, tex='/tmp/earth.jpg'), 128)
        ball(1.64, (0, 0, 0), mat((.15, .4, 1), emit=.6, alpha=.07), 96)
        sun((1.0, -.7, 0), 4.5)
        def ring(rad, col, rot):
            bpy.ops.mesh.primitive_torus_add(major_radius=rad, minor_radius=.008, major_segments=160)
            o = bpy.context.object; o.rotation_euler = rot; o.data.materials.append(mat(col, emit=2.5))
        ring(2.05, (1, .65, .1), (math.pi / 2, 0, .6)); ring(3.9, (.1, .55, 1), (0, 0, 0))
        polar, geo = satellite(.22), satellite(.3)
        camera((0, -11.5, 4.4), (0, 0, 0), 48)
        def frame(f):
            t = f / N; a = t * math.tau
            p = Vector((2.05 * math.cos(a * 2), 0, 2.05 * math.sin(a * 2))); p.rotate(__import__('mathutils').Euler((0, 0, .6)))
            polar.location = p
            ga = -2.2 + a
            geo.location = (3.9 * math.cos(ga), 3.9 * math.sin(ga), 0)
            earth.rotation_euler = (0, 0, a)  # one turn per loop, same as the geostationary satellite
            return shot(f'{f:02d}')
        frames = [frame(f) for f in ([4] if T else range(N))]
    else:  # one aerial landscape, then resolution (4) or processing chain (5)
        sun((.7, .5, .3), 3.5); BG.inputs[0].default_value = (.4, .55, .8, 1); BG.inputs[1].default_value = .6
        classes = {}  # material -> (false colour NIR-R-G, class colour)
        def m(col, false, cls, **k):
            x = mat(col, **k); classes[x] = (false, cls); return x
        veg, urban, water, bare = (.02, .55, .05), (.8, .05, .05), (.02, .12, .8), (.75, .5, .08)
        box((17, 10, .1), (0, 0, -.06), m((.22, .15, .07), (.12, .2, .15), bare, rough=.95, bump=.8, scale=20), bev=0)
        for i in range(6):
            for j in range(4):
                crop = random.random() < .6
                col = random.choice([(.04, .16, .02), (.09, .22, .03), (.02, .1, .02)]) if crop else random.choice([(.35, .24, .09), (.2, .11, .05)])
                box((2.55, 2.2, .04), (-6.8 + i * 2.72, -3.55 + j * 2.37, .01),
                    m(col, (.6, .03, .05) if crop else (.2, .3, .25), veg if crop else bare, rough=.9, bump=.7, scale=35), bev=0)
        wm = m((.004, .045, .075), (.002, .012, .03), water, rough=.06, bump=.05, scale=5)
        river = [(x, 1.3 * math.sin(x * .45) - .3, .06) for x in [-9 + .5 * i for i in range(37)]]
        for a, b in zip(river, river[1:]):
            rod(a, b, .45, wm).scale.x = .12
            ball(.45, b, wm, 24).scale.z = .12
        road = m((.04, .04, .045), (.05, .08, .1), urban, rough=.8)
        box((.28, 10, .1), (2.2, 0, .08), road, bev=0)
        roofs = [m((.45, .08, .04), (.1, .35, .3), urban, rough=.6), m((.55, .55, .55), (.45, .55, .55), urban, rough=.5)]
        for i in range(70):
            x, y = 2.7 + (i % 10) * .42, 1.5 + (i // 10) * .45
            box((.27, .3, random.uniform(.15, .4)), (x, y, .2), random.choice(roofs))
        leaf = m((.012, .08, .01), (.45, .01, .03), veg, rough=.8, bump=1, scale=20)
        for _ in range(380):
            x, y = random.gauss(-4.6, 1.2), random.gauss(2.6, .8)
            ball(random.uniform(.1, .2), (x, y, .16), leaf, 10)
        camera((0, -3.2, 15), (0, -.1, 0), 40)
        natural = shot('nat')
        if C == 4:
            levels = [(64, 'a'), (40, 'b'), (24, 'c'), (12, 'd'), (6, 'e'), (1, 'f')]
            frames = [natural.resize((960 // k, 540 // k), Image.BOX).resize((960, 540), Image.NEAREST) for k, _ in levels]
            dur = [1100] * 5 + [2500]
        else:
            def recolour(i, flat):
                for x, c in classes.items():
                    col = (*c[i], 1); I = x.node_tree.nodes['Principled BSDF'].inputs
                    I['Base Color'].default_value = (0, 0, 0, 1) if flat else col
                    if flat:
                        I['Emission Color'].default_value = col; I['Emission Strength'].default_value = 1
                        I['Specular IOR Level'].default_value = 0
            recolour(0, False); false = shot('nir')
            S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
            recolour(1, True); labels = shot('cls')
            frames, dur = [], []
            for a, b in ((natural, false), (false, labels), (labels, natural)):
                frames.append(a); dur.append(1400)
                for k in range(1, 14):
                    x = 960 * k // 14; im = a.copy(); im.paste(b.crop((0, 0, x, 540)), (0, 0))
                    im.paste((255, 255, 255), (x - 2, 0, x + 2, 540)); frames.append(im); dur.append(80)
    if T:
        frames[2 if C == 4 else 28 if C == 5 else 0].save(f'/tmp/test{C}.png'); return
    os.makedirs('media/anim', exist_ok=True)
    frames[0].save(f'media/anim/real{C}.webp', save_all=True, append_images=frames[1:], duration=dur, loop=0, quality=80, method=6)

def driver():
    for c in (3, 4, 5):
        p = f'media/anim/real{c}.webp'
        if not os.path.exists(p):
            subprocess.check_call([sys.executable, os.path.abspath(SELF), str(c)])
        subprocess.run(['git', 'add', p], check=True)
    js = 'patches/course4.js'
    s = open(js, encoding='utf-8').read()
    if "i<6?" not in s:
        s = s.replace("i<3?'real'", "i<6?'real'")
        s = s.replace('const A={', "const A={4:'تفکیک مکانی: از پیکسل درشت تا ریز',5:'تصویر طبیعی ← ترکیب NIR-R-G ← نقشهٔ طبقه‌بندی (سبز: گیاه، آبی: آب، قرمز: ساخته‌شده، زرد: خاک)',")
        open(js, 'w', encoding='utf-8').write(s)
    subprocess.run(['git', 'add', js], check=True)

if __name__ == '<run_path>':
    driver()
elif __name__ == '__main__' and sys.argv[-1].isdigit():
    render(int(sys.argv[-1]))

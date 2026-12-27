"""صحنه‌های تکمیلی ارائهٔ نفوذ به خاک. اجرا: python pen_more.py SCENE [--test]"""
import sys
exec(open('tools/blender/pen_render.py', encoding='utf-8').read().split('bpy.ops.wm.read_factory_settings')[0])
N = 30
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
space = SC in ('grace', 'swarm')
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
bg = W.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (.004, .007, .02, 1) if space else (.32, .16, .09, 1) if SC == 'mars' else (.1, .18, .35, 1)
bg.inputs['Strength'].default_value = .8
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.8; sun.angle = .02
so = bpy.data.objects.new('sun', sun); S.collection.objects.link(so); so.rotation_euler = (.8, -.5, .3)
random.seed(11)
ups = []
cp, ct = (1.4, -10.8, 3.0), (0, .3, .3)

def ball(r, p, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=48, ring_count=24)
    o = add(bpy.context.object, m); bpy.ops.object.shade_smooth(); return o
def group(p):
    before = set(S.collection.objects)
    satellite((0, 0, 0))
    e = bpy.data.objects.new('e', None); S.collection.objects.link(e)
    for o in set(S.collection.objects) - before - {e}: o.parent = e
    e.location = p; return e
def ground(col, depth=2.4):
    soil(0, 7.6, col, depth); terrain(7.6, 0, 2.2, mat('g', col, .95, grain=1), dunes)
def ray(a, b, color, lam=.35, amp=.1):
    ups.append(wave([(a, b, 1, amp/.11, amp/.11)], color, lam))
green, blue, red, yellow = (.1, 1, .3), (.1, .55, 1), (1, .12, .05), (1, .75, .1)
sand, rock = (.55, .34, .14), (.13, .12, .12)

if SC == 'layer':  # دو بازتاب: ۷٪ از سطح و ۴٪ از مرز ماسه/سنگ
    soil(0, 7.6, sand, 1.3); soil(0, 7.6, rock, 1.2, 'r').location.z = -1.92
    terrain(7.6, 0, 2.2, mat('g', sand, .95, grain=1), dunes); satellite((-2.6, .4, 2.55))
    ray((-2.4, -.06, 2.3), (-.4, -.06, 0), green, .42)
    ray((-.4, -.06, 0), (.15, -.06, -1.32), green, .24)
    ray((-.4, -.06, 0), (1.6, -.06, 2.3), yellow, .42, .035)
    ray((.15, -.06, -1.32), (.7, -.06, 0), red, .24, .028)
elif SC == 'smos':  # سنجندهٔ غیرفعال: خاک خشک گسیل ریزموج بیشتری دارد
    for x, col, a in ((-1.9, sand, .13), (1.9, (.1, .055, .02), .045)):
        soil(x, 3.6, col, name=str(x))
        for dx in (-.9, 0, .9):
            ray((x+dx, -.06, -.3), (x*.15+dx*.2, -.06, 2.2), yellow, .36, a)
    satellite((0, .2, 2.7))
elif SC == 'nisar':  # دو بسامد L و S و نوار برداشت متحرک
    ground((.12, .22, .06)); s = group((0, .8, 2.6))
    sw = box((1.2, 2.2, .03), (0, 1.1, .14), mat('sw', blue, emit=2, alpha=.4))
    a, b = tube([(0, 0, 0), (.5, 0, -2.5)], .012, mat('l', green, emit=4)), tube([(0, 0, 0), (1.5, 0, -2.5)], .012, mat('s', yellow, emit=4))
    def move(t):
        x = -3 + 4.6*t; s.location.x = x; sw.location.x = x + 1; a.location = b.location = (x, -.06, 2.4)
    ups.append(move)
elif SC == 'faraday':  # چرخش صفحهٔ قطبش فقط هنگام عبور از یونوسفر
    box((2.6, 2.6, 2.6), (0, 0, 0), mat('io', (.3, .1, .8), alpha=.07, emit=.6), .5)
    tube([(-3.6, 0, 0), (3.6, 0, 0)], .008, mat('ax', (.7, .7, .7), emit=1))
    am = mat('arr', yellow, emit=3); arrows = []
    for i in range(30):
        x = -3.5 + i*.24; ang = math.radians(100)*min(1, max(0, (x+1.3)/2.6))
        d = Vector((0, math.sin(ang), math.cos(ang)))
        arrows.append((tube([-d*.75, d*.75], .022, am), x, d))
    def pulse(t):
        for o, x, d in arrows:
            o.location.x = x; k = math.cos(math.tau*(x/1.4 - t*2)); o.scale = (1, k, k)
    ups.append(pulse); cp, ct = (-6.5, -8.5, 3.0), (0, 0, 0)
elif SC == 'bio':  # P از تاج درختان می‌گذرد؛ C در تاج متوقف می‌شود
    ground((.25, .15, .06), 1.6)
    leaf, wood = mat('lf', (.03, .2, .03), .8, grain=1, scale=25), mat('wd', (.12, .06, .02), .9, grain=1)
    for i in range(26):
        x, y, h = random.uniform(-3.5, 3.5), random.uniform(.25, 1.9), random.uniform(.6, 1.05)
        tube([(x, y, 0), (x, y, h)], .04, wood)
        for k in range(4):
            ball(random.uniform(.17, .28), (x+random.uniform(-.15, .15), y+random.uniform(-.1, .1), h+random.uniform(-.05, .3)), leaf).scale.z = .8
    satellite((-2.8, .4, 2.6))
    ray((-2.6, -.1, 2.3), (-1.3, -.1, 1.1), red, .2)
    ray((-1.6, -.1, 2.5), (1.3, -.1, 0), blue, .8, .14)
elif SC == 'grace':  # تغییر فاصلهٔ دو ماهواره روی ناهنجاری جرم
    ball(1.7, (0, 0, 0), mat('e', (.03, .15, .35), .55, grain=.4, scale=1.6))
    ball(.42, (0, -1.38, .55), mat('m', red, emit=.8, alpha=.85))
    pair = [group((0, 0, 0)), group((0, 0, 0))]
    for p in pair: p.scale = (.34,)*3
    link = []
    lm = mat('lk', green, emit=5)
    def orbit(t):
        m = -math.pi/2; pts = []
        for p, off in zip(pair, (-.28, .28)):
            a = m - 1.3 + 2.6*t + off
            a += .35*(m - a)*math.exp(-(m - a)**2/.12)
            p.location = (2.35*math.cos(a), 2.35*math.sin(a), .75); pts.append(p.location.copy())
        for o in link: bpy.data.objects.remove(o)
        link[:] = [tube(pts, .014, lm)]
    ups.append(orbit); cp, ct = (0, -8.5, 3.4), (0, -.5, .2)
elif SC == 'swarm':  # سه ماهواره و خطوط میدان مغناطیسی
    ball(1.3, (0, 0, 0), mat('e', (.03, .15, .35), .55, grain=.4, scale=1.6))
    fm = mat('f', (.5, .2, 1), emit=2.5)
    for L in (2.0, 2.9, 3.9):
        for j in range(8):
            ph = j*math.tau/8; pts = []
            for i in range(61):
                th = math.asin(math.sqrt(1.3/L)) + (math.pi - 2*math.asin(math.sqrt(1.3/L)))*i/60
                r = L*math.sin(th)**2
                pts.append((r*math.sin(th)*math.cos(ph), r*math.sin(th)*math.sin(ph), r*math.cos(th)))
            tube(pts, .007, fm)
    sats = [group((0, 0, 0)) for _ in range(3)]
    for p in sats: p.scale = (.25,)*3
    def orbit(t):
        for p, (r, off, x) in zip(sats, ((1.75, 0, -.3), (1.75, 0, .3), (2.05, 2.4, .9))):
            a = math.tau*t + off
            p.location = (x, r*math.cos(a), r*math.sin(a))
    ups.append(orbit); cp, ct = (5.5, -9, 2.5), (0, 0, 0)
elif SC == 'mars':  # صداگیر راداری: لایه‌های یخ و رسوب
    for k, col in enumerate(((.42, .13, .05), (.55, .7, .8), (.3, .1, .05), (.6, .75, .85), (.2, .07, .04))):
        soil(0, 7.6, col, .46, f'm{k}').location.z = -.25 - .47*k
    terrain(7.6, 0, 2.2, mat('g', (.42, .13, .05), .95, grain=1), dunes); s = group((0, .2, 2.5))
    cur = []
    cols = [mat('c%d' % i, yellow, emit=4) for i in range(1)]
    def scan(t):
        x = -2.8 + 5.6*t; s.location.x = x
        for o in cur: bpy.data.objects.remove(o)
        cur.clear()
        for k, z in enumerate((0, -.47, -.94, -1.41)):
            u = (t*4 - k*.18) % 1; w = .2 + .5*u
            cur.append(tube([(x-w, -.07, z), (x, -.07, z+.07), (x+w, -.07, z)], .018, cols[0]))
        cur.append(tube([(x, -.07, 2.1), (x, -.07, -1.41)], .006, cols[0]))
    ups.append(scan)
elif SC == 'mine':  # نشانهٔ سطحی از ماهواره، تأیید کانسار با حفاری
    ground(sand)
    ore = mat('ore', (.85, .45, .08), .3, 1, grain=1, scale=10)
    for i in range(45):
        ball(random.uniform(.13, .3), (.9+random.gauss(0, .45), -.02, -1.55+random.gauss(0, .17)), ore).scale.y = .4
    ball(.55, (.9, .5, .02), mat('al', (.75, .2, .08), .9, grain=1)).scale.z = .08
    st = mat('st', (.55, .56, .6), .3, 1)
    for dx in (-.35, .35): tube([(.9+dx, -.15, 0), (.9, -.15, 1.2)], .025, st)
    rod = []
    def drill(t):
        for o in rod: bpy.data.objects.remove(o)
        rod[:] = [tube([(.9, -.34, 1.1), (.9, -.34, -1.6*min(1, t*1.3))], .045, st)]
    ups.append(drill); satellite((-2.6, .4, 2.55))
    ray((-2.4, -.06, 2.3), (.3, -.06, .05), blue, .4)
else:
    raise SystemExit('unknown scene')

cam = bpy.data.cameras.new('c'); cam.lens = 49
co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.samples = 12 if TEST else 48
S.cycles.use_denoising = True; S.cycles.transparent_max_bounces = 32; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = (480, 360) if TEST else (960, 720)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
os.makedirs('media/pres', exist_ok=True)
frames = []
for f in ([20] if TEST else range(N)):
    for u in ups: u(f/N)
    sway = .5*math.sin(math.tau*f/N)
    co.location = (cp[0] + sway, cp[1], cp[2])
    co.rotation_euler = (Vector(ct) - co.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.filepath = f'/tmp/{SC}_{f:02d}.png'; bpy.ops.render.render(write_still=True)
    frames.append(Image.open(S.render.filepath).convert('RGB'))
if not TEST:
    frames[0].save(f'media/pres/{SC}.webp', save_all=True, append_images=frames[1:], duration=130, loop=0, quality=84, method=6)

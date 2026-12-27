"""صحنه‌های اسلایدهای تکمیلی. اجرا: python pen_extra.py SCENE [--test]"""
import sys
exec(open('tools/blender/pen_render.py', encoding='utf-8').read().split('bpy.ops.wm.read_factory_settings')[0])
N = 30
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True
bg = W.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.1, .18, .35, 1); bg.inputs['Strength'].default_value = .8
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.8; sun.angle = .02
so = bpy.data.objects.new('sun', sun); S.collection.objects.link(so); so.rotation_euler = (.8, -.5, .3)
random.seed(5)
ups = []
sand = (.55, .34, .14)
green, blue, yellow = (.1, 1, .3), (.1, .55, 1), (1, .75, .1)
def ray(a, b, color, lam=.35, amp=.1):
    ups.append(wave([(a, b, 1, amp/.11, amp/.11)], color, lam))
def stone(r, p, m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=p)
    return add(bpy.context.object, m)

if SC == 'rough':  # چپ: سطح صاف (بازتاب آینه‌ای)؛ راست: سطح زبر (پراکنش)
    soil(-1.9, 3.6, sand, 1.6, 'a'); soil(1.9, 3.6, sand, 1.6, 'b')
    terrain(3.6, 0, 2.2, mat('g1', sand, .7, grain=.3), lambda x, y: 0)[0].location.x = -1.9
    terrain(3.6, 0, 2.2, mat('g2', sand, .95, grain=1), lambda x, y: .09*math.sin(13*x)*math.sin(11*y) + .05*math.sin(23*x+5*y))[0].location.x = 1.9
    satellite((-3.0, .4, 2.55)); satellite((.7, .4, 2.55))
    ray((-3.2, -.06, 2.1), (-1.6, -.06, .05), yellow)
    ray((-1.6, -.06, .05), (0, -.06, 1.9), yellow)
    ray((.3, -.06, 2.1), (1.9, -.06, .12), yellow)
    for end in ((.4, 1.5), (1.4, 1.9), (2.5, 1.9), (3.3, 1.2)):
        ray((1.9, -.06, .12), (end[0], -.06, end[1]), green, .3, .07)
elif SC == 'pol':  # بازگشت سطحی هم‌قطب؛ پراکنش حجمی قطبش را می‌چرخاند
    soil(0, 7.6, sand, 2.2)
    terrain(7.6, 0, 2.2, mat('g', sand, .95, grain=1), dunes)
    rm = mat('rk', (.16, .14, .13), .9, grain=1)
    for _ in range(28):
        stone(random.uniform(.07, .17), (random.gauss(.9, .5), -.03, random.uniform(-1.6, -.5)), rm)
    satellite((-2.7, .4, 2.55))
    def arrows(a, b, axis, color):
        a, b, axis = Vector(a), Vector(b), Vector(axis).normalized(); m = mat('p', color, emit=4); made = []
        for i in range(11):
            o = tube([-axis*.22, axis*.22], .018, m); made.append(o)
        def update(t):
            for i, o in enumerate(made):
                u = (i + t*3 % 1) / 11
                o.location = a.lerp(b, u); k = math.cos(math.tau*(u*3 - t*3)); o.scale = (k, k, k)
        ups.append(update)
    arrows((-2.5, -.1, 2.2), (-.6, -.1, .05), (.76, 0, .64), yellow)
    arrows((-.6, -.1, .05), (.9, -.1, 2.2), (-.82, 0, .57), yellow)
    arrows((-.6, -.1, .05), (.9, -.1, -1.0), (.6, 0, .8), yellow)
    arrows((.9, -.1, -1.0), (2.9, -.1, 2.0), (0, 1, .25), green)
elif SC == 'thermal':  # دیوار مدفون: روز سطح بالای آن خنک‌تر، شب گرم‌تر
    soil(0, 7.6, sand, 2.2)
    terrain(7.6, 0, 2.2, mat('g', sand, .95, grain=1), lambda x, y: 0)
    bm = mat('br', (.2, .18, .17), .9, grain=1)
    for i in range(4):
        for j in range(3):
            box((.33, .2, .2), (-.5 + j*.35 + (i % 2)*.1, -.03, -.45 - i*.22), bm)
    patch = mat('hot', (1, .1, .02), alpha=.8, emit=1.5)
    box((1.15, 2.2, .02), (-.1, 1.1, .03), patch)
    pb = patch.node_tree.nodes['Principled BSDF']
    orb = stone(.22, (0, 1, 2), mat('orb', yellow, emit=6))
    def day(t):
        d = math.cos(math.tau*t)  # +1 ظهر، -1 نیمه‌شب
        k = (d + 1) / 2
        sun.energy = .25 + 4*k
        bg.inputs['Color'].default_value = (.006 + .15*k, .01 + .27*k, .03 + .45*k, 1)
        col = (.05, .3, 1, 1) if d > 0 else (1, .1, .02, 1)
        pb.inputs['Base Color'].default_value = col; pb.inputs['Emission Color'].default_value = col
        pb.inputs['Alpha'].default_value = .85*abs(d)
        orb.location = (3*math.sin(math.tau*t), 1, 2.3*d)
    ups.append(day)
elif SC == 'field':  # GPR روی زمین، سپس مقایسه با گمانه
    soil(0, 7.6, (.13, .12, .12), 1.2, 'r').location.z = -1.62
    soil(0, 7.6, sand, 1.0)
    lay = lambda x: -.85 - .2*math.sin(1.4*x)
    pts = [(-3.7 + i*.1, -.05, lay(-3.7 + i*.1)) for i in range(75)]
    tube(pts, .02, mat('lay', (.3, .15, .06), .9))
    terrain(7.6, 0, 2.2, mat('g', sand, .95, grain=1), lambda x, y: 0)
    cart = [box((.7, .35, .18), (0, -.05, .2), mat('cart', (.9, .35, .02), .4, .3))]
    for dx in (-.28, .28):
        cart.append(stone(.1, (dx, -.24, .1), mat('wh', (.02, .02, .02), .8)))
    base = [o.location.x for o in cart]
    st = mat('st', (.55, .56, .6), .3, 1); em = mat('em', green, emit=4); cur = []
    def survey(t):
        x = -3 + 4.6*min(1, t/.65)
        for o, b in zip(cart, base): o.location.x = b + x
        for o in cur: bpy.data.objects.remove(o)
        cur.clear()
        done = [p for p in pts if p[0] <= x]
        if len(done) > 1: cur.append(tube([(p[0], -.08, p[2]) for p in done], .032, em))
        if t < .65:
            u = (t*9) % 1; z = lay(x)*u
            cur.append(tube([(x - .2, -.08, z + .06), (x, -.08, z), (x + .2, -.08, z + .06)], .015, em))
        else:
            depth = 1.3*min(1, (t - .65)/.25)
            cur.append(tube([(2.2, -.1, .9), (2.2, -.1, .9 - .9 - depth)], .05, st))
    ups.append(survey)
else:
    raise SystemExit('unknown scene')

cam = bpy.data.cameras.new('c'); cam.lens = 49
co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.samples = 12 if TEST else 48
S.cycles.use_denoising = True; S.cycles.transparent_max_bounces = 16; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = (480, 360) if TEST else (960, 720)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
os.makedirs('media/pres', exist_ok=True)
frames = []
for f in ([13] if TEST else range(N)):
    for u in ups: u(f/N)
    co.location = (1.4 + .5*math.sin(math.tau*f/N), -10.8, 3.0)
    co.rotation_euler = (Vector((0, .3, .3)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.filepath = f'/tmp/{SC}_{f:02d}.png'; bpy.ops.render.render(write_still=True)
    frames.append(Image.open(S.render.filepath).convert('RGB'))
if not TEST:
    frames[0].save(f'media/pres/{SC}.webp', save_all=True, append_images=frames[1:], duration=140, loop=0, quality=84, method=6)

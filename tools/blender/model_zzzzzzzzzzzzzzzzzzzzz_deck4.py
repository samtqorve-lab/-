import bpy, math, os, sys, json, subprocess, tempfile
from math import sin, cos, pi, exp, hypot
from mathutils import Vector
try:
    from PIL import Image
except ImportError:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pillow'])
    from PIL import Image
DRY = os.environ.get('DRY')
N = 16  # frames per animation

WATER, SOIL, SAND, GREEN, DARK, WHITE, RED, YEL, BLUE, GREY, BLACK, PURP = (
    (.02,.18,.6), (.3,.17,.07), (.65,.48,.22), (.05,.3,.04), (.02,.1,.02), (.8,.8,.8),
    (.7,.03,.02), (.9,.65,.02), (.03,.35,.9), (.25,.25,.27), (.01,.01,.01), (.3,.08,.6))

def rnd(x, y, k=0): return (sin(x*12.9+y*78.2+k*37.7)*43758.5) % 1
def rainbow(v):
    v %= 1
    return tuple(round(.45+.45*cos(6.283*(v-s)), 1) for s in (0, .33, .66))
def bowl(x, y, s=4): return exp(-(x*x+y*y)/(s*s))
def lake(x, y): return (x/3.5)**2 + (y/7)**2
def kind(x, y): return 0 if (x+4)**2+(y+4)**2 < 14 else 1 if x+y > 4 else 3 if x > 1 and y < -2 else 2
KC = [WATER, GREEN, SAND, GREY]
flat = lambda x, y, p: .3
land = lambda x, y, p: KC[kind(x, y)]

# particles: (x, y, z, size, colour)
def sats(n, r=8.5, z=4):
    return lambda p: [q for i in range(n) for a in [2*pi*(p/n+i/n)] for q in (
        (r*cos(a), r*sin(a), z, .45, YEL), (r*cos(a)+.8, r*sin(a), z, .3, BLUE), (r*cos(a)-.8, r*sin(a), z, .3, BLUE),
        (r*cos(a)*.6, r*sin(a)*.6, z*.55, .2, PURP))]
def flyer(p): x = -8+16*p; return [(x, 0, 7, .6, YEL), (x, 1.2, 7, .4, BLUE), (x, -1.2, 7, .4, BLUE)] + [(x*(1-k/8), 0, 7-k*.8, .15, PURP) for k in range(1, 8)]
def trees(hf=lambda x: 0, s=1.0):
    return [q for x in (-6, -2, 2, 6) for y in (-4, 2) for z in [hf(x)] for q in (
        (x, y, z+.8, .25*s, SOIL), (x, y, z+1.5, .25*s, SOIL), (x, y, z+2.6, 1.0*s, GREEN))]

S = []  # (deck id, slide, caption, height, colour, particles)
def add(d, slide, cap, h=flat, c=land, pt=None): S.append((d, slide, cap, h, c, pt or (lambda p: [])))

# NISAR
globe = lambda x, y, p: 3.5*math.sqrt(max(0, 1-(x*x+y*y)/36))+.1
gcol = lambda x, y, p: GREEN if x*x+y*y < 36 and sin(x*.8+p*6.28)+cos(y*.9) > .5 else WATER if x*x+y*y < 36 else BLACK
add('rsn', 1, 'مدار و گذر ماهواره', globe, gcol, sats(1))
add('rsn', 3, 'شکل‌گیری کاسهٔ فرونشست', lambda x,y,p: 2.5-2.2*p*bowl(x,y), lambda x,y,p: RED if p*bowl(x,y) > .5 else SAND)
add('rsn', 14, 'نوارهای تداخل‌نگاشت', lambda x,y,p: 2-1.6*p*bowl(x,y,5), lambda x,y,p: rainbow(3*p*bowl(x,y,5)))
add('rsn', 21, 'تأخیر جوی', flat, land, lambda p: flyer(.5) + [(-7+14*p+cos(i)*1.8, sin(i*2)*2, 3.5+sin(i*3)*.5, .9, WHITE) for i in range(12)])
# Biomass
add('rsb', 5, 'ماهوارهٔ Biomass در مدار', globe, gcol, sats(1, 8, 5))
add('rsb', 7, 'نفوذ موج بلند در تاج', flat, lambda x,y,p: SOIL, lambda p: trees() + [(x, -1, 7-((p+i/3) % 1)*6.5, .22, PURP) for x in (-6,-2,2,6) for i in range(3)])
add('rsb', 11, 'برش‌های توموگرافی', flat, lambda x,y,p: SOIL, lambda p: trees() + [(x, y, .5+3*p, .2, YEL) for x in range(-7, 8, 2) for y in (-6, -1, 5)])
add('rsb', 17, 'اثر شیب کوهستان', lambda x,y,p: .3+(x+7.5)*.3*(.5-.5*cos(2*pi*p)), lambda x,y,p: SOIL, lambda p: trees(lambda x: (x+7.5)*.3*(.5-.5*cos(2*pi*p)), .8) + flyer(.1))
# small SAR
add('rsr', 4, 'روزنهٔ مصنوعی', flat, lambda x,y,p: WHITE if hypot(x,y) < 1 else SOIL, lambda p: flyer(p) + [(-8+16*k/10, 0, 7, .2, GREY) for k in range(int(p*11))])
add('rsr', 10, 'منظومه و بازدید مکرر', globe, gcol, sats(6, 8, 4.5))
add('rsr', 11, 'پیشروی سیلاب', lambda x,y,p: .3+abs(y)*.18, lambda x,y,p: BLACK if abs(y) < 1+4*sin(pi*p) else GREEN, lambda p: [(x, y, abs(y)*.18+1, .5, WHITE) for x,y in ((-5,3),(2,-4),(5,5))])
add('rsr', 15, 'کاهش نویز لکه‌ای', flat, lambda x,y,p: (lambda v: (v,v,v))(round((.08 if x < 0 else .5) + (rnd(x,y,int(p*N))-.5)*.5*(1-p), 1) % 1))
# Urmia
water = lambda a: (lambda x,y,p: WATER if lake(x,y) < a(p) else WHITE if lake(x,y) < 1 else SOIL)
add('rsu', 6, 'تشخیص آب با پویش طیفی', flat, lambda x,y,p: (BLUE if lake(x,y) < .5 else GREY) if x < -8+16*p else (DARK if lake(x,y) < .5 else SAND), flyer)
add('rsu', 9, 'کنار رفتن ابر', flat, water(lambda p: .6), lambda p: [(-4+18*p+cos(i)*2.5, sin(i*2.3)*3, 2.5, 1.1, WHITE) for i in range(16)])
add('rsu', 10, 'ترکیب میانه', flat, lambda x,y,p: WHITE if rnd(x,y,int(p*N)) < .3*(1-p) else water(lambda q: .6)(x,y,p))
add('rsu', 13, 'عقب‌نشینی و بازگشت آب (نمایشی)', lambda x,y,p: .3 if lake(x,y) < 1 else 1, water(lambda p: .03+.8*(.5+.5*cos(2*pi*p))))
# dust
dust = lambda p, k=1: [(((i*1.7+p*16) % 16)-8, sin(i*5)*6, .8+(i % 7)*.5*k*(((i*1.7+p*16) % 16)/16), .22, SAND) for i in range(60)]
add('rsd', 4, 'برخاستن غبار با باد', flat, lambda x,y,p: SOIL, dust)
add('rsd', 5, 'غلتش، جهش و تعلیق', flat, lambda x,y,p: SOIL, lambda p: [(-7+14*p, -4, 1.2, 1.1, SOIL), (-7+14*p, 0, .8+3*abs(sin(3*pi*p)), .55, SAND), (-7+14*p, 4, 1+5*p, .25, YEL)])
add('rsd', 11, 'مسیر حرکت تودهٔ غبار', lambda x,y,p: .3+1.5*exp(-((x-2)**2)/6), lambda x,y,p: GREEN if x > 3 else SAND, lambda p: [(-7+13*p+cos(i)*1.5, -4+8*p+sin(i*2)*1.5, 3+sin(i)*.6, .6, SAND) for i in range(20)])
add('rsd', 13, 'لایهٔ غبار در ارتفاع', flat, lambda x,y,p: SOIL, lambda p: flyer(p) + [(x+sin(2*pi*p+y), y, 3, .5, SAND) for x in range(-6, 7, 3) for y in range(-6, 7, 3)])
# fire
front = lambda p: -8+17*p
add('rsf', 3, 'گسترش آتش', lambda x,y,p: .3 if x < front(p)-1 or rnd(x,y) > .5 else 1.4, lambda x,y,p: BLACK if x < front(p)-1 else YEL if x < front(p) and rnd(x,y,int(p*N)) > .5 else RED if x < front(p) else GREEN if rnd(x,y) < .5 else SAND)
add('rsf', 5, 'پیش و پس از سوختن', flat, lambda x,y,p: (RED if p > .5 else GREEN) if bowl(x,y,5) > .4 else GREEN, flyer)
add('rsf', 7, 'رده‌های dNBR', lambda x,y,p: .2+3*p*bowl(x,y,5), lambda x,y,p: RED if p*bowl(x,y,5) > .66 else (.9,.25,.01) if p*bowl(x,y,5) > .27 else YEL if p*bowl(x,y,5) > .1 else GREEN)
add('rsf', 16, 'بازرویش پوشش گیاهی', lambda x,y,p: .3+(1.2*p if rnd(x,y) < p else 0), lambda x,y,p: GREEN if rnd(x,y) < p else BLACK)
# crop
plot = lambda x,y: (int((x+8)//4) + 2*int((y+8)//4)) % 4
rows = lambda x,y: int(y+8) % 2 == 0
add('rsc', 4, 'تنش آبی در مزرعه', lambda x,y,p: .3+(1.5-1.1*p*(x > 0) if rows(x,y) else 0), lambda x,y,p: (SAND if x > 0 and p > .5 else GREEN) if rows(x,y) else SOIL)
add('rsc', 8, 'چرخهٔ رشد محصول', lambda x,y,p: .3+(2*sin(pi*p) if rows(x,y) else 0), lambda x,y,p: (YEL if p > .65 else GREEN) if rows(x,y) else SOIL)
add('rsc', 10, 'انتخاب پیکسل‌های سبز', lambda x,y,p: .3+(1.2 if plot(x,y) < 2 and x < -8+16*p else 0), lambda x,y,p: GREEN if plot(x,y) < 2 else SOIL, flyer)
add('rsc', 12, 'نقشهٔ رطوبت (نمایشی)', flat, lambda x,y,p: [RED, YEL, BLUE, SOIL][plot(x,y)] if y < -8+16*p else (GREEN if plot(x,y) < 3 else SOIL))
# foundation models
hid = lambda x,y: rnd(x,y) < .75
add('rsm', 5, 'پوشاندن و بازسازی', lambda x,y,p: .3 if not hid(x,y) or rnd(y,x) < p else 1.2, lambda x,y,p: KC[kind(x,y)] if not hid(x,y) or rnd(y,x) < p else BLACK)
add('rsm', 7, 'خوشه‌شدن بردارهای مشابه', flat, lambda x,y,p: BLACK, lambda p: [((rnd(i,1)*14-7)*(1-p)+((i % 4 in (1,3))*8-4+rnd(i,3)*2)*p, (rnd(i,2)*14-7)*(1-p)+((i % 4 > 1)*8-4+rnd(i,4)*2)*p, 1.2, .45, KC[i % 4]) for i in range(60)])
add('rsm', 12, 'جست‌وجوی مکان مشابه', lambda x,y,p: 1.6 if kind(x,y) == int(p*4) else .3, lambda x,y,p: KC[kind(x,y)] if kind(x,y) == int(p*4) else BLACK)
add('rsm', 15, 'تقسیم مکانی داده', lambda x,y,p: .3+1.5*(int(p*3) == (0 if x < 2 else 1 if x < 5 else 2)), lambda x,y,p: BLUE if x < 2 else YEL if x < 5 else RED)
# GitHub
ball = lambda x, y, z, c, s=.7: (x, y, z, s, c)
add('rsg', 5, 'ثبت پیاپی commit', flat, lambda x,y,p: BLACK, lambda p: [ball(-6+2.4*i, 0, 1.3, GREEN) for i in range(1+int(p*6))])
add('rsg', 6, 'شاخه و ادغام', flat, lambda x,y,p: BLACK, lambda p: [ball(x, 0, 1, GREEN, .3) for x in range(-7, 8)] + [ball(x, 3.5*min(1, (6-abs(x))/2), 1, YEL, .3) for x in range(-6, 7)] + [ball(-6+12*p, 3.5*min(1, (6-abs(-6+12*p))/2), 1.8, WHITE)])
add('rsg', 9, 'خط تولید Actions', lambda x,y,p: 1.5 if abs(y) < 2 and int((x+8)//4) == int(p*4) else .3, lambda x,y,p: KC[int((x+8)//4) % 4] if abs(y) < 2 else BLACK, lambda p: [ball(-7+14*p, 0, 2.6, WHITE)])
add('rsg', 13, 'نگه‌داشتن کلید در Secrets', flat, lambda x,y,p: GREEN if x > 2 else GREY, lambda p: [ball(-5+10*min(1, p*1.3), 0, 1.5, YEL, 1), ball(-3.6+10*min(1, p*1.3), 0, 1.5, YEL, .4)])

def name(d, s): return f'media/anim/bl4_{d}_{s:02d}.webp'
GRID = [(i-7.5, j-7.5) for i in range(16) for j in range(16)]

def render(d, slide, cap, h, c, pt):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    mats = {}
    def mat(col):
        if col not in mats:
            m = bpy.data.materials.new('m'); m.use_nodes = True
            b = m.node_tree.nodes['Principled BSDF']
            b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .7
            mats[col] = m
        return mats[col]
    bpy.ops.mesh.primitive_cube_add(size=1); proto = bpy.context.object
    cube = proto.data; cube.materials.append(mat(GREY))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); ico = bpy.context.object
    ball_mesh = ico.data; ball_mesh.materials.append(mat(GREY))
    bpy.data.objects.remove(proto); bpy.data.objects.remove(ico)
    def obj(mesh):
        o = bpy.data.objects.new('o', mesh); sc.collection.objects.link(o)
        o.material_slots[0].link = 'OBJECT'; return o
    tiles = [obj(cube) for _ in GRID]
    balls = [obj(ball_mesh) for _ in range(max(len(pt(f/N)) for f in range(N)))]
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
    cam.location = (10, -20, 20); cam.rotation_euler = (Vector((0,0,1))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 23; sc.camera = cam
    sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sc.collection.objects.link(sun)
    sun.data.energy = 3; sun.rotation_euler = (math.radians(40), math.radians(25), 0)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.12,.2,.35,1); bg.inputs['Strength'].default_value = .8
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 8
    r.resolution_x, r.resolution_y, r.resolution_percentage = 480, 360, 100
    r.image_settings.file_format = 'PNG'
    frames = []
    with tempfile.TemporaryDirectory() as tmp:
        for f in range(N):
            p = f/N
            for (x, y), o in zip(GRID, tiles):
                z = max(.05, h(x, y, p))
                o.location = (x, y, z/2); o.scale = (.95, .95, z); o.material_slots[0].material = mat(c(x, y, p))
            now = pt(p)
            for i, o in enumerate(balls):
                o.hide_render = i >= len(now)
                if i < len(now):
                    x, y, z, s, col = now[i]
                    o.location = (x, y, z); o.scale = (s, s, s); o.material_slots[0].material = mat(col)
            if DRY: continue
            r.filepath = os.path.join(tmp, f'{f}.png'); bpy.ops.render.render(write_still=True)
            frames.append(Image.open(r.filepath).convert('RGB'))
        if not DRY:
            frames[0].save(name(d, slide), save_all=True, append_images=frames[1:], duration=180, loop=0, quality=75)

os.makedirs('media/anim', exist_ok=True)
for spec in S:
    if DRY or not os.path.exists(name(spec[0], spec[1])):
        render(*spec)
        if not DRY: subprocess.run(['git', 'add', name(spec[0], spec[1])], check=True)

META = {}
for d, slide, cap, *_ in S: META.setdefault(d, {})[slide] = cap
JS = """/* انیمیشن‌های Blender در اسلایدهای نه ارائه (ساخته‌شده توسط model_*_deck4.py) */
(function(){
const M=__META__,U='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/anim/bl4_';
Object.keys(M).forEach(id=>{const el=document.getElementById(id);if(!el)return;const main=el.querySelector('main');
const put=()=>{if(main.querySelector('.bl4'))return;const n=+el.querySelector('header b').textContent.split('/')[0].trim().replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const cap=M[id][n],h=main.querySelector('h2');if(!cap||!h)return;
const f=document.createElement('figure');f.className='bl4';f.style.cssText='margin:8px auto;max-width:480px';
f.innerHTML='<img src="'+U+id+'_'+String(n).padStart(2,'0')+'.webp" alt="'+cap+'" style="width:100%;border-radius:12px"><figcaption><small>انیمیشن Blender (طرح‌وار): '+cap+'</small></figcaption>';
f.querySelector('img').onerror=()=>f.remove();h.after(f)};
new MutationObserver(put).observe(main,{childList:true});});
})();
"""
if not DRY:
    open('patches/pres-bl4.js', 'w', encoding='utf-8').write(JS.replace('__META__', json.dumps(META, ensure_ascii=False)))
    m = json.load(open('patches/manifest.json', encoding='utf-8'))
    if not any(s['id'] == 'presbl4' for s in m['scripts']):
        m['scripts'].append({'file': 'pres-bl4.js', 'id': 'presbl4'})
        json.dump(m, open('patches/manifest.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    subprocess.run(['git', 'add', 'patches/pres-bl4.js', 'patches/manifest.json'], check=True)
print('animations:', len(S))

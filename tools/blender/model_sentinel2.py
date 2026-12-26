"""Detailed Sentinel-2 with internal parts for the exploded view."""
import bmesh, math, json, base64, array
from landsat8 import P, box, rod, bar

GOLD, BLACK, METAL, WHITE, PCB, COPPER = range(6)
parts = []

def part(name, pos, fn):
    bm = bmesh.new()
    fn(bm)
    groups = [array.array('h') for _ in range(6)]
    for tri in bm.calc_loop_triangles():
        for loop in tri:
            x, y, z = loop.vert.co
            groups[tri[0].face.material_index].extend(round(v * 8000) for v in (x, z, -y))
    parts.append([name, pos, [base64.b64encode(g.tobytes()).decode() for g in groups]])
    bm.free()

def msi(bm):
    box(bm, GOLD, (1.7, 1.55, 1.8), (0, 0, 0), .022, .12)
    box(bm, BLACK, (1.15, .35, 1.25), (-.1, -.9, 0), 0, .1)
    rod(bm, GOLD, .42, .25, (0, .1, .95), 'z', 32)
    rod(bm, METAL, .3, .3, (0, .1, 1), 'z', 32)

def trackers(bm):
    box(bm, METAL, (.55, .16, .7), (0, 0, 0))
    for x, z in ((-.15, -.22), (.12, .08), (-.05, .3)):
        rod(bm, METAL, .13, .3, (x, .2, z))
        rod(bm, BLACK, .1, .32, (x, .22, z))

def shell(side):
    def fn(bm):
        box(bm, WHITE, (1.55, 1.25, .04), (0, 0, 0), 0, .012)
        for y in (-.66, .66):
            bar(bm, GOLD, .045, (-.8, y, 0), (.8, y, 0))
        for x in (-.8, 0, .8):
            bar(bm, GOLD, .035, (x, -.66, 0), (x, .66, 0))
        for i in range(7):
            rod(bm, METAL, .025, .05, (-.66 + i * .22, -.54, side * .03), 'z', 8)
        bar(bm, COPPER, .012, (-.7, .5, side * .05), (.1, -.1, side * .05))
        bar(bm, BLACK, .012, (-.6, .55, side * .05), (.6, .2, side * .05))
    return fn

def deck(bm):
    box(bm, GOLD, (1.6, .07, 1.55), (0, 0, 0), 0, .02)
    for x in (-.65, .65):
        for z in (-.6, .6):
            box(bm, METAL, (.18, .12, .18), (x, .08, z))

def tank(bm):
    for i in range(9):
        a = (i - 4) * .36
        rod(bm, COPPER if i == 4 else METAL, .42 * math.cos(a * .95), .11, (0, .42 * math.sin(a * .95), 0), seg=32)

def wheels(bm):  # flywheels with a control board, after the reference photo
    for x, z, axis in ((-.2, 0, 'x'), (.05, -.22, 'z'), (.05, .22, 'z')):
        rod(bm, METAL, .23, .09, (x, 0, z), axis, 40)
        rod(bm, BLACK, .04, .11, (x, 0, z), axis, 16)
    box(bm, PCB, (.4, .42, .03), (.05, 0, .31), 0, .008)
    box(bm, BLACK, (.11, .11, .04), (.05, .02, .34), 0, .008)
    for i in range(5):
        box(bm, WHITE, (.04, .07, .03), (-.11 + i * .08, -.15, .34), 0, .006)

def computer(bm):
    for i in range(3):
        box(bm, PCB, (.42, .035, .6), (0, i * .14, 0), 0, .008)
        for j in range(4):
            box(bm, BLACK, (.09, .04, .09), (-.12 + (j % 2) * .22, i * .14 + .04, -.18 + j * .12), 0, .008)
        box(bm, WHITE, (.05, .06, .4), (.23, i * .14, 0), 0, .008)

def wing(bm):
    for k in range(3):
        x = k * 1.3
        box(bm, COPPER, (1.24, .045, 1.6), (x, 0, 0), 0, .012)
        for i in range(6):
            for j in range(10):
                box(bm, BLACK, (.19, .02, .145), (x - .51 + i * .204, .03, -.71 + j * .158), 0, .004)
        if k < 2:
            for z in (-.6, .6):
                rod(bm, METAL, .04, .16, (x + .65, 0, z), 'z', 12)
    bar(bm, METAL, .05, (-1.3, 0, 0), (-.6, 0, 0))

def antennas(bm):
    for z in (-.3, .3):
        rod(bm, GOLD, .16, .2, (0, 0, z))
        rod(bm, WHITE, .11, .24, (0, .04, z))
    bar(bm, WHITE, .025, (-.45, -.1, 0), (-.45, .55, 0))

part('سنجندهٔ MSI', (-1.15, 0, 0), msi)
part('ردیاب ستاره‌ای', (-1.45, .88, 0), trackers)
part('دیوارهٔ راست و رادیاتور', (.55, 0, .8), shell(1))
part('دیوارهٔ چپ', (.55, 0, -.8), shell(-1))
part('صفحهٔ بالایی', (.55, .68, 0), deck)
part('صفحهٔ پایه', (.55, -.68, 0), deck)
part('مخزن سوخت', (.55, -.2, 0), tank)
part('چرخ‌های عکس‌العملی', (.2, .35, 0), wheels)
part('رایانه و الکترونیک', (1.1, .1, 0), computer)
part('آنتن‌ها', (.85, .92, 0), antennas)
part('پنل خورشیدی', (2.7, .45, 0), wing)

JS = r"""
;(function(){
if(!window.bl3d||typeof PD==='undefined')return;
const PARTS=__DATA__,{geom,mat}=window.bl3d;let on=false;
PARTS.forEach(([id])=>PD[id]=PD[id]||[id,'مدل آموزشی و ساده‌شدهٔ Sentinel-2؛ با «نمای انفجاری» اجزای داخلی دیده می‌شوند.']);
const rp=renderParts;renderParts=function(d){on=/SENTINEL.?2/i.test(d.n);try{rp(d)}finally{on=false}};
const mk=mkModel2;mkModel2=function(k,pre){if(!on)return mk(k,pre);try{const g=new THREE.Group();g.userData.p={};
 const mats0=[[0xdcc188,.95,.17],[0x0a0c12,.55,.3],[0xc6ccd4,.9,.3],[0xe9edf2,.35,.35],[0x0e4f93,.3,.45],[0xb0673c,.9,.35]];
 PARTS.forEach(([id,p,data])=>{const mats=mats0.map(a=>mat(...a));mats.emissive={setHex:h=>mats.forEach(x=>x.emissive.setHex(h))};
  const m=new THREE.Mesh(geom(data),mats);m.position.set(...p);m.userData.id=id;m.userData.p0=m.position.clone();g.userData.p[id]=[m];g.add(m)});
 return g}catch(e){console.warn('sentinel2',e);return mk(k,pre)}};
})();
"""
with open('patches/blender3d.js', 'a', encoding='utf-8') as f:
    f.write(JS.replace('__DATA__', json.dumps(parts, separators=(',', ':'), ensure_ascii=False)))

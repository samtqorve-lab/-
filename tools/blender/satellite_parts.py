"""Build realistic satellite/sensor parts in Blender and emit patches/blender3d.js."""
import bpy, bmesh, math, json, base64, array
from mathutils import Matrix, Vector

def cube(bm, m, size, pos, bevel=0.0):
    t = bmesh.new()
    bmesh.ops.create_cube(t, size=1)
    bmesh.ops.scale(t, vec=size, verts=t.verts)
    if bevel:
        bmesh.ops.bevel(t, geom=t.edges[:], offset=bevel, segments=2, affect='EDGES')
    merge(bm, t, m, Matrix.Translation(pos))

def tube(bm, m, r1, r2, depth, pos=(0, 0, 0), caps=True, seg=32, rot=None):
    t = bmesh.new()
    bmesh.ops.create_cone(t, cap_ends=caps, segments=seg, radius1=r1, radius2=r2, depth=depth)
    merge(bm, t, m, Matrix.Translation(pos) @ (rot or Matrix()))

def merge(bm, t, m, mx):
    vs = {v: bm.verts.new(mx @ v.co) for v in t.verts}
    for f in t.faces:
        bm.faces.new([vs[v] for v in f.verts]).material_index = m
    t.free()

# Blender is Z-up. Materials: 0 = body colour, 1 = dark, 2 = metal, 3 = solar cell
def bus(bm):
    cube(bm, 0, (1, 1, 1), (0, 0, 0), .05)
    for s in (-1, 1):
        for a in (-.42, .42):
            for b in (-.42, .42):
                tube(bm, 2, .02, .02, .025, (a, b, s * .505), seg=8)
        cube(bm, 2, (.92, .015, .025), (0, s * .502, 0))
        cube(bm, 1, (.012, .34, .34), (s * .503, 0, .12), .004)

def panel(bm):  # thin along Blender Y (= three.js Z)
    cube(bm, 2, (1, .6, 1), (0, 0, 0))
    for i in range(8):
        for j in range(4):
            for s in (-1, 1):
                cube(bm, 3, (.112, .25, .225), (-.4375 + i * .125, s * .25, -.36 + j * .24))

def cyl(bm):  # telescope / instrument barrel
    tube(bm, 0, 1, 1, 1, caps=False)
    tube(bm, 1, .86, .86, .98, caps=False)
    tube(bm, 1, .86, .86, .02, (0, 0, .15))
    for z in (-.48, -.2, .2, .49):
        tube(bm, 2, 1.06, 1.06, .045, (0, 0, z), caps=False)
    tube(bm, 2, 1, 1, .03, (0, 0, -.5))

def horn(bm):
    tube(bm, 0, 1, 0, 1, caps=False)
    tube(bm, 2, 1.03, 1.03, .04, (0, 0, -.5), caps=False)
    tube(bm, 1, .1, .1, .2, (0, 0, .45))

def dish(bm):  # parabola fitted to the old cap: height .62..1, rim radius .783
    n, seg = 8, 40
    rings = [[bm.verts.new((.783 * k / n * math.cos(a), .783 * k / n * math.sin(a), 1 - .38 * (k / n) ** 2))
              for a in (i * 2 * math.pi / seg for i in range(seg))] for k in range(1, n + 1)]
    top = bm.verts.new((0, 0, 1))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((top, rings[0][i], rings[0][j]))
        for a, b in zip(rings, rings[1:]):
            bm.faces.new((a[i], b[i], b[j], a[j]))
    feed = Vector((0, 0, .45))
    for i in range(3):
        a = i * 2 * math.pi / 3
        rim = Vector((.75 * math.cos(a), .75 * math.sin(a), .65))
        d = feed - rim
        tube(bm, 2, .012, .012, d.length, (rim + feed) / 2, seg=6, rot=d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
    tube(bm, 1, .07, .05, .1, feed, seg=16)

def hexa(bm):
    tube(bm, 0, 1, 1, 1, seg=6)
    for z in (-.51, .51):
        tube(bm, 2, .8, .8, .03, (0, 0, z), seg=6)

def nozzle(bm):
    tube(bm, 2, 1, .35, .8, (0, 0, -.1), caps=False)
    tube(bm, 1, .9, .3, .78, (0, 0, -.1), caps=False)
    tube(bm, 0, .55, .55, .2, (0, 0, .4))

out = {}
for name, fn in dict(b=bus, p=panel, c=cyl, o=horn, d=dish, x=hexa, t=nozzle).items():
    bm = bmesh.new()
    fn(bm)
    bm.normal_update()
    tris = bm.calc_loop_triangles()
    groups = []
    for m in range(4):
        buf = array.array('h')
        for tri in tris:
            if tri[0].face.material_index == m:
                for loop in tri:
                    x, y, z = loop.vert.co
                    buf.extend(round(v * 8000) for v in (x, z, -y))
        groups.append(base64.b64encode(buf.tobytes()).decode())
    out[name] = groups
    bm.free()

LOADER = r"""(function(){
if(typeof mkModel2!=='function'||typeof matFor!=='function')return;
const DATA=__DATA__,old=mkModel2,cache={};
const dark=new THREE.MeshStandardMaterial({color:0x10131a,roughness:.55,metalness:.3,side:THREE.DoubleSide}),
 metal=new THREE.MeshStandardMaterial({color:0xb9c2cc,roughness:.3,metalness:.85,side:THREE.DoubleSide}),
 cell=new THREE.MeshStandardMaterial({color:0x14296b,roughness:.22,metalness:.65,emissive:0x02061a});
function geom(n){if(cache[n])return cache[n];const pos=[],uv=[],g=new THREE.BufferGeometry();
 DATA[n].forEach((b,m)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const a=new Int16Array(u.buffer),start=pos.length/3;
  for(let i=0;i<a.length;i+=3){const x=a[i]/8000,y=a[i+1]/8000,z=a[i+2]/8000;pos.push(x,y,z);uv.push(x+z+.5,y+.5)}
  if(a.length)g.addGroup(start,a.length/3,m)});
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();return cache[n]=g}
mkModel2=function(k,pre){const root=old(k,pre);try{const list=pre||MT[k];
 root.children.forEach((mesh,i)=>{const [id,sh,s]=list[i];let n=sh,sc;
  if(id==='thr'){n='t';sc=[s[0]*1.6,s[1],s[0]*1.6]}
  else if(sh==='c'||sh==='o'||sh==='x')sc=[s[0],s[1],s[0]];
  else if(sh==='d')sc=[s[0],s[0],s[0]];
  else{n=sh==='p'?'p':'b';sc=s}
  const g=geom(n).clone();
  if(n==='p'){const t=sc.indexOf(Math.min(...sc));
   if(t===1){g.scale(sc[0],sc[2],sc[1]);g.rotateX(Math.PI/2)}
   else if(t===0){g.scale(sc[2],sc[1],sc[0]);g.rotateY(Math.PI/2)}
   else g.scale(...sc)}
  else g.scale(...sc);
  g.computeVertexNormals();
  const main=mesh.material;main.side=THREE.DoubleSide;
  const mats=[main,dark.clone(),metal.clone(),cell.clone()];
  mats.emissive={setHex:h=>mats.forEach(x=>x.emissive.setHex(h))};
  mesh.geometry.dispose();mesh.geometry=g;mesh.material=mats});
}catch(e){console.warn('blender3d',e)}return root};
})();
"""
open('patches/blender3d.js', 'w', encoding='utf-8').write(LOADER.replace('__DATA__', json.dumps(out, separators=(',', ':'))))
m = json.load(open('patches/manifest.json', encoding='utf-8'))
if not any(s['id'] == 'blender3d' for s in m['scripts']):
    m['scripts'].append({'file': 'blender3d.js', 'id': 'blender3d'})
    json.dump(m, open('patches/manifest.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
import landsat8  # detailed Landsat 8/9

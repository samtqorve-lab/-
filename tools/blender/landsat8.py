"""Detailed Landsat 8/9 bus, OLI and TIRS; appended to patches/blender3d.js."""
import bpy, bmesh, math, json, base64, array, random
from mathutils import Matrix, Vector, noise

random.seed(8)
GOLD, BLACK, METAL, WHITE = range(4)
AXIS = dict(x=Matrix.Rotation(math.pi / 2, 4, 'Y'), y=Matrix(), z=Matrix.Rotation(math.pi / 2, 4, 'X'))

def P(x, y, z):  # three.js coordinates -> Blender
    return Vector((x, -z, y))

def add(bm, t, m, mx, wrinkle=0.0):
    if wrinkle:
        bmesh.ops.subdivide_edges(t, edges=t.edges[:], cuts=11, use_grid_fill=True)
        t.normal_update()
        for v in t.verts:
            v.co += v.normal * (noise.noise(v.co * 6) * wrinkle + random.uniform(-.3, .3) * wrinkle)
    vs = {v: bm.verts.new(mx @ v.co) for v in t.verts}
    for f in t.faces:
        bm.faces.new([vs[v] for v in f.verts]).material_index = m
    t.free()

def box(bm, m, size, pos, wrinkle=0.0, bevel=.03):
    t = bmesh.new()
    bmesh.ops.create_cube(t, size=1)
    bmesh.ops.scale(t, vec=(size[0], size[2], size[1]), verts=t.verts)
    bmesh.ops.bevel(t, geom=t.edges[:], offset=bevel, segments=1, affect='EDGES')
    add(bm, t, m, Matrix.Translation(P(*pos)), wrinkle)

def rod(bm, m, r, length, pos, axis='y', seg=20):
    t = bmesh.new()
    bmesh.ops.create_cone(t, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=length)
    add(bm, t, m, Matrix.Translation(P(*pos)) @ AXIS[axis])

def bar(bm, m, r, a, b):
    a, b = P(*a), P(*b)
    d = b - a
    t = bmesh.new()
    bmesh.ops.create_cone(t, cap_ends=True, segments=8, radius1=r, radius2=r, depth=d.length)
    add(bm, t, m, Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())

def bus(bm):
    box(bm, GOLD, (2.2, 2.2, 2.9), (0, 0, 0), .045, .42)
    for z in (-1.5, 1.5):
        rod(bm, METAL, .95, .09, (0, 0, z), 'z', 40)
    rod(bm, METAL, .72, .22, (0, 0, 1.62), 'z', 40)
    rod(bm, BLACK, .58, .24, (0, 0, 1.63), 'z', 40)
    for s in (-1, 1):
        for z in (-.55, .45):  # round tanks / radiators
            rod(bm, METAL, .44, .08, (s * 1.11, .12, z), 'x', 28)
            rod(bm, BLACK, .37, .13, (s * 1.12, .12, z), 'x', 28)
        for z in (-1.2, 0, 1.2):
            box(bm, METAL, (.16, .2, .26), (s * 1.12, -.65, z))
            rod(bm, BLACK, .05, .2, (s * 1.18, -.65, z), 'x', 10)
        bar(bm, METAL, .025, (s * 1.13, -1, -1.35), (s * 1.13, .9, -.1))
        bar(bm, METAL, .025, (s * 1.13, -1, 1.35), (s * 1.13, .9, .1))
    for x in (-.55, .55):
        rod(bm, WHITE, .16, .3, (x, .5, 1.55), 'z')

def oli(bm):  # origin at world (0,-1.8,.5); white blanket, deck plate
    box(bm, METAL, (2.15, .09, 2.75), (0, .57, -.5))
    box(bm, WHITE, (1.25, .95, 1.35), (0, .02, 0), .035, .14)
    for x in (-.7, .7):
        for z in (-.55, .55):
            bar(bm, METAL, .03, (x, .55, z), (x * .75, -.2, z * .8))
    for i in range(14):
        for x in (-.98, .98):
            rod(bm, BLACK, .025, .04, (x, .51, -1.7 + i * .18), seg=8)

def ports(bm):  # OLI apertures, origin at world (0,-2.65,.5)
    for z, r in ((-.3, .24), (.32, .17)):
        rod(bm, METAL, r + .05, .09, (0, .33, z), seg=32)
        rod(bm, BLACK, r, .13, (0, .32, z), seg=32)
        for i in range(10):
            a = i * math.pi / 5
            rod(bm, METAL, .018, .03, ((r + .03) * math.cos(a), .27, z + (r + .03) * math.sin(a)), seg=6)

def tirs(bm):
    box(bm, GOLD, (.75, .9, .8), (0, 0, 0), .028, .08)
    for i in range(9):
        box(bm, BLACK, (.035, .55, .66), (.4 + i * .001, -.05, 0) if i == 0 else (-.3 + i * .075, -.49, 0), 0, .008)
    rod(bm, BLACK, .17, .12, (0, -.5, .2))
    for z in (-.3, .3):
        bar(bm, METAL, .025, (-.3, .5, z), (.3, -.3, z))

parts = {}
for name, fn in dict(bus=bus, tel=oli, hood=ports, cry=tirs).items():
    bm = bmesh.new()
    fn(bm)
    groups = [array.array('h') for _ in range(4)]
    for tri in bm.calc_loop_triangles():
        for loop in tri:
            x, y, z = loop.vert.co
            groups[tri[0].face.material_index].extend(round(v * 8000) for v in (x, z, -y))
    parts[name] = [base64.b64encode(g.tobytes()).decode() for g in groups]
    bm.free()

JS = r"""
;(function(){
if(typeof renderParts!=='function'||typeof mkModel2!=='function')return;
const DATA=__DATA__;let on=false,env=null;
function envMap(){if(env)return env;const s=new THREE.Scene();s.background=new THREE.Color(0x1a2233);
 [[0xffffff,0,8,2,9],[0xbfd8ff,-8,1,3,5],[0xfff0d0,7,2,-5,5],[0x3b6ea8,0,-8,0,12]].forEach(([c,x,y,z,w])=>{
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)});
 return env=new THREE.PMREMGenerator(r2).fromScene(s,.03).texture}
const mat=(color,metalness,roughness)=>new THREE.MeshStandardMaterial({color,metalness,roughness,envMap:envMap(),side:THREE.DoubleSide});
function geom(groups){const pos=[],g=new THREE.BufferGeometry();groups.forEach((b,m)=>{const s=atob(b),u=new Uint8Array(s.length);
 for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const a=new Int16Array(u.buffer),start=pos.length/3;
 for(const v of a)pos.push(v/8000);if(a.length)g.addGroup(start,a.length/3,m)});
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
window.bl3d={geom,mat};
const rp=renderParts;renderParts=function(d){on=/LANDSAT.?[89]/i.test(d.n);try{rp(d)}finally{on=false}};
const mk=mkModel2;mkModel2=function(k,pre){const root=mk(k,pre);if(!on)return root;try{
 root.children.forEach(mesh=>{const p=DATA[mesh.userData.id];if(!p)return;
  const mats=[mat(0xd9a23a,.95,.27),mat(0x07090c,.5,.35),mat(0xc3cad2,.9,.32),mat(0xe8ebee,.15,.55)];
  mats.emissive={setHex:h=>mats.forEach(x=>x.emissive.setHex(h))};
  mesh.geometry.dispose();mesh.geometry=geom(p);mesh.material=mats;mesh.rotation.set(0,0,0)});
}catch(e){console.warn('landsat8',e)}return root};
})();
"""
with open('patches/blender3d.js', 'a', encoding='utf-8') as f:
    f.write(JS.replace('__DATA__', json.dumps(parts, separators=(',', ':'))))
import glob, runpy
for extra in sorted(glob.glob('tools/blender/model_*.py')):
    runpy.run_path(extra)

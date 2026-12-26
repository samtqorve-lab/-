"""Same realistic foil and reflective materials for every other satellite."""
import bmesh, json, base64, array
from landsat8 import box, rod, bar

GOLD, BLACK, METAL, WHITE = range(4)

def unit(wrap, detail):
    bm = bmesh.new()
    box(bm, wrap, (.97, .97, .97), (0, 0, 0), .014, .07)
    if detail:
        for s in (-1, 1):
            for z in (-.2, .2):
                rod(bm, METAL, .16, .03, (s * .49, .05, z), 'x', 24)
                rod(bm, BLACK, .13, .05, (s * .495, .05, z), 'x', 24)
            for z in (-.38, 0, .38):
                box(bm, METAL, (.06, .08, .09), (s * .5, -.3, z), 0, .008)
            bar(bm, METAL, .009, (s * .505, -.44, -.44), (s * .505, .44, -.05))
            bar(bm, METAL, .009, (s * .505, -.44, .44), (s * .505, .44, .05))
        for y in (-.5, .5):
            rod(bm, METAL, .28, .04, (0, y, 0), seg=32)
            rod(bm, BLACK, .2, .06, (0, y, 0), seg=32)
    else:
        for x in (-.3, .3):
            box(bm, METAL, (.08, .05, .8), (x, .5, 0), 0, .01)
        rod(bm, BLACK, .2, .08, (0, -.49, 0), seg=28)
    groups = [array.array('h') for _ in range(4)]
    for tri in bm.calc_loop_triangles():
        for loop in tri:
            x, y, z = loop.vert.co
            groups[tri[0].face.material_index].extend(round(v * 8000) for v in (x, z, -y))
    bm.free()
    return [base64.b64encode(g.tobytes()).decode() for g in groups]

DATA = dict(bus=unit(GOLD, True), box=unit(WHITE, False))

JS = r"""
;(function(){
if(!window.bl3d)return;
const DATA=__DATA__,{geom,mat}=window.bl3d;let on=false;
const rp=renderParts;renderParts=function(d){on=!/LANDSAT.?[89]|SENTINEL.?2/i.test(d.n);try{rp(d)}finally{on=false}};
const mk=mkModel2;mkModel2=function(k,pre){const root=mk(k,pre);if(!on)return root;try{
 root.children.forEach(mesh=>{const old=mesh.material;if(!Array.isArray(old)||old.length!==4)return;
  const g=mesh.geometry;g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()),
   used=g.groups.map(x=>x.materialIndex),panel=used.includes(3),id=mesh.userData.id,
   solid=id==='bus'||(!panel&&used.includes(1)&&used.includes(2)&&used.includes(0)&&g.attributes.position.count===1284&&Math.min(s.x,s.y,s.z)>.3);
  const main=old[0].color?old[0].color.getHex():0xcccccc;
  let mats;
  if(solid){mats=[mat(0xd9a23a,.95,.26),mat(0x07090c,.5,.35),mat(0xc3cad2,.9,.3),mat(0xe8ebee,.2,.5)];
   const n=geom(DATA[id==='bus'?'bus':'box']);n.scale(s.x,s.y,s.z);n.computeVertexNormals();g.dispose();mesh.geometry=n}
  else mats=[mat(main,.75,.3),mat(0x0a0c12,.55,.3),mat(0xc6ccd4,.92,.28),mat(0x13275f,.75,.22)];
  mats.emissive={setHex:h=>mats.forEach(x=>x.emissive.setHex(h))};mesh.material=mats});
}catch(e){console.warn('allmodels',e)}return root};
})();
"""
with open('patches/blender3d.js', 'a', encoding='utf-8') as f:
    f.write(JS.replace('__DATA__', json.dumps(DATA, separators=(',', ':'))))

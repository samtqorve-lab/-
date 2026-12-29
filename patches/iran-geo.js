// لایهٔ ایران روی کرهٔ سه‌بعدی: مرز استان و شهرستان، راه، راه‌آهن، رود، گسل، فرودگاه و جست‌وجو.
(function(){
if(window.__irgeo||typeof earth==='undefined')return;window.__irgeo=1;
const URL_='https://raw.githubusercontent.com/samtqorve-lab/-/main/media/geo/iran.json';
const LAYERS=[['prov','مرز استان','#ffd54f',1,1.0009],['county','مرز شهرستان','#80deea',1,1.0007],['road','راه‌های اصلی','#ff8a65',1,1.0008],['rail','راه‌آهن','#e0e0e0',0,1.0008],['river','رودها','#42a5f5',0,1.0006],['fault','گسل‌های فعال','#ff1744',0,1.001],['air','فرودگاه‌ها','#b39ddb',0,1.001]];
const on={};LAYERS.forEach(l=>on[l[0]]=!!l[3]);on.names=true;
let D=null,loading=false,hi=null,target=null,found=[];const G={},boxes=[];
const css=document.createElement('style');
css.textContent=`#irb{position:absolute;top:calc(56px + env(safe-area-inset-top,0px));right:8px;z-index:4;min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid #fff5;background:#000c;color:#fff;font:inherit;font-size:12px;cursor:pointer}
#irp{position:absolute;top:calc(102px + env(safe-area-inset-top,0px));right:8px;z-index:4;width:230px;max-width:70%;max-height:55%;overflow:auto;padding:10px;border-radius:12px;border:1px solid #fff3;background:#000d;color:#fff;font-size:12px;direction:rtl}
#irp[hidden]{display:none}#irp label{display:flex;gap:8px;align-items:center;min-height:32px}#irp i{width:16px;height:3px;margin-inline-start:auto}
#irp input[type=search]{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #fff4;background:#111;color:#fff;font:inherit}
#irr button{display:block;width:100%;text-align:right;padding:7px;border:0;border-bottom:1px solid #fff2;background:none;color:#fff;font:inherit;cursor:pointer}
#irl{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}#irl span{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;font-size:11px}`;
document.head.append(css);
const mk=(tag,id,parent)=>{const e=document.createElement(tag);e.id=id;parent.append(e);return e};
const stage=document.getElementById('stage'),lay=mk('div','irl',stage),btn=mk('button','irb',stage),pan=mk('div','irp',stage);
btn.type='button';btn.textContent='🗺️ ایران';pan.hidden=true;
pan.innerHTML='<input type="search" id="irq" placeholder="نام استان یا شهرستان…"><div id="irr"></div>'
 +LAYERS.map(l=>`<label><input type="checkbox" data-l="${l[0]}" ${l[3]?'checked':''}>${l[1]}<i style="background:${l[2]}"></i></label>`).join('')
 +'<label><input type="checkbox" data-l="names" checked>نام‌ها</label><div style="opacity:.7;line-height:1.7">منبع: مرزها © OpenStreetMap (ODbL)؛ راه، ریل، رود و فرودگاه Natural Earth (کلی و تقریبی)؛ گسل GEM (CC BY-SA). برای کار رسمی و حقوقی استناد نشود.</div>';
// هر خط به صورت [Δlon,Δlat,...] با دقت ۰٫۰۰۱ درجه ذخیره شده است.
const pts=a=>{let x=0,y=0;const o=[];for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/1000,y/1000])}return o};
const xyz=(lon,lat,R)=>ll(lat*D2R,lon*D2R).multiplyScalar(R);
function lines(list,color,R,op){const p=[];list.forEach(a=>{const q=pts(a);for(let i=1;i<q.length;i++){const u=xyz(q[i-1][0],q[i-1][1],R),v=xyz(q[i][0],q[i][1],R);p.push(u.x,u.y,u.z,v.x,v.y,v.z)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:op,depthWrite:false}));m.frustumCulled=false;earth.add(m);return m}
function build(){LAYERS.forEach(([k,,c,,R])=>{if(k==='air'){const p=[];D.air.forEach(a=>{const v=xyz(a[1],a[2],R);p.push(v.x,v.y,v.z)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.air=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:7,sizeAttenuation:false}));earth.add(G.air)}
 else G[k]=lines(k==='prov'||k==='county'?D[k].flatMap(f=>f.g):D[k],c,R,k==='county'?.55:.9);G[k].visible=on[k]})}
function load(){if(D||loading)return;loading=true;btn.textContent='⏳ ایران';
 fetch(URL_).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;build();btn.textContent='🗺️ ایران';search()})
 .catch(()=>{btn.textContent='⚠️ دوباره'}).finally(()=>{loading=false})}
const norm=s=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'');
function search(){const q=norm(document.getElementById('irq').value),box=document.getElementById('irr');box.textContent='';if(!D||!q)return;
 found=[...D.prov.map(f=>[f,'استان']),...D.county.map(f=>[f,'شهرستان'])].filter(([f])=>norm(f.n).includes(q)).slice(0,8);
 found.forEach(([f,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t+' '+f.n;b.onclick=()=>go(f);box.append(b)})}
function go(f){const all=f.g.flatMap(pts),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),km=Math.max(w*90,h*111)*1.3/Math.min(1,stage.clientWidth/stage.clientHeight);
 if(hi){earth.remove(hi);hi.geometry.dispose()}hi=lines(f.g,'#ffffff',1.0012,1);
 target=[(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2];
 lockCity=-1;follow=false;satView=false;tdist=Math.max(1.02,1+(km/KM)/(2*Math.tan(22.5*D2R)));pan.hidden=true}
document.getElementById('cv').addEventListener('pointerdown',()=>{target=null});
document.getElementById('cv').addEventListener('wheel',()=>{target=null},{passive:true});
btn.onclick=()=>{pan.hidden=!pan.hidden;load()};
pan.addEventListener('input',e=>{const k=e.target.dataset.l;if(!k)return search();on[k]=e.target.checked;if(G[k])G[k].visible=on[k]});
function names(){let n=0;const used=[],W=stage.clientWidth,H=stage.clientHeight;
 const put=(t,lon,lat)=>{const w=xyz(lon,lat,1.001).applyAxisAngle(Y,earth.rotation.y);if(w.dot(cam.position)<1.001)return;const p=w.project(cam),x=(p.x+1)/2*W,y=(1-p.y)/2*H;
  if(x<0||y<0||x>W||y>H||used.some(u=>Math.abs(u[0]-x)<58&&Math.abs(u[1]-y)<18))return;used.push([x,y]);const s=boxes[n]||(boxes[n]=lay.appendChild(document.createElement('span')));n++;s.hidden=false;s.textContent=t;s.style.left=x+'px';s.style.top=y+'px'};
 if(D&&on.names&&!satView&&dist<2){if(dist<1.3&&on.county)D.county.forEach(f=>put(f.n,...f.c));else if(on.prov)D.prov.forEach(f=>put(f.n,...f.c));if(on.air&&dist<1.3)D.air.forEach(a=>put('✈ '+a[0],a[1],a[2]))}
 for(let i=n;i<boxes.length;i++)boxes[i].hidden=true}
(function tick(){requestAnimationFrame(tick);
 if(target){const v=xyz(target[0],target[1],1).applyAxisAngle(Y,earth.rotation.y);taz=Math.atan2(v.z,v.x);tel=Math.asin(v.y)}
 names()})();
load();
})();

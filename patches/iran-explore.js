// کاوش: معادن، کارت شهرستان، گذر ماهواره، زمین‌شناسی، زلزله و راه‌های دقیق.
(function(){
if(window.__irex||typeof earth==='undefined')return;window.__irex=1;
const stage=document.getElementById('stage'),cv=document.getElementById('cv');
const el=(t,p,txt)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(p)p.append(e);return e};
el('style',document.head,`#exb,#exp,#exc{position:absolute;z-index:4;background:#000d;color:#fff;border:1px solid #fff4;border-radius:12px;font:inherit;font-size:12px;direction:rtl}
#exb{top:calc(56px + env(safe-area-inset-top,0px));right:88px;min-height:40px;padding:6px 10px}#exp{top:calc(102px + env(safe-area-inset-top,0px));right:8px;width:230px;padding:10px}
#exc{left:8px;right:8px;bottom:90px;max-height:45%;overflow:auto;padding:10px;line-height:1.8}#exp[hidden],#exc[hidden]{display:none}#exp label{display:flex;gap:8px;min-height:34px;align-items:center}
#exc button,#exc a{display:inline-block;margin:3px;padding:6px 10px;border:1px solid #fff5;border-radius:9px;background:none;color:#8fd3ff;font:inherit;text-decoration:none}`);
const btn=el('button',stage,'🔎 کاوش'),pan=el('div',stage),card=el('div',stage);btn.id='exb';pan.id='exp';card.id='exc';pan.hidden=card.hidden=true;
const on={tap:false,geo:false,mine:false,quake:false};
[['tap','لمس نقشه ← اطلاعات محل'],['geo','زمین‌شناسی (Macrostrat)'],['mine','معادن من'],['quake','زلزله‌های ۳۰ روز اخیر']].forEach(([k,t])=>{const l=el('label',pan),c=el('input',l);c.type='checkbox';l.append(t);c.onchange=()=>{on[k]=c.checked;toggle[k]&&toggle[k]()}});
const note=el('div',pan);note.style.opacity='.7';
btn.onclick=()=>{pan.hidden=!pan.hidden;const i=document.getElementById('irp');if(i)i.hidden=true};
const say=t=>{note.textContent=t};
const xyz=(lon,lat,R)=>ll(lat*D2R,lon*D2R).multiplyScalar(R);
const kmd=(a,b)=>{const x=(b[0]-a[0])*Math.cos((a[1]+b[1])/2*D2R),y=b[1]-a[1];return Math.hypot(x,y)*111.2};
function obj(C,pos,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const m=new C(g,mat);m.frustumCulled=false;earth.add(m);return m}
const segs=(paths,color,R)=>{const p=[];paths.forEach(q=>{for(let i=1;i<q.length;i++){const a=xyz(...q[i-1],R),b=xyz(...q[i],R);p.push(a.x,a.y,a.z,b.x,b.y,b.z)}});return obj(THREE.LineSegments,p,new THREE.LineBasicMaterial({color,depthWrite:false}))};
const dots=(list,color,size,R)=>obj(THREE.Points,list.flatMap(q=>{const v=xyz(...q,R);return[v.x,v.y,v.z]}),new THREE.PointsMaterial({color,size,sizeAttenuation:false}));
const json=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});
let D=null;const data=()=>D?Promise.resolve(D):json('https://raw.githubusercontent.com/samtqorve-lab/-/main/media/geo/iran.json').then(d=>D=d);
const pts=a=>{let x=0,y=0;const o=[];for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/1000,y/1000])}return o};
const inside=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>p[1])!==(e>p[1])&&p[0]<(d-a)*(p[1]-b)/(e-b)+a)c=!c}return c};
const area=r=>{let s=0;for(let i=1;i<r.length;i++)s+=(r[i][0]-r[i-1][0])*D2R*(2+Math.sin(r[i-1][1]*D2R)+Math.sin(r[i][1]*D2R));return Math.abs(s)*6371*6371/2};

// گذر تصویربرداری: نقطهٔ زیر ماهواره در نصف پهنای نوار و در روز
function passes(p){const out=[],now=Date.now(),g0=xyz(p[0],p[1],1);
 [['SENTINEL-2A',145],['SENTINEL-2B',145],['SENTINEL-2C',145],['LANDSAT 8',92],['LANDSAT 9',92]].forEach(([name,half])=>{const d=S.find(s=>s.n.includes(name));if(!d)return;
  let best=null,found=0;for(let t=now;t<now+17*864e5&&found<2;t+=1e4){upd(d,t);if(!d.pw.lengthSq())continue;const g=satellite.gstime(new Date(t)),v=d.pw.clone().normalize().applyAxisAngle(Y,-g),km=v.angleTo(g0)*6371;
   if(km<half&&d.pw.clone().normalize().dot(sunVec(t).clone().normalize())>.2){if(!best||km<best.km)best={t,km,name}}else if(best){out.push(best);best=null;found++;t+=3e6}else if(km>3000)t+=2e5}
  upd(d,tsim)});
 return out.sort((a,b)=>a.t-b.t).slice(0,8)}
function show(title,lines,p){card.textContent='';card.hidden=false;const x=el('button',card,'✕');x.style.float='left';x.onclick=()=>card.hidden=true;
 el('b',card,title);lines.forEach(t=>el('div',card,t));const row=el('div',card),out=el('div',card);
 el('button',row,'🛰️ گذر بعدی ماهواره').onclick=()=>{out.textContent='در حال محاسبه…';setTimeout(()=>{const r=passes(p);out.textContent='';r.forEach(q=>el('div',out,new Date(q.t).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})+' — '+q.name));el('div',out,r.length?'تقریبی؛ از مدار ذخیره‌شده محاسبه شده و برنامهٔ تصویربرداری و ابر را در نظر نمی‌گیرد.':'گذری پیدا نشد.')},30)};
 const a=el('a',row,'تصویر تازه (Copernicus)');a.href=`https://browser.dataspace.copernicus.eu/?zoom=12&lat=${p[1].toFixed(4)}&lng=${p[0].toFixed(4)}`;a.target='_blank';a.rel='noopener';
 el('button',row,'🛣️ راه‌های دقیق اطراف').onclick=()=>roads(p,out);
 return out}
let road=null;
function roads(p,out){out.textContent='در حال دریافت از OpenStreetMap…';const b=[p[1]-.2,p[0]-.25,p[1]+.2,p[0]+.25].map(v=>v.toFixed(3));
 json('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(`[out:json][timeout:40];way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|track)$"](${b});out geom;`))
 .then(j=>{if(road){earth.remove(road);road.geometry.dispose()}road=segs(j.elements.filter(w=>w.geometry).map(w=>w.geometry.map(q=>[q.lon,q.lat])),'#ffab91',1.0004);out.textContent=j.elements.length+' قطعه راه (حدود ۲۰ کیلومتر از هر طرف)';tdist=Math.min(tdist,1.015)})
 .catch(()=>out.textContent='دریافت راه‌ها ناموفق بود؛ دوباره امتحان کنید.')}
function inspect(p){data().then(d=>{const has=f=>f.g.some(a=>inside(p,pts(a)));const c=d.county.find(has),pr=d.prov.find(has),lines=[`${p[1].toFixed(4)}°N  ${p[0].toFixed(4)}°E`];
 if(c){const rings=c.g.map(pts);lines.push('استان: '+(pr?pr.n:'—'),'مساحت تقریبی: '+Math.round(Math.max(...rings.map(area))).toLocaleString('fa-IR')+' km²','قطعه‌گسل‌های داخل محدوده: '+d.fault.filter(a=>pts(a).some(q=>rings.some(r=>inside(q,r)))).length.toLocaleString('fa-IR'))}
 show(c?'شهرستان '+c.n:'نقطهٔ انتخابی',lines,p);
 const g=el('div',card,'زمین‌شناسی: در حال دریافت…');
 json(`https://macrostrat.org/api/v2/geologic_units/map?lat=${p[1].toFixed(4)}&lng=${p[0].toFixed(4)}`).then(j=>{const u=j.success.data[0];g.textContent=u?'زمین‌شناسی (کلی): '+[u.name,u.lith,u.best_int_name||u.t_int_name].filter(Boolean).join(' | '):'زمین‌شناسی: داده‌ای نیست'}).catch(()=>g.textContent='زمین‌شناسی: دریافت نشد')}).catch(()=>show('نقطهٔ انتخابی',['داده‌های مرز دریافت نشد'],p))}

// معادن: فقط هنگام اجرا از برنامه گرفته می‌شود و در مخزن ذخیره نمی‌شود
let mines=null,mineObj=[];const COL=['#ffeb3b','#69f0ae','#ff80ab','#40c4ff','#ff9100','#ea80fc'];
addEventListener('message',e=>{if(e.source!==parent||e.data?.rs!=='allmines')return;mines=e.data.mines||[];const mats=[...new Set(mines.map(m=>m.m))];
 mineObj=[];mats.forEach((mat,i)=>{const g=mines.filter(m=>m.m===mat),rings=g.map(m=>[...m.c,m.c[0]].map(([la,lo])=>[lo,la]));mineObj.push(segs(rings,COL[i%6],1.0006),dots(g.map(m=>[m.c[0][1],m.c[0][0]]),COL[i%6],8,1.0007))});
 mineObj.forEach(o=>o.visible=on.mine);say(mines.length+' معدن — '+mats.join('، '))});
let quakes=null,qobj=null;
const toggle={
 mine(){mineObj.forEach(o=>o.visible=on.mine);if(on.mine&&!mines){say('در حال دریافت معادن… (فقط داخل سامانه)');parent.postMessage({rs:'ui',act:'allmines'},'*')}},
 quake(){if(qobj)qobj.visible=on.quake;if(on.quake&&!qobj){say('در حال دریافت زلزله‌ها…');const since=new Date(Date.now()-30*864e5).toISOString().slice(0,10);
  json(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${since}&minlatitude=24.5&maxlatitude=40&minlongitude=44&maxlongitude=63.5&minmagnitude=2.5&limit=500`).then(j=>{quakes=j.features;qobj=dots(quakes.map(f=>f.geometry.coordinates.slice(0,2)),'#ff5252',9,1.0011);qobj.visible=on.quake;say(quakes.length+' زلزله (USGS)')}).catch(()=>say('زلزله‌ها دریافت نشد'))}},
 geo(){if(!on.geo){tiles.forEach(m=>m.visible=false)}else say('© Macrostrat (CC BY 4.0) و منابع اصلی آن؛ مقیاس کلی.')}};

// کاشی‌های زمین‌شناسی برای بخش در حال دیدن
const tiles=new Map(),loader=new THREE.TextureLoader();
function tile(z,x,y){const n=2**z,pos=[],uv=[],ix=[],N=8;for(let j=0;j<=N;j++){const lat=Math.atan(Math.sinh(Math.PI*(1-2*(y+j/N)/n)))/D2R;for(let i=0;i<=N;i++){const v=xyz((x+i/N)/n*360-180,lat,1.0003);pos.push(v.x,v.y,v.z);uv.push(i/N,1-j/N)}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const m=obj(THREE.Mesh,pos,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));m.geometry.setIndex(ix);
 loader.load(`https://tiles.macrostrat.org/carto/${z}/${x}/${y}.png`,t=>{m.material.map=t;m.material.opacity=.55;m.material.needsUpdate=true},undefined,()=>say('کاشی زمین‌شناسی دریافت نشد'));return m}
setInterval(()=>{if(!on.geo||dist>2)return;const v=viewInfo(),z=Math.max(4,Math.min(10,Math.round(Math.log2(360/Math.max(.3,(dist-1)*45))))),n=2**z,la=Math.max(-80,Math.min(80,v.la))*D2R;
 const cx=Math.floor((v.lo+180)/360*n),cy=Math.floor((1-Math.asinh(Math.tan(la))/Math.PI)/2*n),want=new Set();
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=(cx+i+n)%n,y=cy+j;if(y<0||y>=n)continue;const k=z+'/'+x+'/'+y;want.add(k);if(!tiles.has(k))tiles.set(k,tile(z,x,y))}
 tiles.forEach((m,k)=>{m.visible=want.has(k);if(!m.visible&&tiles.size>100){earth.remove(m);m.geometry.dispose();m.material.map?.dispose();m.material.dispose();tiles.delete(k)}})},700);

// لمس بدون کشیدن ← معدن، زلزله یا کارت محل
let down=null;cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',e=>{if(!on.tap||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=cv.getBoundingClientRect(),ray=new THREE.Raycaster();
 ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const hit=ray.ray.intersectSphere(new THREE.Sphere(new V(),1),new V());if(!hit)return;
 const v=hit.applyAxisAngle(Y,-earth.rotation.y),p=[Math.atan2(-v.z,v.x)/D2R,Math.asin(v.y)/D2R],near=Math.max(1,(dist-1)*150);
 const m=on.mine&&mines&&mines.find(m=>kmd(p,[m.c[0][1],m.c[0][0]])<near||inside(p,m.c.map(([a,b])=>[b,a])));
 if(m)return void show('معدن '+m.n,['ماده: '+m.m],[m.c[0][1],m.c[0][0]]);
 const q=on.quake&&quakes&&quakes.find(f=>kmd(p,f.geometry.coordinates)<near);
 if(q)return void show('زلزله با بزرگی '+q.properties.mag,[new Date(q.properties.time).toLocaleString('fa-IR',{timeZone:'Asia/Tehran'}),'عمق: '+q.geometry.coordinates[2]+' km'],q.geometry.coordinates.slice(0,2));
 inspect(p)});
})();

// زمین‌شناسی تفکیک‌شده با راهنما، اندازه‌گیری، و نمایش لایه‌ها روی تصویر HD.
(function(){
if(window.__irgl||typeof earth==='undefined')return;window.__irgl=1;
const $id=i=>document.getElementById(i),stage=$id('stage'),cv=$id('cv');
// تصویر HD با renderOrder تا حدود ۴۰ کشیده می‌شود؛ خط‌ها و نقطه‌ها باید بعد از آن رسم شوند.
setInterval(()=>earth.children.forEach(o=>{if((o.isLine||o.isPoints)&&o.renderOrder<200)o.renderOrder=200}),500);
// [کلید، نام، رنگ]
const C=[['qt','کواترنر (آبرفت و رسوبات جوان)','#fff59d'],['ng','نئوژن','#ffd54f'],['pg','پالئوژن','#ffab40'],['cr','کرتاسه','#8bc34a'],['ju','ژوراسیک','#29b6f6'],['tr','تریاس','#ab47bc'],['pz','پالئوزوئیک','#8d6e63'],['pc','پرکامبرین','#f48fb1'],['vo','سنگ آتشفشانی','#e53935'],['pl','توده‌های نفوذی (گرانیت و…)','#ff1493'],['mt','دگرگونی','#26a69a'],['un','نامشخص','#9e9e9e'],['ln','گسل و ساختار (خط سیاه)','#000000']];
const on={};C.forEach(c=>on[c[0]]=true);let show=false,alpha=.6,meas=false;
function cls(p){const s=String((p.lith||'')+' '+(p.name||'')+' '+(p.descrip||'')).toLowerCase();
 if(/granit|diorit|gabbro|intrusi|pluton|syenit|peridot/.test(s))return'pl';
 if(/volcan|basalt|andesit|rhyolit|dacit|tuff|lava/.test(s))return'vo';
 if(/metamorph|schist|gneiss|marble|amphibolit|phyllit|slate/.test(s))return'mt';
 const t=+p.best_t_age,b=+p.best_b_age;if(!(b>0))return'un';const a=(t+b)/2;
 return a<2.6?'qt':a<23?'ng':a<66?'pg':a<145?'cr':a<201?'ju':a<252?'tr':a<539?'pz':'pc'}
// خوانندهٔ کوچک Mapbox Vector Tile
function pbf(u){let i=0;const vi=()=>{let r=0,m=1,b;do{b=u[i++];r+=(b&127)*m;m*=128}while(b&128);return r};
 return{more:()=>i<u.length,vi,next(){const k=vi(),f=Math.floor(k/8),w=k&7;let v;if(w===0)v=vi();else if(w===2){const n=vi();v=u.subarray(i,i+=n)}else{const n=w===1?8:4;v=new DataView(u.buffer,u.byteOffset+i,n);i+=n}return[f,w,v]}}}
const packed=u=>{const r=pbf(u),o=[];while(r.more())o.push(r.vi());return o},str=u=>new TextDecoder().decode(u);
function value(u){const[f,,v]=pbf(u).next();return f===1?str(v):f===2?v.getFloat32(0,true):f===3?v.getFloat64(0,true):f===6?(v%2?-(v+1)/2:v/2):v}
function decode(buf){const t=pbf(new Uint8Array(buf)),out={};while(t.more()){const[f,,l]=t.next();if(f!==3)continue;const r=pbf(l),keys=[],vals=[],fs=[];let name='',ext=4096;
 while(r.more()){const[k,,v]=r.next();if(k===1)name=str(v);else if(k===2)fs.push(v);else if(k===3)keys.push(str(v));else if(k===4)vals.push(value(v));else if(k===5)ext=v}
 out[name]=fs.map(u=>{const q=pbf(u);let tags=[],type=0,g=[];while(q.more()){const[k,,v]=q.next();if(k===2)tags=packed(v);else if(k===3)type=v;else if(k===4)g=packed(v)}
  const props={};for(let i=0;i<tags.length;i+=2)props[keys[tags[i]]]=vals[tags[i+1]];const path=new Path2D(),s=512/ext;let x=0,y=0,i=0;
  while(i<g.length){const cmd=g[i]&7,n=g[i++]>>3;if(cmd===7){path.closePath();continue}for(let j=0;j<n;j++){x+=g[i]%2?-(g[i]+1)/2:g[i]/2;i++;y+=g[i]%2?-(g[i]+1)/2:g[i]/2;i++;cmd===1?path.moveTo(x*s,y*s):path.lineTo(x*s,y*s)}}
  return{props,type,path}})}return out}
const tiles=new Map();let note;
function paint(m){const{cv:c,data}=m.userData;if(!data)return;const g=c.getContext('2d');g.clearRect(0,0,512,512);
 (data.units||[]).forEach(f=>{const k=cls(f.props);if(!on[k])return;g.fillStyle=C.find(x=>x[0]===k)[2];g.fill(f.path,'evenodd')});
 if(on.ln){g.strokeStyle='#000';g.lineWidth=2;(data.lines||[]).forEach(f=>g.stroke(f.path))}m.material.map.needsUpdate=true}
function tile(z,x,y){const n=2**z,pos=[],uv=[],ix=[],N=16;for(let j=0;j<=N;j++){const la=Math.atan(Math.sinh(Math.PI*(1-2*(y+j/N)/n)));for(let i=0;i<=N;i++){const v=ll(la,((x+i/N)/n*360-180)*D2R).multiplyScalar(1.0002);pos.push(v.x,v.y,v.z);uv.push(i/N,1-j/N)}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const c=document.createElement('canvas');c.width=c.height=512;const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:alpha,depthWrite:false,side:THREE.DoubleSide}));
 m.renderOrder=100;m.frustumCulled=false;m.userData={cv:c};earth.add(m);
 fetch(`https://tiles.macrostrat.org/carto/${z}/${x}/${y}.mvt`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{m.userData.data=decode(b);paint(m);note.textContent=''}).catch(()=>{note.textContent='دریافت زمین‌شناسی ناموفق بود.';earth.remove(m);setTimeout(()=>tiles.delete(z+'/'+x+'/'+y),5000)});return m}
function update(){if(!show||dist>2){tiles.forEach(m=>m.visible=false);if(show)note.textContent='برای دیدن زمین‌شناسی نزدیک‌تر شوید.';return}
 const v=viewInfo(),z=Math.max(4,Math.min(11,Math.round(Math.log2(360/Math.max(.2,(dist-1)*45))))),n=2**z,cx=Math.floor((v.lo+180)/360*n),cy=Math.floor((1-Math.asinh(Math.tan(Math.max(-80,Math.min(80,v.la))*D2R))/Math.PI)/2*n),want=new Set();
 for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){const x=(cx+i+n)%n,y=cy+j;if(y<0||y>=n)continue;const k=z+'/'+x+'/'+y;want.add(k);if(!tiles.has(k))tiles.set(k,tile(z,x,y))}
 tiles.forEach((m,k)=>{m.visible=want.has(k);if(!m.visible&&tiles.size>90){earth.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose();tiles.delete(k)}})}
setInterval(update,700);
// رابط کاربری
const el=(t,p,txt)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(p)p.append(e);return e};
el('style',document.head,`#geb,#gep,#gem{position:absolute;z-index:4;background:#000d;color:#fff;border:1px solid #fff4;border-radius:12px;font:inherit;font-size:12px;direction:rtl}
#geb{top:calc(56px + env(safe-area-inset-top,0px));right:170px;min-height:40px;padding:6px 8px}#gep{top:calc(102px + env(safe-area-inset-top,0px));right:8px;width:240px;max-height:55%;overflow:auto;padding:10px}
#gem{left:8px;bottom:90px;padding:8px 10px}#gep[hidden],#gem[hidden]{display:none}#gep label{display:flex;gap:8px;align-items:center;min-height:30px}#gep i{width:18px;height:12px;border:1px solid #fff6;margin-inline-start:auto;flex:none}#gep button,#gem button{margin:3px;padding:6px 10px;border-radius:8px;border:1px solid #fff5;background:none;color:#fff;font:inherit}`);
const btn=el('button',stage,'🪨 زمین'),pan=el('div',stage),box=el('div',stage);btn.id='geb';pan.id='gep';box.id='gem';pan.hidden=box.hidden=true;
function check(text,val,fn,color){const l=el('label',pan),c=el('input',l);c.type='checkbox';c.checked=val;l.append(text);if(color)el('i',l).style.background=color;c.onchange=()=>fn(c.checked);return c}
const repaint=()=>tiles.forEach(paint);
const master=check('نمایش زمین‌شناسی',false,v=>{show=v;update()});
el('div',pan,'شفافیت');const r=el('input',pan);r.type='range';r.min=.2;r.max=1;r.step=.05;r.value=alpha;r.oninput=()=>{alpha=+r.value;tiles.forEach(m=>m.material.opacity=alpha)};
const all=el('div',pan),boxes=[];[['همه',true],['هیچ‌کدام',false]].forEach(([t,v])=>el('button',all,t).onclick=()=>{C.forEach((c,i)=>{on[c[0]]=v;boxes[i].checked=v});repaint()});
C.forEach(([k,n,col])=>boxes.push(check(n,true,v=>{on[k]=v;if(v&&!show){show=master.checked=true;update()}repaint()},col)));
note=el('div',pan);el('div',pan,'© Macrostrat (CC BY 4.0). مقیاس کلی؛ دسته‌بندی رنگ‌ها تقریبی است و برای تصمیم معدنی نقشهٔ سازمان زمین‌شناسی لازم است.').style.opacity='.7';
// فقط یک پنل باز بماند؛ گزینهٔ قدیمی زمین‌شناسی پنهان می‌شود.
document.querySelectorAll('#exp label').forEach(l=>{if(l.textContent.includes('Macrostrat'))l.remove()});
const panels=['irp','exp','gep'];[['irb','irp'],['exb','exp'],['geb','gep']].forEach(([b,p])=>$id(b)&&$id(b).addEventListener('click',()=>panels.forEach(q=>{if(q!==p&&$id(q))$id(q).hidden=true})));
btn.onclick=()=>{pan.hidden=!pan.hidden;['irp','exp'].forEach(q=>{if($id(q))$id(q).hidden=true})};
cv.addEventListener('pointerdown',()=>{panels.forEach(q=>{if($id(q))$id(q).hidden=true})});
// اندازه‌گیری فاصله و مساحت
let P=[],line=null,down=null;
const out=el('div',box);const undo=el('button',box,'↩︎ حذف آخر'),stop=el('button',box,'✕ پایان');
function draw(){if(line){earth.remove(line);line.geometry.dispose()}line=null;let d=0,s=0;const V3=P.map(p=>ll(p[1]*D2R,p[0]*D2R).multiplyScalar(1.0012));
 for(let i=1;i<V3.length;i++)d+=V3[i-1].angleTo(V3[i])*6371;
 if(P.length>2){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=(b[0]-a[0])*D2R*(2+Math.sin(a[1]*D2R)+Math.sin(b[1]*D2R))}s=Math.abs(s)*6371*6371/2}
 if(V3.length){const g=new THREE.BufferGeometry().setFromPoints(P.length>2?[...V3,V3[0]]:V3);line=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x00ff99,depthWrite:false}));line.renderOrder=210;line.frustumCulled=false;earth.add(line)}
 out.textContent=P.length<2?'روی نقشه نقطه‌ها را لمس کنید.':'طول مسیر: '+d.toFixed(2)+' km'+(s?' — مساحت: '+(s<10?(s*100).toFixed(1)+' هکتار':s.toFixed(1)+' km²'):'')}
el('button',pan,'📏 اندازه‌گیری فاصله و مساحت').onclick=()=>{meas=true;box.hidden=false;pan.hidden=true;P=[];draw();const t=document.querySelector('#exp input');if(t&&t.checked)t.click()};
undo.onclick=()=>{P.pop();draw()};stop.onclick=()=>{meas=false;box.hidden=true;P=[];draw();out.textContent=''};
cv.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{if(!meas||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const q=cv.getBoundingClientRect(),ray=new THREE.Raycaster();
 ray.setFromCamera(new THREE.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),cam);const h=ray.ray.intersectSphere(new THREE.Sphere(new V(),1),new V());if(!h)return;
 const v=h.applyAxisAngle(Y,-earth.rotation.y);P.push([Math.atan2(-v.z,v.x)/D2R,Math.asin(v.y)/D2R]);draw()});
})();

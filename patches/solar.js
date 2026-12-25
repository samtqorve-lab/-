(function(){
/* خورشید، ماه و سیاره‌ها: جهت آسمانی تقریباً واقعی؛ فاصله و اندازه فشرده و نمایشی */
if(typeof earth==='undefined')return;
const R=Math.PI/180,G=new THREE.Group();sc.add(G);
const EL={Mercury:[.387,.2056,7.005,252.25,77.458,48.331,149472.674],Venus:[.723,.0068,3.395,181.98,131.564,76.68,58517.816],Earth:[1,.0167,0,100.464,102.938,0,35999.372],Mars:[1.524,.0934,1.85,355.453,336.041,49.558,19140.3],Jupiter:[5.203,.0484,1.304,34.396,14.728,100.474,3034.746],Saturn:[9.537,.0539,2.486,49.954,92.599,113.662,1222.494],Uranus:[19.19,.0473,.773,313.238,170.954,74.017,428.482],Neptune:[30.07,.0086,1.77,304.88,44.965,131.784,218.46]};
function helio(k,T){const [a,e,I,L0,w,O,n]=EL[k],M=((L0+n*T-w)%360)*R;let E=M;for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
 const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),p=(w-O)*R,o=O*R,i=I*R,c=Math.cos,s=Math.sin;
 return [(c(p)*c(o)-s(p)*s(o)*c(i))*x+(-s(p)*c(o)-c(p)*s(o)*c(i))*y,(c(p)*s(o)+s(p)*c(o)*c(i))*x+(-s(p)*s(o)+c(p)*c(o)*c(i))*y,s(p)*s(i)*x+c(p)*s(i)*y]}
const toScene=([x,y,z],r)=>{const ep=23.439*R,ye=y*Math.cos(ep)-z*Math.sin(ep),ze=y*Math.sin(ep)+z*Math.cos(ep),d=Math.hypot(x,ye,ze)||1;return new THREE.Vector3(x,ze,-ye).multiplyScalar(r/d)};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new THREE.CanvasTexture(c)};
const ball=(cols,size)=>new THREE.Mesh(new THREE.SphereGeometry(size,32,20),new THREE.MeshBasicMaterial({map:canvas(128,64,g=>{const n=cols.length*3;for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(0,i*64/n,128,64/n+1)}for(let i=0;i<90;i++){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.arc(Math.random()*128,Math.random()*64,Math.random()*3,0,7);g.fill()}})}));
const label=t=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:canvas(256,64,g=>{g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=8;g.fillStyle='#fff';g.fillText(t,128,32)}),sizeAttenuation:false,depthTest:false,transparent:true}));s.scale.set(.11,.0275,1);return s};
const BODY=[['Sun','خورشید',['#fff3b0','#ffd44d','#ffb52e'],2.4],['Moon','ماه',['#cfcfcf','#a9a9a9'],.35],['Mercury','عطارد',['#a8998a','#8d8075'],.35],['Venus','زهره',['#e8cd91','#d9b36c'],.6],['Mars','مریخ',['#c1522b','#a8431f','#d0714a'],.5],['Jupiter','مشتری',['#d8c3a5','#b08a63','#efe2cc','#9c6b47'],1.4],['Saturn','زحل',['#e6d3a3','#cdb47b'],1.15],['Uranus','اورانوس',['#9fe0e6','#86cdd8'],.8],['Neptune','نپتون',['#4b70dd','#3a5bc0'],.8]];
const O={};for(const [k,n,c,z] of BODY){const g=new THREE.Group(),m=ball(c,z),l=label(n);g.add(m,l);l.position.set(0,z+.6,0);G.add(g);O[k]={g,l,z}}
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:canvas(128,128,g=>{const r=g.createRadialGradient(64,64,10,64,64,64);r.addColorStop(0,'rgba(255,220,120,.9)');r.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));glow.scale.set(9,9,1);O.Sun.g.add(glow);
const ring=new THREE.Mesh(new THREE.RingGeometry(1.5,2.4,64),new THREE.MeshBasicMaterial({color:0xcbb88a,side:THREE.DoubleSide,transparent:true,opacity:.75}));ring.rotation.x=-1.15;O.Saturn.g.add(ring);
const me=label('زمین');G.add(me);me.position.set(0,2,0);
function place(){const t=typeof tsim==='number'?tsim:Date.now(),n=t/864e5+2440587.5-2451545,T=n/36525,E=helio('Earth',T);
 for(const k in O){let v,d;
  if(k=='Moon'){const M=(134.963+13.064993*n)*R,l=(218.316+13.176396*n)*R+6.289*R*Math.sin(M),b=5.128*R*Math.sin((93.272+13.22935*n)*R);v=[Math.cos(b)*Math.cos(l),Math.cos(b)*Math.sin(l),Math.sin(b)];O[k].g.position.copy(toScene(v,6));continue}
  if(k=='Sun')v=E.map(x=>-x);else v=helio(k,T).map((x,i)=>x-E[i]);
  d=Math.hypot(...v);O[k].g.position.copy(toScene(v,9+9*Math.log2(1+d)))}}
const note=document.createElement('div');note.textContent='جهت‌ها تقریباً واقعی؛ فاصله و اندازه نمایشی';note.style.cssText='position:absolute;left:0;right:0;bottom:78px;text-align:center;font:11px sans-serif;color:#cdd9ea;pointer-events:none;display:none;z-index:3';
const btn=document.createElement('button');btn.type='button';btn.textContent='🪐';btn.setAttribute('aria-label','نمای منظومهٔ شمسی');btn.style.cssText='position:absolute;left:10px;top:64px;width:44px;height:44px;border-radius:12px;border:1px solid #fff5;background:#000a;color:#fff;font-size:20px;z-index:4';
btn.onclick=()=>{tdist=tdist>20?3:95};
const host=document.getElementById('cv').parentElement;host.append(note,btn);
function tick(){const on=dist>7&&!(typeof satView!=='undefined'&&satView);G.visible=on;note.style.display=dist>20&&on?'block':'none';me.visible=dist>30;if(on)place();requestAnimationFrame(tick)}
tick();
})();

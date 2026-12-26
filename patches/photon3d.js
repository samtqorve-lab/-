(function(){
/* نمای سه‌بعدی مراحل سفر فوتون؛ متن و دکمه‌ها از photon.js می‌آیند */
const sel=document.querySelector('select[aria-label="سنجنده"]');if(!sel)return;
const root=sel.closest('div'),c2=root.querySelector('canvas'),h3=root.querySelector('h3'),play=root.querySelector('[data-a=s]'),spd=root.querySelector('[data-a=v]');
let R;try{R=new THREE.WebGLRenderer({antialias:true})}catch(e){return}
R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.toneMapping=THREE.ACESFilmicToneMapping;
const el=R.domElement;el.style.cssText='width:100%;height:auto;aspect-ratio:36/25;border-radius:14px;display:block;touch-action:none';c2.style.display='none';c2.before(el);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),M=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o},std=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.7},o));
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
const glowT=tex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const glow=(col,s)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));o.scale.set(s,s,1);return o};
const granT=tex(1024,512,g=>{g.fillStyle='#e06a00';g.fillRect(0,0,1024,512);for(let i=0;i<9000;i++){const x=Math.random()*1024,y=Math.random()*512,r=2+Math.random()*7;g.fillStyle=`hsla(${28+Math.random()*24},100%,${48+Math.random()*30}%,.75)`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}for(let i=0;i<9;i++){g.fillStyle='rgba(70,20,0,.75)';g.beginPath();g.arc(Math.random()*1024,120+Math.random()*270,3+Math.random()*11,0,7);g.fill()}});
const sunM=(r,x=0)=>{const g=new THREE.Group();g.add(M(new THREE.SphereGeometry(r,64,48),new THREE.MeshBasicMaterial({map:granT})),glow('#ff9a2a',r*3.6));g.position.x=x;return g};
const satM=()=>{const g=new THREE.Group(),cell=tex(256,64,x=>{x.fillStyle='#9aa4b8';x.fillRect(0,0,256,64);for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=`hsl(224,60%,${18+(i+j)%3*3}%)`;x.fillRect(i*16+1,j*16+1,14,14)}});
 g.rotation.x=.55;g.add(M(new THREE.BoxGeometry(.8,.7,.9),std('#d2a84a',{metalness:.7,roughness:.35})));for(const s of[-1,1])g.add(M(new THREE.BoxGeometry(1.9,.04,.7),std('#fff',{map:cell,metalness:.4,roughness:.3}),s*1.45,0,0));
 g.add(M(new THREE.CylinderGeometry(.24,.3,.45,32),std('#222833',{metalness:.6}),0,-.55,0),M(new THREE.CircleGeometry(.2,32),std('#5ab0ff',{metalness:1,roughness:.1,side:2}),0,-.79,0).rotateX(Math.PI/2));return g};
const land=()=>{const g=new THREE.PlaneGeometry(12,7,160,100);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[],k=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=Math.sin(x*2.1+z)*.12+Math.sin(z*3.3-x*1.4)*.09+Math.sin(x*7+z*5)*.025,s=Math.random()*.06;
  if(x<-2){k.setHSL(.29,.55,.2+y*.25+s);y+=Math.random()*.1}else if(x<2){k.setHSL(.08,.4,.33+y*.3+s*.6)}else{y=Math.sin(x*9+z*4)*.012;k.setHSL(.57,.7,.2+s*.2)}p.setY(i,y);col.push(k.r,k.g,k.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return M(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}))};
/* رشتهٔ فوتون‌ها: از a به b با دنبالهٔ درخشان و نوسان مارپیچ */
function beam(sc,a,b,color,o={}){const n=o.n||70,pos=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 sc.add(new THREE.Points(g,new THREE.PointsMaterial({color,size:(o.size||.13)*2.4,toneMapped:false,map:glowT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})));
 const d=b.clone().sub(a),u=d.clone().cross(V(0,0,1)).normalize(),w=d.clone().cross(u).normalize(),v=V(0,0,0),amp=o.amp==null?.09:o.amp;
 return t=>{for(let i=0;i<n;i++){const q=((t*(o.speed||.5)+(i%5)/5-(i/5|0)*.008)%1+1)%1,ph=q*d.length()*9;v.copy(a).addScaledVector(d,q).addScaledVector(u,Math.sin(ph)*amp).addScaledVector(w,Math.cos(ph)*amp);pos.set([v.x,v.y,v.z],i*3)}g.attributes.position.needsUpdate=true}}
const stars=sc=>{const a=[];for(let i=0;i<900;i++){const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(40);a.push(v.x,v.y,v.z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));sc.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#cdd9ff',size:.09})))};
function build(kind,mode){const s=new THREE.Scene(),u=[],B=(...a)=>u.push(beam(s,...a));s.add(new THREE.HemisphereLight('#bcd4ff','#1a1208',.55));const L=new THREE.DirectionalLight('#fff4de',1.5);L.position.set(-4,6,3);s.add(L);let dist=7,y=1.2;
 if(kind=='core'){stars(s);const shell=M(new THREE.SphereGeometry(3,48,32,0,4.7),new THREE.MeshBasicMaterial({map:granT,side:2,transparent:true,opacity:.35}));s.add(shell,glow('#ffb040',5));
  const p=[0,1,2,3].map(()=>M(new THREE.SphereGeometry(.28,32,24),std('#ff5a50',{emissive:'#801510'}))),he=new THREE.Group();[[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]].forEach((q,i)=>he.add(M(new THREE.SphereGeometry(.27,32,24),std(i<2?'#ff5a50':'#c9cfe0',{emissive:'#33104a'}),q[0]*.18,q[1]*.18,q[2]*.18)));s.add(he,...p);const flash=glow('#e0b0ff',1);s.add(flash);
  for(let i=0;i<6;i++){const a=i*1.05;B(V(0,0,0),V(Math.cos(a)*3.4,Math.sin(a*1.7)*2,Math.sin(a)*3.4),'#d890ff',{n:35})}
  u.push(t=>{const q=(t*2)%1,done=q>.55;p.forEach((m,i)=>{m.visible=!done;const a=i*1.57+t*6,r=2*(1-q/.55)+.2;m.position.set(Math.cos(a)*r,Math.sin(a*2)*r*.4,Math.sin(a)*r)});he.visible=done;he.rotation.y=t*7;flash.scale.setScalar(done?Math.max(.1,5*(1-(q-.55)*3)):.1)})}
 else if(kind=='walk'){stars(s);dist=8.5;for(const [r,c,o]of[[3,'#7a2500',.28],[2.1,'#d06000',.3],[.9,'#ffd36b',.9]])s.add(M(new THREE.SphereGeometry(r,48,32,1.2,4.6),new THREE.MeshBasicMaterial({color:c,side:2,transparent:true,opacity:o,depthWrite:false})));
  const path=[V(0,0,0)];while(path.length<600){const l=path[path.length-1],v=l.clone().add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.42)).addScaledVector(l.clone().normalize(),.022);if(v.length()>2.1)v.setLength(2.05);path.push(v)}
  const g=new THREE.BufferGeometry().setFromPoints(path),ph=glow('#fff0a0',.55);s.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:'#fff6c0',transparent:true,opacity:.7})),ph);u.push(t=>{const i=Math.floor(t*599);g.setDrawRange(0,i+1);ph.position.copy(path[i])});for(let i=0;i<7;i++){const a=i*.9;B(V(Math.cos(a)*2.1,Math.sin(a)*2.1,0),V(Math.cos(a)*3,Math.sin(a)*3,0),'#ffb52e',{n:25,amp:.18})}}
 else if(kind=='surf'){stars(s);const sn=sunM(2.6);sn.position.y=-1.8;s.add(sn);const cols=['#9d6bff','#3aa0ff','#3ee06a','#ffe14d','#ff9a2e','#ff5340'];for(let i=0;i<14;i++){const a=V(Math.sin(i*2.4)*1.6,.2+(i%3)*.15,Math.cos(i*2.4)*1.6).add(V(0,-1.8,0)),d=a.clone().sub(V(0,-1.8,0)).normalize();B(a.clone().copy(V(0,-1.8,0)).addScaledVector(d,2.6),a.clone().copy(V(0,-1.8,0)).addScaledVector(d,6.5),cols[i%6],{n:25,speed:.7})}u.push(t=>sn.rotation.y=t*.8);y=1}
 else if(kind=='space'){stars(s);dist=10;const sn=sunM(1.5,-4.6),e=new THREE.Mesh(earth.geometry,em);e.position.x=4.4;e.scale.setScalar(.8);s.add(sn,e);for(let i=0;i<9;i++)B(V(-3,Math.sin(i*2)*.9,Math.cos(i*2)*.9),V(3.7,Math.sin(i*2)*.45,Math.cos(i*2)*.45),i%3?'#ffe68a':'#7ec8ff',{n:30,speed:.35});u.push(t=>{sn.rotation.y=t;e.rotation.y=t*.8})}
 else if(kind=='det'){L.intensity=3;s.add(new THREE.AmbientLight('#8899cc',1.2));const lens=M(new THREE.SphereGeometry(1.1,48,32),std('#8ccfff',{transparent:true,opacity:.35,metalness:.9,roughness:.05}),-2,0,0);lens.scale.x=.25;const prism=M(new THREE.CylinderGeometry(.6,.6,1.2,3),std('#c8d8ff',{transparent:true,opacity:.45,metalness:.8,roughness:.05}));s.add(lens,prism);
  const px=[];for(let i=0;i<5;i++)for(let j=0;j<8;j++){const m=M(new THREE.BoxGeometry(.12,.3,.22),std('#4a5878',{metalness:.3}),3,1.4-i*.7,j*.25-.9);px.push(m);s.add(m)}
  ['#3aa0ff','#3ee06a','#ff5340','#d63a6a','#b0602d'].forEach((col,i)=>{B(V(-5,(i-2)*.25,0),V(-2,(i-2)*.25,0),col,{n:20,amp:.04});B(V(-2,(i-2)*.25,0),V(0,0,0),col,{n:18,amp:.03});B(V(0,0,0),V(2.9,1.4-i*.7,0),col,{n:25,amp:.03});B(V(3.1,1.4-i*.7,0),V(4.2,-2.2,0),'#70d8ff',{n:14,amp:0,size:.09})});
  u.push(t=>px.forEach((m,i)=>m.material.emissive.setScalar(i<t*40?((i*37)%11)/14:0)));dist=8.5;y=.8}
 else{const g=land();s.add(g);s.background=new THREE.Color('#0a1a33');const sat=satM();sat.position.set(0,3.3,0);if(kind!='down'&&kind!='hit')s.add(sat);dist=10;y=2.6;
  if(kind=='down'){const oz=M(new THREE.PlaneGeometry(12,7),new THREE.MeshBasicMaterial({color:'#8a6cff',transparent:true,opacity:.16,side:2,depthWrite:false}),0,3.6,0);oz.rotation.x=Math.PI/2;s.add(oz);for(let i=0;i<14;i++){const p=M(new THREE.SphereGeometry(.28+i%4*.09,20,14),std('#fff',{transparent:true,opacity:.55,roughness:1}),2+Math.sin(i*2.3)*.8,2.2+Math.cos(i)*.15,Math.cos(i*3)*.6);p.scale.y=.6;s.add(p)}
   B(V(-5,5.4,0),V(-4,3.6,0),'#a35cff');B(V(-2.6,5.4,0),V(-1.7,2.7,0),'#3aa0ff');for(let i=0;i<8;i++){const a=i*.8;B(V(-1.7,2.7,0),V(-1.7+Math.cos(a)*1.3,2.7+Math.sin(a)*.9,Math.sin(a*2)),'#3aa0ff',{n:10,amp:.02})}B(V(-1,5.4,0),V(.2,0,0),'#ffd23e',{n:90});B(V(1.2,5.4,0),V(2,2.4,0),'#fff');B(V(2,2.4,0),V(3.6,5.4,0),'#fff')}
  else if(kind=='hit'){[-4,0,4].forEach(x=>B(V(x-2.2,5,0),V(x,0,0),'#ffd23e'));[['#3ee06a',-4,9],['#ff4a3a',-4,2],['#c99b62',0,6],['#3aa0ff',4,2]].forEach(([c,x,n],j)=>{for(let i=0;i<n;i++){const a=i*2.4+j;B(V(x,.05,0),V(x+1+Math.cos(a)*1.1,3-(j==1)*1.5,Math.sin(a)*1.3),c,{n:12,amp:.05})}})}
  else if(kind=='up'){[-3.6,0,3.6].forEach((x,i)=>B(V(x,0,0),V(x*.06,2.6,0),['#3ee06a','#ff9a5a','#3aa0ff'][i],{n:i==2?20:60}));B(V(4,2,0),V(.3,2.8,0),'#7ec8ff',{n:35,amp:.3})}
  else{const c={sar:'#4de0ff',ice:'#3cff6a',smap:'#c6ff4d',tir:'#ff6b3d'}[mode];
   if(mode=='sar'||mode=='ice'){const tx=mode=='sar'?V(2.6,0,0):V(0,0,0),dn=beam(s,V(0,2.5,0),tx,c,{n:90,amp:mode=='sar'?.3:0}),up=beam(s,tx,V(0,2.5,0),c,{n:mode=='sar'?50:6,amp:mode=='sar'?.3:0}),n=s.children.length;const P=[s.children[n-2],s.children[n-1]];
    u.push(t=>{const back=(t*3)%1>.5;P[0].visible=!back;P[1].visible=back;(back?up:dn)(t)})}
   else{[-3,-1,1,3].forEach(x=>B(V(x,0,0),V(x*.08,2.6,0),c,{n:40,amp:.2}));if(mode=='smap'){const d=M(new THREE.SphereGeometry(1.1,32,16,0,7,2.45,.69),std('#ddd',{wireframe:true}),0,3.9,0);s.add(d)}}}}
 return{s,u,dist,y}}
const cam=new THREE.PerspectiveCamera(45,36/25,.1,120);let S,key='',t=0,last=0,yaw=0,pit=0,drag=null,on=false;
el.onpointerdown=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};el.onpointerup=el.onpointercancel=()=>drag=null;
el.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.01;pit=Math.max(-.3,Math.min(1,pit+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]};
const kindOf=h=>/هسته/.test(h)?'core':/طولانی/.test(h)?'walk':/فوتوسفر/.test(h)?'surf':/خلأ/.test(h)?'space':/عبور از جو/.test(h)?'down':/برخورد/.test(h)?'hit':/برگشت/.test(h)?'up':/آشکارساز —/.test(h)&&!/QWIP/.test(h)?'det':'rad';
function frame(now){if(root.parentElement.hidden){on=false;return}requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
 const k=h3.textContent+sel.value;if(k!==key){key=k;if(S)S.s.traverse(o=>{if(o.geometry&&o.geometry!==earth.geometry)o.geometry.dispose()});S=build(kindOf(h3.textContent),sel.value);t=0;yaw=0;pit=0}
 if(play.textContent!=='▶')t+=dt/9*(/۲$/.test(spd.textContent)?2:/۵/.test(spd.textContent)?.5:1);
 const w=el.clientWidth;if(w&&el.width!==Math.round(w*R.getPixelRatio()))R.setSize(w,w*25/36,false);
 S.u.forEach(f=>f(t%1.0001));const a=yaw+Math.sin(now/7000)*.25,d=S.dist;cam.position.set(Math.sin(a)*d*Math.cos(pit),S.y+Math.sin(pit)*d,Math.cos(a)*d*Math.cos(pit));cam.lookAt(0,S.y>2?2:0,0);R.render(S.s,cam)}
new MutationObserver(()=>{if(!root.parentElement.hidden&&!on){on=true;last=performance.now();requestAnimationFrame(frame)}}).observe(root.parentElement,{attributes:true,attributeFilter:['hidden']});
})();

(function(){
/* کرهٔ پرجزئیات: کاشی‌های Esri (مرکاتور) روی کره، فقط وقتی نزدیک می‌شوید */
if(typeof earth==='undefined')return;
const base='https://server.arcgisonline.com/ArcGIS/rest/services/',group=new THREE.Group(),cache=new Map(),L=new THREE.TextureLoader();earth.add(group);L.setCrossOrigin('anonymous');
const latOf=(y,n)=>Math.atan(Math.sinh(Math.PI*(1-2*y/n)));
function tile(z,x,y,ref){const n=2**z,K=z<6?24:8,pos=[],uv=[],ix=[],r=1.00012+z*1e-6+(ref?4e-6:0);
 for(let j=0;j<=K;j++){const la=latOf(y+j/K,n);for(let i=0;i<=K;i++){const lo=((x+i/K)/n*360-180)*Math.PI/180;pos.push(r*Math.cos(la)*Math.cos(lo),r*Math.sin(la),-r*Math.cos(la)*Math.sin(lo));uv.push(i/K,1-j/K)}}
 for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=j*(K+1)+i,b=a+K+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;m.renderOrder=z*2+(ref?1:0);
 L.load(base+(ref?'Reference/World_Boundaries_and_Places':'World_Imagery')+'/MapServer/tile/'+z+'/'+y+'/'+x,t=>{t.anisotropy=8;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;m.material.map=t;m.material.needsUpdate=true;m.visible=true});
 group.add(m);return m}
const credit=document.createElement('div');credit.textContent='Imagery © Esri, Maxar, Earthstar Geographics';credit.style.cssText='position:absolute;left:6px;bottom:2px;font:9px sans-serif;color:#fff;text-shadow:0 0 3px #000;pointer-events:none;display:none;direction:ltr;z-index:3';document.getElementById('cv').parentElement.appendChild(credit);
let last='';
setInterval(()=>{try{
 const h=dist-1,on=h<1.2&&!(typeof satView!=='undefined'&&satView);group.visible=on;credit.style.display=on?'block':'none';if(!on)return;
 const v=viewInfo(),la=Math.max(-84,Math.min(84,v.la))*Math.PI/180,cv=document.getElementById('cv'),asp=Math.max(1,cv.clientWidth/cv.clientHeight);
 const z=Math.max(3,Math.min(17,Math.floor(Math.log2(40075*Math.cos(la)*3/(v.vk*asp)))));
 const want=new Set();
 for(const [zz,R] of [[Math.max(3,z-2),2],[z,3]]){const n=2**zz,cx=Math.floor((v.lo+180)/360*n),cy=Math.floor((1-Math.asinh(Math.tan(la))/Math.PI)/2*n);
  for(let dx=-R;dx<=R;dx++)for(let dy=-R;dy<=R;dy++){const y=cy+dy;if(y<0||y>=n)continue;const x=((cx+dx)%n+n)%n;want.add(zz+'/'+x+'/'+y);if(zz==z&&z>=5)want.add(zz+'/'+x+'/'+y+'/r')}}
 const sig=[...want].join();if(sig!==last){last=sig;want.forEach(k=>{if(!cache.has(k)){const [a,b,c,r]=k.split('/');cache.set(k,tile(+a,+b,+c,!!r))}})}
 if(cache.size>260)for(const [k,m] of cache){if(want.has(k))continue;group.remove(m);m.geometry.dispose();m.material.map&&m.material.map.dispose();m.material.dispose();cache.delete(k);if(cache.size<=180)break}
}catch(e){}},300);
/* مدل‌های واقعی‌تر: بازتاب محیط، پنل سلولی، قاب لبه‌ها */
try{
 const tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
 const cells=tx(512,256,g=>{g.fillStyle='#c9ced8';g.fillRect(0,0,512,256);for(let i=0;i<16;i++)for(let j=0;j<8;j++){const x=i*32+2,y=j*32+2;g.fillStyle='hsl('+(222+(i*7+j*5)%8)+',62%,'+(17+(i*3+j*11)%7)+'%)';g.fillRect(x,y,28,28);g.strokeStyle='rgba(190,205,235,.45)';g.lineWidth=.7;for(const o of [9,19]){g.beginPath();g.moveTo(x+o,y);g.lineTo(x+o,y+28);g.stroke()}}});
 const sky=tx(256,128,g=>{const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#05070d');gr.addColorStop(.5,'#1b2436');gr.addColorStop(.62,'#4f86c6');gr.addColorStop(1,'#1d4a57');g.fillStyle=gr;g.fillRect(0,0,256,128);const s=g.createRadialGradient(60,35,0,60,35,22);s.addColorStop(0,'#fff');s.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=s;g.fillRect(30,5,60,60)});
 sky.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(r2);sc2.environment=pm.fromEquirectangular(sky).texture;pm.dispose();
 r2.toneMapping=THREE.ACESFilmicToneMapping;r2.toneMappingExposure=1.15;
 const old=matFor;matFor=function(id,sh,c){if(sh=='p')return new THREE.MeshStandardMaterial({map:cells,roughness:.22,metalness:.55,side:THREE.DoubleSide,emissive:0});const m=old(id,sh,c);if(c=='foil'||(!c&&id=='bus')){m.metalness=.9;m.roughness=.33;m.bumpScale=.03}else{m.metalness=.55;m.roughness=.4}return m};
 const mk=mkModel2;mkModel2=function(k,pre){const g=mk(k,pre);g.children.forEach(m=>{const t=m.geometry.type;if(t=='BoxGeometry'||t=='CylinderGeometry')m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,40),new THREE.LineBasicMaterial({color:0xaab4c4,transparent:true,opacity:.55})))});return g};
}catch(e){console.warn(e)}
})();

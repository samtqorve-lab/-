(function(){
/* تمرکز و زوم روی هر سیاره + بافت و سایه‌روشن واقعی‌تر */
if(typeof earth==='undefined')return;
const G=sc.children.find(o=>o.type==='Group'&&o.children.length===10&&o.children[0].children.length>=3);if(!G)return;
const NAMES=['خورشید','ماه','عطارد','زهره','مریخ','مشتری','زحل','اورانوس','نپتون'];
const noise=`float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}`;
const LOOK=[null,['#5d5d5d','#c9c6c0',0],['#5a5048','#b9ab9b',0],['#b98a46','#f1ddab',1],['#7a2c14','#d9824a',0],['#8f6b4c','#efe0c4',2],['#a8905f','#eedcaa',2],['#79c4cf','#b4eaee',1],['#2a49ad','#6f97ee',1]];
const time={value:0},sunP={value:new THREE.Vector3()};
G.children.slice(0,9).forEach((g,i)=>{const L=LOOK[i];g.children[0].material=new THREE.ShaderMaterial({uniforms:{time,sunP,a:{value:new THREE.Color(L?L[0]:'#d84a00')},b:{value:new THREE.Color(L?L[1]:'#ffe9a0')}},
 vertexShader:'varying vec3 p,nn,w;void main(){p=normalize(position);nn=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:'uniform float time;uniform vec3 sunP,a,b;varying vec3 p,nn,w;'+noise+(i==0?'void main(){float v=fbm(p*9.+vec3(time*.15))*.7+fbm(p*28.-vec3(time*.3))*.5;vec3 c=mix(a,b,smoothstep(.3,.85,v));float rim=pow(max(dot(normalize(cameraPosition-w),nn),0.),.4);gl_FragColor=vec4(c*(.55+.6*rim),1.);}':
 'void main(){float v='+(L[2]==2?'fbm(vec3(0.,p.y*9.,0.)+fbm(p*4.)*1.3)':L[2]==1?'fbm(p*3.+fbm(p*5.))':'fbm(p*4.)*.7+fbm(p*17.)*.45')+';vec3 c=mix(a,b,smoothstep(.28,.72,v));float d=max(dot(nn,normalize(sunP-w)),0.);gl_FragColor=vec4(c*(.08+1.05*d),1.);}')})});
let f=-1;
const bar=document.createElement('div');bar.style.cssText='position:absolute;left:62px;right:8px;top:64px;display:none;gap:6px;overflow-x:auto;z-index:5;direction:rtl;padding-bottom:4px';
const set=i=>{f=i;if(i>=0)tdist=30;else tdist=3;[...bar.children].forEach(b=>b.style.background=+b.dataset.i===i?'#0b63ce':'#000b')};
[...NAMES,'زمین'].forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.dataset.i=i<9?i:-1;b.style.cssText='flex:0 0 auto;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid #fff5;background:#000b;color:#fff;font:inherit;font-size:13px';b.onclick=()=>set(+b.dataset.i);bar.appendChild(b)});
const cv=document.getElementById('cv');cv.parentElement.appendChild(bar);
let down=null;cv.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{if(!down||!G.visible||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;const r=cv.getBoundingClientRect();let best=-1,bd=40;G.children.slice(0,9).forEach((g,i)=>{const q=g.position.clone().project(cam);if(q.z>1)return;const d=Math.hypot(r.left+(q.x+1)/2*r.width-e.clientX,r.top+(1-q.y)/2*r.height-e.clientY);if(d<bd){bd=d;best=i}});if(best>=0)setTimeout(()=>set(best),0)});
const render=rd.render.bind(rd);
rd.render=(s,c)=>{if(s===sc){time.value=performance.now()/1000;sunP.value.copy(G.children[0].position);bar.style.display=dist>7?'flex':'none';
 if(f>=0&&dist<=7.2){f=-1;tdist=Math.min(tdist,3)}
 if(f>=0){const g=G.children[f],z=g.children[0].geometry.parameters.radius,dir=c.position.clone().normalize(),fd=z*(2+Math.max(0,dist-8)*.14),p=c.position.clone(),q=c.quaternion.clone(),near=c.near;
  c.position.copy(g.position).addScaledVector(dir,fd);c.lookAt(g.position);c.near=.02;c.updateProjectionMatrix();c.updateMatrixWorld();render(s,c);c.position.copy(p);c.quaternion.copy(q);c.near=near;return}}
 render(s,c)};
})();

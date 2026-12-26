import bpy,math,random,sys,os,time
from mathutils import Vector
from math import sin,cos,pi
W=os.path.dirname(os.path.abspath(__file__))+'/';FPS=int(os.environ.get('FPS','10'))
DUR=[4,6,6,5,6,7,7,6]
a=sys.argv[sys.argv.index('--')+1:];SC=int(a[0]);TEST=len(a)>1
random.seed(5+SC)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;r=sc.render
r.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SAMPLES','8'));sc.cycles.use_denoising=False;sc.cycles.max_bounces=3;sc.cycles.transparent_max_bounces=6;r.use_persistent_data=True
r.resolution_x,r.resolution_y=[int(v) for v in os.environ.get('RES','768x432').split('x')];sc.view_settings.view_transform='Filmic';r.image_settings.file_format='PNG'
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(0.0015,0.002,0.006,1)
def link(o):sc.collection.objects.link(o);return o
def mat(n,col,metal=0,rough=.5,em=None,es=0,alpha=1,trans=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=(*col,1);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Alpha'].default_value=alpha
    I['Transmission Weight'].default_value=trans
    if em:I['Emission Color'].default_value=(*em,1);I['Emission Strength'].default_value=es
    return m
def emis(col,s):
    m=bpy.data.materials.new('e');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
    e=nt.nodes.new('ShaderNodeEmission');o=nt.nodes.new('ShaderNodeOutputMaterial');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=s;nt.links.new(e.outputs[0],o.inputs[0]);return m
def obj(mesh,loc,m,smooth=True):
    o=link(bpy.data.objects.new('o',mesh));o.location=loc;mesh.materials.append(m)
    if smooth:
        for p in mesh.polygons:p.use_smooth=True
    return o
def mesh_from(op,**k):
    op(**k);o=bpy.context.object;me=o.data;bpy.data.objects.remove(o);return me
def sphere(loc,rad,m,seg=96):
    return obj(mesh_from(bpy.ops.mesh.primitive_uv_sphere_add,segments=seg,ring_count=seg//2,radius=rad),loc,m)
def box(loc,dim,m,bev=.03,rot=(0,0,0)):
    me=mesh_from(bpy.ops.mesh.primitive_cube_add,size=1);me.transform(__import__('mathutils').Matrix.Diagonal((*dim,1)))
    o=obj(me,loc,m,False);o.rotation_euler=rot
    if bev:md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=2
    return o
def cyl(loc,rad,depth,m,rot=(0,0,0)):
    o=obj(mesh_from(bpy.ops.mesh.primitive_cylinder_add,vertices=48,radius=rad,depth=depth),loc,m);o.rotation_euler=rot;o.data.use_auto_smooth=True;return o
def sunmat(strength=1.0,scale=3.2):
    m=bpy.data.materials.new('sun');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
    tc=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');L(tc.outputs['Object'],mp.inputs[0])
    big=N('ShaderNodeTexNoise');big.inputs['Scale'].default_value=scale*.45;big.inputs['Detail'].default_value=6;L(mp.outputs[0],big.inputs[0])
    vo=N('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=scale*4.5;L(mp.outputs[0],vo.inputs['Vector'])
    mix=N('ShaderNodeMath');mix.operation='MULTIPLY_ADD';L(vo.outputs['Distance'],mix.inputs[0]);mix.inputs[1].default_value=-.5;L(big.outputs['Fac'],mix.inputs[2])
    lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35
    limb=N('ShaderNodeMath');limb.operation='MULTIPLY_ADD';L(lw.outputs['Facing'],limb.inputs[0]);limb.inputs[1].default_value=-.28;L(mix.outputs[0],limb.inputs[2])
    cr=N('ShaderNodeValToRGB');el=cr.color_ramp.elements;el[0].position=.0;el[0].color=(.12,.006,0,1);el[1].position=.62;el[1].color=(1,.62,.18,1)
    for p,c in((.22,(.55,.055,.001,1)),(.4,(1,.2,.008,1))):e=el.new(p);e.color=c
    L(limb.outputs[0],cr.inputs[0]);em=N('ShaderNodeEmission');em.inputs[1].default_value=1.5*strength;L(cr.outputs[0],em.inputs[0]);o=N('ShaderNodeOutputMaterial');L(em.outputs[0],o.inputs[0])
    return m,mp
def stars(n=500,R=90):
    me=mesh_from(bpy.ops.mesh.primitive_ico_sphere_add,subdivisions=1,radius=1);me.materials.append(emis((.8,.87,1),2.5))
    for i in range(n):
        v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*R
        o=link(bpy.data.objects.new('s',me));o.location=v;s=random.choice([.04,.06,.08,.14]) ;o.scale=(s,s,s)
def cam(lens=45):
    c=bpy.data.cameras.new('c');c.lens=lens;o=link(bpy.data.objects.new('c',c));sc.camera=o;return o
def look(c,pos,tgt):
    c.location=pos;c.rotation_euler=(Vector(tgt)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def sunlight(rot,e=3.5):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=(1,.95,.88);o=link(bpy.data.objects.new('s',l));o.rotation_euler=rot
def earth(loc,rad):
    m=bpy.data.materials.new('earth');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];N=nt.nodes.new;L=nt.links.new
    d=N('ShaderNodeTexImage');d.image=bpy.data.images.load(W+'tex0.jpg');L(d.outputs[0],b.inputs['Base Color'])
    n=N('ShaderNodeTexImage');n.image=bpy.data.images.load(W+'tex1.jpg');L(n.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.12;b.inputs['Roughness'].default_value=.62
    e=sphere(loc,rad,m,128)
    a=bpy.data.materials.new('atm');a.use_nodes=True;nt=a.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
    lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;pw=N('ShaderNodeMath');pw.operation='POWER';L(lw.outputs['Facing'],pw.inputs[0]);pw.inputs[1].default_value=4
    em=N('ShaderNodeEmission');em.inputs[0].default_value=(.08,.33,1,1);em.inputs[1].default_value=.9;tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');L(pw.outputs[0],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(em.outputs[0],mx.inputs[2]);o=N('ShaderNodeOutputMaterial');L(mx.outputs[0],o.inputs[0])
    sphere(loc,rad*1.018,a,96);return e
def satellite(loc,scale=1.0):
    root=link(bpy.data.objects.new('sat',None));root.location=loc;root.scale=(scale,)*3
    gold=mat('foil',(.83,.55,.16),1,.32);nt=gold.node_tree;nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=9;bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.08
    nt.links.new(nz.outputs['Fac'],bp.inputs['Height']);nt.links.new(bp.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
    cell=mat('cell',(.012,.03,.13),.75,.22);alu=mat('alu',(.7,.72,.76),1,.3);dk=mat('dk',(.015,.017,.022),.4,.35);glass=mat('lens',(.05,.2,.45),1,.05)
    P=[box((0,0,0),(1.3,1.1,1.5),gold,.08),cyl((0,0,-1.05),.42,.7,dk),cyl((0,0,-1.42),.34,.06,glass),box((0,0,.82),(1.0,.8,.12),alu),cyl((.35,.3,1.15),.03,.6,alu),sphere((.35,.3,1.5),.12,alu,24)]
    for s in(-1,1):
        P.append(cyl((s*.85,0,0),.05,.45,alu,(0,pi/2,0)))
        for k in range(3):
            x=s*(1.55+k*.96);P.append(box((x,0,0),(.92,.05,1.25),alu,.01))
            for i in range(5):
                for j in range(6):P.append(box((x-.36+i*.18,-.032,-.52+j*.208),(.165,.012,.192),cell,0))
    for p in P:p.parent=root
    return root
def photon(col,rad=.06,s=14):
    return sphere((0,0,0),rad,emis(col,s),12)
def glare(th=1.0,size=7,mix=0):
    sc.use_nodes=True;nt=sc.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');g=nt.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.threshold=th;g.size=size;g.quality='MEDIUM';g.mix=mix
    c=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],g.inputs[0]);nt.links.new(g.outputs[0],c.inputs[0])
sm=lambda x:x*x*(3-2*x)
C=cam();glare(1.1,7)
if SC==0:
    stars();m,mp=sunmat();sphere((0,0,0),4,m,128)
    def up(u,t):mp.inputs['Location'].default_value=(0,0,t*.05);look(C,(9-4*sm(u),-22+9*sm(u),4-2*u),(-2+2*u,0,0))
elif SC==1:
    stars(250);P=[];red=mat('p',(.9,.08,.04),.1,.3,(.8,.05,.01),.8);gry=mat('n',(.6,.65,.8),.1,.3,(.25,.3,.5),.4)
    m,mp=sunmat(.22,.5);bg=sphere((0,18,0),14,m,64)
    for i in range(4):P.append(sphere((0,0,0),.55,red,48))
    He=[sphere(Vector(v)*.36,.52,red if i<2 else gry,48) for i,v in enumerate([(1,1,1),(-1,-1,1),(1,-1,-1),(-1,1,-1)])]
    fl=sphere((0,0,0),1,emis((.8,.6,1),9),32);G=[photon((.75,.45,1),.11,18) for i in range(48)];dirs=[Vector((random.gauss(0,1),random.gauss(0,.5),random.gauss(0,1))).normalized() for _ in G]
    l=bpy.data.lights.new('a','AREA');l.energy=350;l.size=6;o=link(bpy.data.objects.new('a',l));look(o,(-4,-8,5),(0,0,0))
    def up(u,t):
        k=min(1,u/.55);done=u>.55
        for i,p in enumerate(P):
            ang=i*pi/2+t*2.2;rr=5*(1-sm(k))+.35;p.location=(cos(ang)*rr,sin(ang*1.7)*rr*.25,sin(ang)*rr);p.hide_render=done
        for h in He:h.hide_render=not done
        for i,h in enumerate(He):
            v=Vector([(1,1,1),(-1,-1,1),(1,-1,-1),(-1,1,-1)][i])*.36;a_=t*1.5;h.location=(v.x*cos(a_)-v.y*sin(a_),v.x*sin(a_)+v.y*cos(a_),v.z)
        d=(u-.55)/.45;fl.hide_render=not(done and d<.18);fl.scale=(.2+d*9,)*3
        for g,v in zip(G,dirs):g.hide_render=not done;g.location=v*(1+max(0,d)*7*(.6+random.random()*.05))
        mp.inputs['Location'].default_value=(t*.1,0,0);look(C,(sin(u*.8)*3,-12+2*u,2),(0,0,0))
elif SC in(2,3):
    stars(350);m,mp=sunmat(.9,3.2)
    def cut(rad,mm):
        me=mesh_from(bpy.ops.mesh.primitive_uv_sphere_add,segments=128,ring_count=64,radius=rad)
        import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<-1e-3 and v.co.x>-1e-3 and v.co.z>-1e-3],context='VERTS');bm.to_mesh(me);bm.free();return obj(me,(0,0,0),mm)
    cut(4,m);cut(3.96,sunmat(.22,1.2)[0]);cut(2.85,sunmat(.42,1.5)[0]);sphere((0,0,0),1.15,emis((1,.8,.35),3),64)
    if SC==2:
        path=[Vector((.4,-.4,.4))]
        d=Vector((1,-1,1)).normalized()
        while len(path)<260:
            v=path[-1]+Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-1,1)))*.3+d*.018
            v.x=abs(v.x);v.y=-abs(v.y);v.z=abs(v.z)
            if v.length>2.8:v=v.normalized()*2.75
            path.append(v)
        cu=bpy.data.curves.new('p','CURVE');cu.dimensions='3D';cu.bevel_depth=.018;sp=cu.splines.new('POLY');sp.points.add(len(path)-1)
        for i,p in enumerate(path):sp.points[i].co=(*p,1)
        cu.materials.append(emis((.55,.8,1),5));link(bpy.data.objects.new('p',cu));ph=photon((.7,.85,1),.14,30)
        def up(u,t):
            i=int(u*(len(path)-1));cu.bevel_factor_end=max(.002,u);ph.location=path[i];mp.inputs['Location'].default_value=(0,0,t*.02);look(C,(8.5-2*u,-11+1.5*u,6.5-u),(.3,0,.4))
    else:
        B=[]
        for i in range(70):
            v=Vector((random.random()+.02,-random.random()-.02,random.random()+.02)).normalized();B.append((v,random.random(),photon((1,.55,.12),random.uniform(.07,.13),7)))
        E_=[(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(),random.random(),photon(random.choice([(.5,.3,1),(.15,.55,1),(.2,1,.35),(1,.85,.2),(1,.25,.08)]),.055,16)) for i in range(150)]
        def up(u,t):
            for v,ph,o in B:q=(t*.25+ph)%1;o.location=v*(2.9+1.15*sin(q*pi))
            for v,ph,o in E_:q=(t*.3+ph)%1;o.location=v*(4.05+q*4)
            mp.inputs['Location'].default_value=(0,0,t*.03);look(C,(11+2*u,-13-3*u,7),(0,0,0))
elif SC==4:
    stars(600);m,mp=sunmat();sphere((-14,0,0),4.5,m,128);earth((13,0,0),2.2);sunlight((0,-pi/2+.5,0),4.5);sunlight((math.radians(55),0,0),1.2)
    ph=[(random.random(),Vector((0,random.gauss(0,.8),random.gauss(0,.8))),photon(random.choice([(1,.85,.3),(1,.95,.7),(.4,.7,1),(1,.4,.15)]),.07,14)) for i in range(160)]
    def up(u,t):
        for q0,off,o in ph:
            x=-9.3+((q0*7+u*22)%20.5);o.location=Vector((x,0,0))+off;o.hide_render=x>-9.3+u*30;o.scale=(3.5,.7,.7)
        look(C,(-7+10*sm(u),-27+5*u,5),(-3+10*sm(u),0,0))
elif SC==5:
    stars();e=earth((0,0,-9),8);sunlight((math.radians(38),math.radians(-35),0),4.2)
    e.rotation_euler=(math.radians(58),0,math.radians(-145))
    s=satellite((0,0,2.6),.55)
    beams=[]
    src=Vector((-12,-2,9));
    for i in range(60):
        g=Vector((random.uniform(-.7,.7),random.uniform(-.7,.7),-1.02))
        beams.append((random.random(),g,photon((1,.86,.35),.04,16),photon(random.choice([(.2,1,.35),(1,.35,.12),(.25,.6,1)]),.04,16)))
    def up(u,t):
        for q0,g,i_,o_ in beams:
            q=(t*.45+q0)%1;i_.hide_render=q>.55;o_.hide_render=q<=.55
            i_.location=src.lerp(g,min(1,q/.55));o_.location=g.lerp(Vector((0,0,1.8)),max(0,(q-.55)/.45))
        e.rotation_euler.z=math.radians(-145)+u*.12;s.rotation_euler=(0,0,.35-.3*u);look(C,(5-3*u,-13+2.5*u,4.5-u),(0,0,.7))
elif SC==6:
    wd.node_tree.nodes['Background'].inputs[0].default_value=(.07,.09,.13,1);stars(150);sunlight((math.radians(50),math.radians(-30),0),2.5)
    l=bpy.data.lights.new('a','AREA');l.energy=300;l.size=5;o=link(bpy.data.objects.new('a',l));look(o,(0,-8,4),(0,0,0))
    mir=mat('mir',(.92,.94,.97),1,.04);dk=mat('dk',(.02,.022,.028),.5,.3);alu=mat('alu',(.65,.68,.72),1,.28)
    def dish(x,rad,inner,depth,sign):
        v=[];f=[];R_,S_=16,72
        for i in range(R_+1):
            rr=inner+(rad-inner)*i/R_
            for j in range(S_):a_=2*pi*j/S_;v.append((sign*depth*(rr/rad)**2,rr*cos(a_),rr*sin(a_)))
        for i in range(R_):
            for j in range(S_):a0=i*S_+j;a1=i*S_+(j+1)%S_;f.append((a0,a1,a1+S_,a0+S_))
        me=bpy.data.meshes.new('d');me.from_pydata(v,[],f);return obj(me,(x,0,0),mir)
    dish(1.2,2.0,.45,-.55,1);dish(-2.6,.65,0,-.2,1)
    for a_ in(.5,2.6,4.7):cyl((-.95,1.0*cos(a_),1.0*sin(a_)),.025,3.9,alu,(0,pi/2+.0,0))
    die=box((3.0,0,0),(.12,1.5,1.5),dk,.02)
    px=[]
    for i in range(12):
        for j in range(12):
            m=emis((.1,.6,1),0);box((2.92,-.66+i*.12,-.66+j*.12),(.03,.1,.1),mat('px',(.05,.07,.12),.8,.25),0);px.append((random.random(),box((2.9,-.66+i*.12,-.66+j*.12),(.012,.085,.085),m,0),m))
    for k in range(16):box((3.1,-.7+k*.093,-.86),(.04,.03,.18),mat('g',(.85,.6,.2),1,.3),0)
    rays=[(random.random(),random.random()*2*pi,random.uniform(.8,1.85),photon((1,.85,.35),.026,14)) for i in range(120)]
    def up(u,t):
        for q0,a_,rr,o in rays:
            q=(t*.33+q0)%1;yz=Vector((0,cos(a_),sin(a_)))
            P0=Vector((-6,0,0))+yz*rr;P1=Vector((1.2-.55*(rr/2)**2,0,0))+yz*rr;P2=Vector((-2.6,0,0))+yz*rr*.3;P3=Vector((2.9,0,0))+yz*rr*.34
            if q<.45:o.location=P0.lerp(P1,q/.45)
            elif q<.72:o.location=P1.lerp(P2,(q-.45)/.27)
            else:o.location=P2.lerp(P3,(q-.72)/.28)
        for q0,o,m in px:m.node_tree.nodes['Emission'].inputs[1].default_value=5*max(0,min(1,(u*1.3-q0)*4));o.hide_render=u*1.3<q0
        z=sm(max(0,(u-.55)/.45))
        look(C,Vector((-4.5,-11,4)).lerp(Vector((-.2,-2.6,1.1)),z),Vector((0,0,0)).lerp(Vector((2.9,0,0)),z))
else:
    stars(200)
    im=bpy.data.images.load(W+'tex0.jpg');Wd,Ht=im.size;buf=list(im.pixels);N_=56;M_=36
    cells=[];cache={};me=mesh_from(bpy.ops.mesh.primitive_cube_add,size=1)
    # خاورمیانه و ایران: طول ۳۰ تا ۷۰، عرض ۲۲ تا ۴۲
    for i in range(N_):
        for j in range(M_):
            lon=30+40*(i+.5)/N_;lat=18+27*(j+.5)/M_;X=int((lon+180)/360*Wd);Y=int((lat+90)/180*Ht);k=(Y*Wd+X)*4
            col=tuple(round((max(buf[k+n],0)**2.2)*1.25,3) for n in range(3))
            if col not in cache:cache[col]=emis(col,1)
            mm=me.copy();mm.materials.append(cache[col]);o=link(bpy.data.objects.new('c',mm));o.scale=(.135,.05,.135);cells.append(((M_-1-j)/M_*.8+random.random()*.15,o,Vector(((i-N_/2)*.145,0,(j-M_/2)*.145))))
    def up(u,t):
        for q0,o,p in cells:
            k=max(0,min(1,(u*1.45-q0)*3));o.hide_render=k<=0;o.location=p+Vector((0,-(1-sm(k))*4,0))
        z=sm(u);look(C,(-5+5*z,-13-z*1.5,3*(1-z)),(0,0,0))
n=DUR[SC]*FPS;t0=time.time()
for f in ([n*2//3] if TEST else range(n)):
    out=W+('test_%d.png'%SC if TEST else 'f%d_%03d.png'%(SC,f))
    if not TEST and os.path.exists(out):continue
    u=f/(n-1);up(u,f/FPS);r.filepath=out;bpy.ops.render.render(write_still=True)
    if not TEST and time.time()>float(os.environ.get('DL','inf')):break
print('DONE',SC,time.time()-t0)

"""Blender --background --python build.py -- <dog> [static]   makes work/<dog>-raw.glb"""
import sys,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,bmesh,numpy as np,openvdb
from sdf import *
import dogs
argv=sys.argv[sys.argv.index('--')+1:]; WHO=argv[0]; STATIC='static' in argv
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'work'); os.makedirs(OUT,exist_ok=True)
dog=dogs.DOGS[WHO](); T0=time.time()
def log(*a): print('[%s %5.1fs]'%(WHO,time.time()-T0),*a,flush=True)
TARGET=dict(body=13500,cloth=1500,tongue=440) if dog.short else dict(body=14000,cloth=1300,tongue=360)
TARGET['body']=getattr(dog,'body_tris',TARGET['body'])
TEX=4096

def march(f,lo,hi,h):
    """sample f on a grid, return points and triangles (outward)"""
    lo=np.array(lo);n=np.ceil((np.array(hi)-lo)/h).astype(int)
    ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]
    out=np.empty(n,np.float32)
    for i in range(0,n[0],24):
        g=np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1).astype(np.float32); out[i:i+24]=f(g)
    g=openvdb.FloatGrid(1.); g.copyFromArray(np.clip(out,-1,1))
    pts,tris,quads=g.convertToPolygons(isovalue=0.)
    pts=pts*h+lo
    q=quads.astype(int); tri=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]],tris.astype(int).reshape(-1,3)])
    a,b,c=pts[tri[:,0]],pts[tri[:,1]],pts[tri[:,2]]
    if (np.cross(b-a,c-a)*(a+b+c)).sum()<0: tri=tri[:,::-1]
    return pts.astype(np.float32),tri
def biggest(P,F):
    """drop loose crumbs"""
    par=np.arange(len(P))
    for _ in range(200):
        m=par[F].min(1); old=par.copy()
        for k in range(3): np.minimum.at(par,F[:,k],m)
        par=par[par]
        if (par==old).all(): break
    ids,cnt=np.unique(par,return_counts=True); k=par==ids[cnt.argmax()]
    F=F[k[F[:,0]]]; idx=np.cumsum(k)-1; return P[k],idx[F]
def decimate(P,F,target,weight=None):
    me=bpy.data.meshes.new('t');me.from_pydata(P.tolist(),[],F.tolist());ob=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,target/len(F));m.use_collapse_triangulate=True
    if weight is not None:
        vg=ob.vertex_groups.new(name='w')
        for lv in np.unique(np.round(weight,1)): vg.add(np.nonzero(np.round(weight,1)==lv)[0].tolist(),float(lv),'REPLACE')
        m.vertex_group='w';m.vertex_group_factor=1.
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    ev.calc_loop_triangles()
    P2=np.empty(len(ev.vertices)*3,np.float32);ev.vertices.foreach_get('co',P2)
    F2=np.empty(len(ev.loop_triangles)*3,np.int32);ev.loop_triangles.foreach_get('vertices',F2)
    P2,F2=P2.reshape(-1,3).copy(),F2.reshape(-1,3).copy()
    bpy.data.objects.remove(ob); return P2,F2
def ident(p,n):
    """which shape a skin point belongs to, judged on the smooth dog below the curls"""
    p=p.copy()
    if dog.curls is not None:
        p=(p-np.clip(dog.base(p),-.04,.04)[:,None]*n).astype(np.float32)
    return nearest(p)
def chunk(f,p,n=60000): return np.concatenate([f(p[i:i+n]) for i in range(0,len(p),n)])
def nearest(p):
    q=dog.fold(p);PR=dog.prims(q);v=np.stack([x[4] for x in PR]);isb=np.array([x[2]!='ear' for x in PR]);vb=np.where(isb[:,None],v,9.);nm=np.array([x[0] for x in PR])[vb.argmin(0)];_,bd,ed,_=dog.base(p,True);nm[ed<bd]='ear';nm[(q[:,1]>dog.ear_box[0])&(q[:,2]>dog.ear_box[1])&(p[:,0]>dog.J['neck'][0]-.18)]='ear';return dog.hair_id(q,nm) if hasattr(dog,'hair_id') else nm

J=np.array(list(dog.J.values()));lo=J.min(0)-.14;hi=J.max(0)+.16;lo[1],hi[1]=-getattr(dog,'half',.27),getattr(dog,'half',.27);lo[2]=-.03;hi[2]=max(hi[2],getattr(dog,'top',0))
if dog.short: lo[1],hi[1]=-.235,.235
h=dog.voxel
# ---- curls: soft balls spread evenly over the smooth dog
if hasattr(dog,'curl_size'):
    P,F=march(dog.base,lo,hi,h*1.4);P,F=biggest(P,F)
    n=dog.grad(P,dog.base);near=chunk(nearest,P);r=dog.curl_size(P,near)
    k=(P[:,1]>-1e-4)&(r>0);P,n,r=P[k],n[k],r[k]
    rng=np.random.default_rng(7);C=[];R=[];CN=[];Csp=np.zeros((0,3));Rsp=np.zeros(0)
    # start on the middle line so the mirrored halves meet on a curl, not on a groove
    mid0=np.nonzero(P[:,1]<h)[0];crown=mid0[(P[mid0,2]+.35*P[mid0,0]*(P[mid0,0]>.6)).argmax()]   # one curl right on the crown
    for i in np.concatenate([[crown],rng.permutation(mid0),rng.permutation(len(P))]):
        p=P[i].copy();mid=p[1]<h
        if mid:p[1]=0
        elif p[1]<r[i]*.48:continue
        if len(Csp) and (np.sqrt(((Csp-p)**2).sum(1))<.5*(Rsp+r[i])).any():continue
        Csp=np.vstack([Csp,p]);Rsp=np.append(Rsp,r[i])
        nn=n[i].copy()
        if mid:nn[1]=0
        nn[2]-=.0
        rad=r[i]*dog.curl_rad;C.append(p-nn*(rad-r[i]*dog.curl_out));R.append(rad);CN.append(nn)
    dog.curls=(np.array(C,np.float32),np.array(R,np.float32));dog.curl_n=np.array(CN,np.float32);log('curls (half)',len(R))
# ---- body skin
P,F=march(dog.full,lo,hi,h);P,F=biggest(P,F);log('skin',len(F))
w=np.full(len(P),1.,np.float32)
near=chunk(nearest,P)
def swell(P,k):
    hc=np.array(dog.J['head']);return hc+(P-hc)*(1+k*head_mask(P))[:,None]
def head_mask(V): return sstep(dog.J['neck'][0],dog.J['head'][0],V[:,0]+.4*(V[:,2]-dog.J['head'][2]))
Pw,F=decimate(swell(P,.85).astype(np.float32),F,TARGET['body']);P=Pw.copy();hc=np.array(dog.J['head'])
for _ in range(25): P=hc+(Pw-hc)/(1+.85*head_mask(P))[:,None]
P=P.astype(np.float32);log('decimated',len(F))
def relax(P,F,f,it=4):
    """even out the triangles and pull every point back on the true surface"""
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]])
    for i in range(it):
        S=np.zeros_like(P);c=np.zeros(len(P));np.add.at(S,e[:,0],P[e[:,1]]);np.add.at(c,e[:,0],1)
        n=dog.grad(P,f);d=S/c[:,None]-P;d-=n*(d*n).sum(1)[:,None];P=(P+.6*d).astype(np.float32)
        for _ in range(2):
            g=np.stack([f(P+np.eye(3,dtype=np.float32)[k]*.0015)-f(P-np.eye(3,dtype=np.float32)[k]*.0015) for k in range(3)],-1)/.003
            P=(P-np.clip(f(P)[:,None]*g/np.maximum((g*g).sum(1),.05)[:,None],-.004,.004)).astype(np.float32)
    return P
def normals(P,f): return dog.grad(P,f,dog.nrm_e)
def facefix(P,F,N):
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);bad=(fn*N[F].sum(1)).sum(1)<0
    if bad.mean()>.5: F=F[:,::-1]
    return F
P=relax(P,F,dog.full,dog.relax_it);Nb=normals(P,dog.full)
if dog.curls is not None:
    Ns=dog.grad(P,dog.base,.014);Nb=Nb*.2+Ns*.8;Nb/=length(Nb)[:,None]
FULL=(P.copy(),F.copy(),Nb.copy())
hid=(dog.hide_skin&dog.covered(P,.017*dog.fat))&(ident(P,Nb.astype(np.float32))!='ear')&(ident(P,Nb.astype(np.float32))!='jaw')
kf=~hid[F].all(1);F=F[kf];use=np.zeros(len(P),bool);use[F.ravel()]=True;mp_=np.cumsum(use)-1;P,Nb,F=P[use],Nb[use],mp_[F];log('hidden skin removed',(~kf).sum())
parts=[('skin',P,facefix(P,F,Nb),Nb,'bake')]
# ---- bandana, knot, tongue
cf=lambda p:np.minimum(dog.cloth(p),1.)
clo=np.array([dog.cl_low_back[0]-.12,.05-getattr(dog,'half',.27),dog.cl_tip[1]-.05]);chi=np.array([dog.cl_top_front[0]+.13,getattr(dog,'half',.27)-.05,dog.cl_top_back[1]+.08])
Pc,Fc=march(cf,clo,chi,.0042);Pc,Fc=biggest(Pc,Fc);Pc,Fc=decimate(Pc,Fc,TARGET['cloth']-420)
Pc=relax(Pc,Fc,cf,3);Nc=normals(Pc,cf);parts.append(('cloth',Pc,facefix(Pc,Fc,Nc),Nc,dog.C['cloth']))
kc=np.array(dog.knot_c);Pk,Fk=march(dog.knot,kc-.16,kc+.16,.0035);Pk,Fk=biggest(Pk,Fk);Pk,Fk=decimate(Pk,Fk,340)
Nk=normals(Pk,dog.knot);parts.append(('knot',Pk,facefix(Pk,Fk,Nk),Nk,dog.C['cloth']))
t1=np.array(dog.J['tongue1']);Pt,Ft=march(dog.tongue,t1+[-.05,-.06,getattr(dog,'tongue_low',-.14)],t1+[.18,.06,.05],.0028);Pt,Ft=biggest(Pt,Ft);Pt,Ft=decimate(Pt,Ft,TARGET['tongue'])
Pt=relax(Pt,Ft,dog.tongue,3);Nt=normals(Pt,dog.tongue);parts.append(('tongue',Pt,facefix(Pt,Ft,Nt),Nt,'tongue'))
# ---- eyes: a dot and a happy arc on each side, swapped by bones
def tube(path,rad,k=8):
    path=np.asarray(path);V=[];F=[];m=len(path)
    for i in range(m):
        t=path[min(i+1,m-1)]-path[max(i-1,0)];t/=np.linalg.norm(t)
        a=np.cross(t,[0.3,.2,1.]);a/=np.linalg.norm(a);b=np.cross(t,a)
        for j in range(k): V.append(path[i]+rad*(np.cos(2*np.pi*j/k)*a+np.sin(2*np.pi*j/k)*b))
    for i in range(m-1):
        for j in range(k):
            A0,B0,C0,D0=i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j;F+=[(A0,B0,C0),(A0,C0,D0)]
    for e,s in ((0,1),(m-1,-1)):
        t=path[1]-path[0] if e==0 else path[-1]-path[-2];t=t/np.linalg.norm(t)
        ring=len(V)
        for j in range(k): V.append(path[e]+(V[e*k+j]-path[e])*.72-s*t*rad*.68)
        for j in range(k):
            a_,b_,c_,d_=e*k+j,e*k+(j+1)%k,ring+(j+1)%k,ring+j;F+=[(a_,b_,c_),(a_,c_,d_)] if s<0 else [(a_,c_,b_),(a_,d_,c_)]
        V.append(path[e]-s*t*rad);c=len(V)-1
        for j in range(k): F.append((c,ring+(j+1)%k,ring+j) if s>0 else (c,ring+j,ring+(j+1)%k))
    V=np.array(V,np.float32);F=np.array(F)
    cen=np.repeat(path,k,0);N=V.copy();N[:m*k]-=cen;N[m*k:m*k+k+1]-=path[0];N[m*k+k+1:]-=path[-1];N/=np.linalg.norm(N,axis=1)[:,None]
    return V,F,N
def disc(c,n,u,r,ru,depth,seg=20,rings=4):
    """shallow dome"""
    s=np.cross(u,n);V=[c+n*depth];N=[n];F=[]
    for i in range(1,rings+1):
        a=i/rings*np.pi*.5
        for j in range(seg):
            b=2*np.pi*j/seg;d=s*np.cos(b)*r+u*np.sin(b)*ru
            V.append(c+d*np.sin(a)+n*depth*np.cos(a));N.append(n*np.cos(a)+d/r*np.sin(a))
    for j in range(seg):
        F.append((0,1+j,1+(j+1)%seg))
        for i in range(rings-1):
            a,b=1+i*seg+j,1+i*seg+(j+1)%seg;F+=[(a,a+seg,b+seg),(a,b+seg,b)]
    return np.array(V,np.float32),np.array(F),np.array(N,np.float32)
if hasattr(dog,'haunch_r'):          # Sunny only: the round thigh he shows when he sits
    r_=np.array(dog.haunch_r,np.float32);sg_,rn_=16,16;U=[(0,0,1.)]+[(np.sin(np.pi*i/rn_)*np.cos(2*np.pi*j/sg_),np.sin(np.pi*i/rn_)*np.sin(2*np.pi*j/sg_),np.cos(np.pi*i/rn_)) for i in range(1,rn_) for j in range(sg_)]+[(0,0,-1.)]
    U=np.array(U,np.float32);G=[];la=len(U)-1
    for j in range(sg_):
        k_=(j+1)%sg_;G+=[(0,1+j,1+k_),(la,la-sg_+k_,la-sg_+j)]
        for i in range(rn_-2): a_,b_=1+i*sg_+j,1+i*sg_+k_;G+=[(a_,a_+sg_,b_+sg_),(a_,b_+sg_,b_)]
    N_=U/r_;N_/=np.linalg.norm(N_,axis=1)[:,None]
    for sd,sg in (('L',1),('R',-1)): parts.append(('haunch.'+sd,U*r_+np.array(dog.J['haunch'],np.float32)*[1,sg,1],np.array(G),N_,dog.C['coat']))
eye={}
E=dog.eyes
for sd,sg in (('L',1),('R',-1)):
    S=np.array([1,sg,1.],np.float32)
    c=dog.surf(np.array(E['o'])*S,np.array(E['d'])*S,lambda p:dog.full(p));n=dog.grad(c[None],lambda p:dog.base(p),.02)[0]
    n[2]=n[2]*.6+E.get('up',0);n[0]+=.25;n/=np.linalg.norm(n)
    u=np.array([0,0,1.])-n*n[2];u/=np.linalg.norm(u);r=np.cross(u,n);eye[sd]=(c,n)
    V,F_,N=disc(c+n*E.get('lift',.0015),n,u,E['r'],E['r']*1.08,E['r']*.42)
    if STATIC and sd=='R': pass
    else: parts.append(('eye.'+sd,V,facefix(V,F_,N),N,dog.C['eye']))
    if E.get('glint') and not (STATIC and sd=='R'):
        gc=c+n*(E['r']*.40+max(0,E.get('lift',.0015)-.0015))+u*E['r']*.38+r*E['r']*(-.30*1);V,F_,N=disc(gc,n,u,E['r']*.27,E['r']*.27,E['r']*.10,12,2);parts.append(('eye.'+sd,V,facefix(V,F_,N),N,'#ffffff'))
    path=[]
    for a in np.linspace(np.pi*.96,np.pi*.04,11):
        q=c+r*np.cos(a)*E['arc']+u*(np.sin(a)*E['arc']*.80-E['arc']*.30)+n*.05
        path.append(dog.surf(q,-n,lambda p:dog.full(p))+n*E['tube']*.45)
    V,F_,N=tube(path,E['tube'])
    if not STATIC or sd=='R': parts.append(('arc.'+sd,V,facefix(V,F_,N),N,dog.C['eye']))
log({p[0]:len(p[2]) for p in parts},'total',sum(len(p[2]) for p in parts))

# ---- one object
V=np.concatenate([p[1] for p in parts]);off=np.cumsum([0]+[len(p[1]) for p in parts])
Fa=np.concatenate([p[2]+o for p,o in zip(parts,off)]);Na=np.concatenate([p[3] for p in parts])
vp=np.concatenate([np.full(len(p[1]),i) for i,p in enumerate(parts)]);fp=np.concatenate([np.full(len(p[2]),i) for i,p in enumerate(parts)])
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
earv=np.concatenate([ident(P,Nb.astype(np.float32))=='ear',np.zeros(len(V)-len(P),bool)])
def B(p,ear=None):  # dog space to Blender space, facing -Y, centred between the feet
    cx=dog.warp(np.array([dog.J['f_paw'],dog.J['h_paw']]))[:,0].mean();p=dog.warp(p,ear)
    return np.stack([p[...,1],-(p[...,0]-cx),p[...,2]],-1)*dog.scale
def Bv(n): return np.stack([n[...,1],-n[...,0],n[...,2]],-1)
if hasattr(dog,'size'):   # size = real height of the standing dog
    dog.scale*=dog.size/B(V[:len(P)],earv[:len(P)])[:,2].max();log('scale %.3f'%dog.scale)
me=bpy.data.meshes.new(WHO)
# unwrap a copy with a swollen head, so the face gets more of the texture
Vu=V.copy();hd=sstep(dog.J['neck'][0],dog.J['head'][0],V[:,0]+ .4*(V[:,2]-dog.J['head'][2]))[:,None]
hc=np.array(dog.J['head']);Vu=hc+(V-hc)*(1+hd*1.0)
me.from_pydata(Vu.tolist(),[],Fa.tolist())
ob=bpy.data.objects.new(WHO,me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
baked=np.isin(fp,[i for i,p in enumerate(parts) if p[4] in('bake','tongue')])
me.polygons.foreach_set('select',baked);me.uv_layers.new(name='UVMap')
bpy.ops.object.mode_set(mode='EDIT');bpy.context.tool_settings.mesh_select_mode=(False,False,True)
bpy.ops.uv.smart_project(angle_limit=np.radians(55),island_margin=.004,area_weight=.3)
bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2)
uv[...,1]=uv[...,1]*.95+.05
sw=sorted({p[4] for p in parts if p[4].startswith('#')}|(set(dog.C.values()) if getattr(dog,'all_chips',False) else set()))      # one chip for each plain colour that a part really uses, or every colour of the dog (20 fit, 12 before the cells begin)
for i,p in enumerate(parts):
    if p[4].startswith('#'): uv[fp==i]=((sw.index(p[4])+.5)*.05,.014)
cl_=np.isin(fp,[i for i,p in enumerate(parts) if p[0] in('cloth','knot') and not getattr(dog,'skin_bandana',False)])      # the bandana has a material of its own, its UV runs round the neck in tiles of .075
cv=V[Fa[cl_]];th=np.arctan2(cv[...,1],cv[...,0]-.76);uv[cl_]=np.stack([th*.155/.075,cv[...,2]/.075],-1)
me.uv_layers[0].data.foreach_set('uv',uv.ravel())
log('uv')
# ---- bake flat colours
pos=np.zeros((TEX,TEX,3),np.float32);nrm=np.zeros((TEX,TEX,3),np.float32);kind=np.full((TEX,TEX),-1,np.int16)
for t in np.nonzero(baked)[0]:
    u=uv[t]*TEX-.5;a=np.floor(u.min(0)-.5).astype(int);b=np.ceil(u.max(0)+.5).astype(int);a=np.maximum(a,0);b=np.minimum(b,TEX-1)
    X,Y=np.meshgrid(np.arange(a[0],b[0]+1),np.arange(a[1],b[1]+1));e1,e2=u[1]-u[0],u[2]-u[0];det=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(det)<1e-9: continue
    dx,dy=X-u[0,0],Y-u[0,1];l1=(dx*e2[1]-dy*e2[0])/det;l2=(dy*e1[0]-dx*e1[1])/det;l0=1-l1-l2;tol=-.02
    m=(l0>=tol)&(l1>=tol)&(l2>=tol)
    if not m.any(): continue
    L=np.stack([l0[m],l1[m],l2[m]],-1);yy,xx=Y[m],X[m];pos[yy,xx]=L@V[Fa[t]];nrm[yy,xx]=L@Na[Fa[t]];kind[yy,xx]=fp[t]
img=np.zeros((TEX,TEX,3),np.float32)
mk=kind==0;pp=pos[mk];nn=nrm[mk];img[mk]=np.concatenate([dog.colour(pp[i:i+60000],nn[i:i+60000],ident(pp[i:i+60000],nn[i:i+60000])) for i in range(0,len(pp),60000)])
ti=[p[0] for p in parts].index('tongue');mk=kind==ti;img[mk]=dog.tongue_colour(pos[mk])
have=kind>=0
for _ in range(10):  # bleed over the seams
    acc=np.zeros_like(img);cnt=np.zeros(have.shape,np.float32)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
        s=np.roll(have,(dy,dx),(0,1));acc+=np.roll(img,(dy,dx),(0,1))*s[...,None];cnt+=s
    new=~have&(cnt>0);img[new]=acc[new]/cnt[new][:,None];have|=new
img[~have]=dogs.rgb(dog.C[getattr(dog,'tex_empty','coat')])
for i,c in enumerate(sw): img[:int(.030*TEX),int(i*.05*TEX):int((i+1)*.05*TEX)]=dogs.rgb(c)
# triangles that ended up under another one in the unwrap get a plain colour chip instead
bi=np.nonzero(baked)[0];bad=np.zeros(len(bi),bool)
for wt in((1/3,1/3,1/3),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8)):
    wt=np.array(wt)[None,:,None];ix=np.clip(((uv[bi]*wt).sum(1)*TEX).astype(int),0,TEX-1);tc=(V[Fa[bi]]*wt).sum(1)
    bad|=(length(pos[ix[:,1],ix[:,0]]-tc)>.012)|(kind[ix[:,1],ix[:,0]]<0)
bt=bi[bad];tc=V[Fa[bt]].mean(1).astype(np.float32);tn=Na[Fa[bt]].mean(1).astype(np.float32)
CE=24;cells=[(x,y) for y in range(0,int(.049*TEX)-CE,CE) for x in range(int(.62*TEX),TEX-CE,CE)]
if len(bt)>len(cells): log('WARNING: more overlapping triangles than cells',len(bt),len(cells));bt=bt[:len(cells)]
for t,(x,y) in zip(bt,cells):
    X,Y=np.meshgrid(np.arange(CE),np.arange(CE));l1=(X+.5-3)/(CE-8);l2=(Y+.5-3)/(CE-8);L=np.stack([1-l1-l2,l1,l2],-1).reshape(-1,3).clip(0,1);L/=L.sum(1)[:,None]
    pp=(L@V[Fa[t]]).astype(np.float32);nn=(L@Na[Fa[t]]).astype(np.float32);cc=dog.tongue_colour(pp) if fp[t]==ti else dog.colour(pp,nn,ident(pp,nn))
    img[y:y+CE,x:x+CE]=cc.reshape(CE,CE,3);uv[t]=np.array([[x+3,y+3],[x+CE-5,y+3],[x+3,y+CE-5]])/TEX
me.uv_layers[0].data.foreach_set('uv',uv.astype(np.float32).ravel())
log('own cells for',len(bt),'overlapping triangles')
log('coverage %.2f'%(kind>=0).mean())
img=(img[::2,::2]+img[1::2,::2]+img[::2,1::2]+img[1::2,1::2])/4;TEX//=2
im=bpy.data.images.new('tex',TEX,TEX);im.colorspace_settings.name='sRGB'
im.pixels.foreach_set(np.dstack([img/255,np.ones((TEX,TEX),np.float32)]).astype(np.float32).ravel());im.filepath_raw=f'{OUT}/{WHO}-tex.png';im.file_format='PNG';im.save()
# ---- real positions, normals, materials
me.vertices.foreach_set('co',B(V,earv).astype(np.float32).ravel())
me.polygons.foreach_set('use_smooth',np.ones(len(Fa),bool))
me.normals_split_custom_set_from_vertices(Bv(Na).tolist())
mats=[]
for mn in('skin','eyes'):
    m=bpy.data.materials.new(mn);m.use_nodes=True;nt=m.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=1
    tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;nt.links.new(tx.outputs[0],bs.inputs['Base Color']);me.materials.append(m)
if not getattr(dog,'skin_bandana',False):
    m=bpy.data.materials.new('cloth');m.use_nodes=True;nt=m.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=1;hx=dogs.rgb(dog.C['cloth'])/255;lin_=np.where(hx<=.04045,hx/12.92,((hx+.055)/1.055)**2.4);bs.inputs['Base Color'].default_value=(*[float(v) for v in lin_],1);me.materials.append(m)
ey=np.array([parts[i][0][:3] in('eye','arc') for i in fp]);me.polygons.foreach_set('material_index',(ey+2*cl_).astype(np.int32));me.update()
np.savez(f'{OUT}/{WHO}-geo.npz',V=V,vp=vp,names=np.array([p[0] for p in parts]))
if not STATIC:
    import rig
    import build_ident;build_ident.ident=ident;rig.build(dog,ob,V,vp,[p[0] for p in parts],eye,B,log,parts[0][2],Na,FULL)
bpy.ops.export_scene.gltf(filepath=f'{OUT}/{WHO}-raw.glb',export_format='GLB',export_yup=True,export_animations=not STATIC,export_animation_mode='ACTIONS',
  export_force_sampling=True,export_optimize_animation_size=True,export_skins=True,export_normals=True,export_tangents=False,export_materials='EXPORT',export_image_format='AUTO',export_def_bones=False)
log('raw glb',os.path.getsize(f'{OUT}/{WHO}-raw.glb')//1024,'KB')
if 'blend' in argv: bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{WHO}.blend')

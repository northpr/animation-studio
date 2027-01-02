"""One skeleton for every dog (same bone names), weights taken from the shapes, and the clips."""
import bpy,numpy as np
from mathutils import Matrix,Quaternion,Vector
from sdf import *
import clips
SIDES=(('.L',1),('.R',-1))
# bone: (parent, joint, end joint)
def layout(toes):
    B=[('root',None,None,None),('hips','root','hips','spine'),('spine','hips','spine','chest'),('chest','spine','chest','neck'),('neck','chest','neck','head'),('head','neck','head',None),
       ('jaw','head','jaw','tongue1'),('tongue1','jaw','tongue1','tongue2'),('tongue2','tongue1','tongue2',None),
       ('tail1','hips','tail1','tail2'),('tail2','tail1','tail2','tail3'),('tail3','tail2','tail3','tail4'),('tail4','tail3','tail4','tail_end'),
       ('scarf','chest','scarf','scarf_end'),('knot','neck','knot','knot_end')]
    for s,_ in SIDES:
        B+=[('f_upper'+s,'chest','f_upper','f_lower'),('f_lower'+s,'f_upper'+s,'f_lower','f_paw'),('f_paw'+s,'f_lower'+s,'f_paw','f_end'),
            ('h_upper'+s,'hips','h_upper','h_lower'),('h_lower'+s,'h_upper'+s,'h_lower','h_paw'),('h_paw'+s,'h_lower'+s,'h_paw','h_end'),
            *([('h_toe'+s,'h_paw'+s,'h_toe','h_end'),('h_tuft'+s,'h_upper'+s,'h_tuft',None),('haunch'+s,'hips','haunch',None)] if toes else []),('ear1'+s,'head','ear1','ear2'),('ear2'+s,'ear1'+s,'ear2','ear_end'),('eye'+s,'head',None,None),('arc'+s,'head',None,None)]
    return B
def along(p,joints,soft=.45):
    """share of each bone of a chain for points p: soft hand-over at every joint"""
    J=np.array(joints,np.float64);seg=J[1:]-J[:-1];L=np.linalg.norm(seg,axis=1);cum=np.append(0,np.cumsum(L));best=np.full(len(p),1e9);t=np.zeros(len(p))
    for i in range(len(seg)):
        u=((p-J[i])@seg[i])/L[i]**2
        lo=-9 if i==0 else 0;hi=9 if i==len(seg)-1 else 1
        uc=np.clip(u,lo,hi);d=np.linalg.norm(p-J[i]-uc[:,None]*seg[i],axis=1);m=d<best;best[m]=d[m];t[m]=(cum[i]+uc*L[i])[m]
    c=[np.ones(len(p))]
    for i in range(1,len(J)-1):
        b=soft*min(L[i-1],L[i]);c.append(sstep(cum[i]-b,cum[i]+b,t))
    c.append(np.zeros(len(p)));return np.stack([c[i]-c[i+1] for i in range(len(c)-1)],-1)
def weights(dog,V,vp,names,F,N,full):
    import build_ident
    TOES=getattr(dog,'toes',False);bones=[b[0] for b in layout(TOES)];ix={b:i for i,b in enumerate(bones)};W=np.zeros((len(V),len(bones)));J={k:np.array(v,float) for k,v in dog.J.items()}
    trunkJ=[J['hips'],J['spine'],J['chest'],J['neck'],J['head'],J['head']+(J['head']-J['neck'])]
    TB=['hips','spine','chest','neck','head']
    def trunk(p):
        q=p.copy();q[:,1]=0;a,b=np.array(dog.cl_top_back),np.array(dog.cl_top_front);n=np.array([-(b-a)[1],(b-a)[0]]);n/=np.hypot(*n)
        up=(q[:,0]-a[0])*n[0]+(q[:,2]-a[1])*n[1];nk=sstep(-.050*dog.fat,.045*dog.fat,up)[:,None]
        lo=along(q,trunkJ[:3]+[trunkJ[2]+np.array([.2,0,0])],.5);hi=along(q,trunkJ[3:],.5)     # the bandana's neck edge is where chest ends and neck begins
        return np.concatenate([lo*(1-nk),hi*nk],1)
    sk=vp==0
    def skin(p,F,N):
     p=p.astype(np.float32);q=dog.fold(p);PR={x[0]:x[4] for x in dog.prims(q)};BN={x[0]:x[1] for x in dog.prims(q)};nm=build_ident.ident(p,N.astype(np.float32))
     grp=lambda pre:np.min([v for k,v in PR.items() if BN[k].startswith(pre)],0)
     dt=np.min([PR[k] for k in PR if BN[k] in('hips','spine','chest','neck','head','jaw') and k not in('shoulder',)],0)
     w=np.zeros((len(p),len(bones)));tr=trunk(p)
     tau=.016*dog.fat
     def share(d,bias=0): return 1/(1+np.exp((d-dt-bias)/tau))
     fl=share(np.minimum(grp('f_'),PR['shoulder']+.012*dog.fat))*sstep(J['f_upper'][2]+.09*dog.fat,J['f_upper'][2]-.02,p[:,2])*(p[:,0]>.5)*sstep(.0,.03,q[:,1])
     hl=share(grp('h_'),.004)*sstep(J['h_upper'][2]+.09*dog.fat,J['h_upper'][2]-.03,p[:,2])*sstep(.0,.03,q[:,1])*(p[:,0]<.6)
     tl=share(grp('tail'))*((p[:,0]<J['hips'][0])|(dog.ear_up&(p[:,2]>J['tail2'][2]-.03)&(p[:,0]<J['tail_end'][0]+.12)))      # a curled plume reaches forward over the back
     ear=(nm=='ear')*(sstep(dog.ear_side-.015,dog.ear_side+.040,q[:,1]) if dog.ear_side else sstep(dog.ear_root-.025,dog.ear_root+.035,p[:,2]) if dog.ear_up else sstep(dog.ear_root+.02,dog.ear_root-.06,p[:,2]))
     fl*=1-ear;hl*=1-ear
     rest=np.clip(1-fl-hl-tl-ear,0,1);s=fl+hl+tl+ear+rest;fl,hl,tl,ear,rest=[x/s for x in(fl,hl,tl,ear,rest)]
     for i,b in enumerate(TB): w[:,ix[b]]+=tr[:,i]*rest
     onear=(nm=='ear');w[onear,:]*=0;w[onear,ix['head']]=1-ear[onear]
     for pre,g in(('f_',fl),('h_',hl)):
         parts=('upper','lower','paw')+(('toe',) if TOES and pre=='h_' else ());a=along(q.astype(float),[J[pre+x] for x in parts+('end',)],.45)
         for lk in getattr(dog,'LOCKS',()):       # a tuft moves as one with the bone it grows from
             if lk[1].startswith(pre): a[nm==lk[0]]=[pre+b==lk[1].replace('tuft','upper') for b in parts]
         for sd,sg in SIDES:
             m=(p[:,1]*sg>0)
             for i,b in enumerate(parts): w[m,ix[pre+b+sd]]+=(a[:,i]*g)[m]
     a=along(p.astype(float),[J['tail1'],J['tail2'],J['tail3'],J['tail4'],J['tail_end']],.5)
     for i in range(4): w[:,ix['tail%d'%(i+1)]]+=a[:,i]*tl
     a=along(q.astype(float),[J['ear1'],J['ear2'],J['ear_end']],.6)
     for sd,sg in SIDES:
         m=(p[:,1]*sg>0)
         for i in range(2): w[m,ix['ear%d'%(i+1)+sd]]+=(a[:,i]*ear)[m]
     if TOES:                                         # the tufts behind the thigh hang on a small bone of their own, folded away when he sits
         tf=np.isin(nm,[l[0] for l in dog.LOCKS if l[1]=='h_tuft'])
         for sd,_ in SIDES: m=tf&(p[:,1]*_>0);w[m]=0;w[m,ix['h_tuft'+sd]]=1
     # jaw: everything under the middle of the open mouth
     mp=dog.mouth_poly;cx=mp[:,0].min();xs=np.linspace(cx,mp[:,0].max(),20);mid=[]
     for x in xs:
         z=[a0[1]+(b0[1]-a0[1])*(x-a0[0])/(b0[0]-a0[0]) for a0,b0 in zip(mp,np.roll(mp,-1,0)) if (a0[0]-x)*(b0[0]-x)<0];mid.append((min(z)+max(z))/2 if z else mp[mp[:,0].argmin(),1])
     zm=np.interp(p[:,0],xs,mid)+dog.smile*p[:,1]**2
     jw=sstep(cx-.035*dog.fat,cx+.02*dog.fat,p[:,0])*sstep(.004,-.004,p[:,2]-zm)*sstep(J['jaw'][2]-.17*dog.fat,J['jaw'][2]-.12*dog.fat,p[:,2])*(1-ear)*(nm!='ear')
     keep=w.sum(1);w*=(1-jw)[:,None];w[:,ix['jaw']]+=jw
     # iron out along the skin
     e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);cn=np.bincount(e[:,0],minlength=len(p))[:,None]
     lipside=p[:,0]>cx+.015
     for _ in range(5 if dog.short else 11):
         S=np.zeros_like(w);np.add.at(S,e[:,0],w[e[:,1]]);n=S/np.maximum(cn,1);n[lipside,ix['jaw']]=w[lipside,ix['jaw']];w=w*.4+n*.6
     return w,nm
    W[sk]=skin(V[sk],F,N[sk])[0];sv=full[0];w,nm=skin(*full)
    for i,n in enumerate(names):
        m=vp==i;p=V[m].astype(float)
        if n=='cloth':
            cand=np.nonzero((dog.fold(sv)[:,1]<.2)&(nm!='ear')&(w[:,ix['jaw']]<.02))[0];D=np.linalg.norm(p[:,None]-sv[cand][None],axis=2);kn=np.argsort(D,1)[:,:8];tw=w[cand][kn].mean(1);z=sstep(dog.cl_top_front[1]+.02,dog.cl_tip[1],p[:,2])*sstep(dog.cl_top_front[0]-.20*dog.fat,dog.cl_top_front[0]-.02,p[:,0])*.6
            W[m]=tw/tw.sum(1)[:,None]*(1-z)[:,None]
            W[np.ix_(m,[ix['scarf']])]+=z[:,None]
            k=sstep(dog.knot_r*4.5,dog.knot_r*1.3,np.linalg.norm(p-np.array(dog.knot_c),axis=1))[:,None];W[m]*=1-k;W[np.ix_(m,[ix['knot']])]+=k   # the collar follows the knot
        elif n=='knot':
            t=trunk(np.array([dog.knot_c],float));z=np.ones(len(p))
            for k,b in enumerate(TB): W[np.ix_(m,[ix[b]])]=(t[0,k]*(1-z))[:,None]
            W[np.ix_(m,[ix['knot']])]=z[:,None]
        elif n=='tongue':
            a=along(p,[J['jaw'],J['tongue1'],J['tongue2'],J['tongue2']+[.02,0,-.08]],.5)
            for k,b in enumerate(('jaw','tongue1','tongue2')): W[np.ix_(m,[ix[b]])]=a[:,k:k+1]
        elif n!='skin': W[np.ix_(m,[ix[n]])]=1
    # four bones at most
    o=np.argsort(-W,1);
    for r_ in range(4,W.shape[1]): W[np.arange(len(W)),o[:,r_]]=0
    W[W<.01]=0;W/=W.sum(1)[:,None];return bones,W
def build(dog,ob,V,vp,names,eye,B,log,F,N,full):
    bones,W=weights(dog,V,vp,names,F,N,full)
    lay=layout(getattr(dog,'toes',False));pos={}
    def P(name,jn):
        s=-1 if name.endswith('.R') else 1;p=np.array(dog.J[jn],float)*[1,s,1];return B(p[None],np.array([jn.startswith('ear')]))[0]
    ends={}
    for b,par,j,e in lay:
        if b=='root': pos[b]=np.zeros(3)
        elif b[:3] in('eye','arc'): pos[b]=B(eye[b[-1]][0][None],None)[0]
        else: pos[b]=P(b,j)
        ends[b]=P(b,e) if e else None
    arm=bpy.data.armatures.new(dog.name+'_rig');ao=bpy.data.objects.new(dog.name+'_rig',arm);bpy.context.collection.objects.link(ao)
    bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
    for b,par,j,e in lay:
        eb=arm.edit_bones.new(b);eb.head=Vector(pos[b]);eb.tail=Vector(pos[b])+Vector((0,0,.04))   # all bones stand upright: rest axes equal world axes
        if par: eb.parent=arm.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    for i,b in enumerate(bones):
        vg=ob.vertex_groups.new(name=b);w=W[:,i]
        for v in np.nonzero(w)[0]: vg.add([int(v)],float(w[v]),'REPLACE')
    ob.parent=ao;m=ob.modifiers.new('rig','ARMATURE');m.object=ao
    log('rig',len(bones),'bones')
    Cinfo=dict(pos=pos,par={b:p for b,p,_,_ in lay},ends=ends,eye=eye)
    ao.animation_data_create();sc=bpy.context.scene;sc.render.fps=24
    for pb in ao.pose.bones: pb.rotation_mode='QUATERNION'
    rest={pb.name:pb.bone.matrix_local.to_3x3() for pb in ao.pose.bones}
    for name,(dur,fn) in clips.make(dog,Cinfo).items():
        act=bpy.data.actions.new(name);act.use_fake_user=True;ao.animation_data.action=act;n=round(dur*24);last={}
        for f in range(n+1):
            pose=fn((f%n)/24 if clips.LOOP.get(name,True) else f/24)
            for pb in ao.pose.bones:
                R,T,S=pose.get(pb.name,(np.eye(3),np.zeros(3),np.ones(3)));A0=rest[pb.name]
                q=(A0.inverted()@Matrix(R.tolist())@A0).to_quaternion()
                if pb.name in last and last[pb.name].dot(q)<0:q.negate()
                last[pb.name]=q;pb.rotation_quaternion=q;pb.location=A0.inverted()@Vector(T);pb.scale=[abs(x) for x in A0.inverted()@Vector(S)]
                pb.keyframe_insert('rotation_quaternion',frame=f)
                if pb.name in('root','hips','spine','chest','neck','scarf') or pb.name[:2]=='f_' or pb.name[:6] in('h_tuft','h_toe.','haunch'): pb.keyframe_insert('location',frame=f)
                if pb.name[:3] in('eye','arc') or pb.name in('chest','spine') or (pb.name=='tongue1' and getattr(dog,'closed',0)) or pb.name[:6] in('h_tuft','haunch'): pb.keyframe_insert('scale',frame=f)
        log('clip',name,dur)

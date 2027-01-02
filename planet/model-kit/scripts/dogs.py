"""The dogs: shapes, colours, joints. One class per dog; Dog holds what they share."""
import numpy as np
from sdf import *

def rgb(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)

def soft(z,x,y):
    """like np.interp, but rounded at the points"""
    c=curve(list(zip(x,y)),6);return np.interp(z,c[:,0],c[:,1])

def blob(X,Y,kind,a):
    """inside test for a hand placed patch: 'p' = round outline through points, 'o' = oval (x,y,rx,ry)"""
    if kind=='p': return poly2(X,Y,curve(a,5,True))<0
    return ((X-a[0])/a[2])**2+((Y-a[1])/a[3])**2<1

class Dog:
    ear_up=False                    # True: ears stand up (the root is their lower end)
    ear_side=0                      # >0: ears stand out sideways and begin this far from the middle
    short=False; outline='#020202'; scale=1.; ground=0.
    curl_k=.006; ear_k=.035; body_k=.045
    curl_out=.42; curl_rad=.64; relax_it=4
    curls=None                      # filled by build.py: (N,3) centres, (N,) radii
    voxel=.0055
    def fold(s,p): q=p.copy(); q[...,1]=np.abs(q[...,1]); return q
    # ---- shape
    def prims(s,q): raise NotImplementedError
    def base(s,p,parts=False):
        """smooth dog, no curls, mouth closed (not cut)"""
        q=s.fold(p); P=s.prims(q); d=None; ear=None
        for name,bone,grp,k,v in P:
            if grp=='ear': ear=v if ear is None else smin(ear,v,k)
            else: d=v if d is None else smin(d,v,k)
        if ear is not None:
            k=.002+s.ear_k*(sstep(s.ear_side+.030,s.ear_side-.015,q[...,1]) if s.ear_side else sstep(s.ear_root+.035,s.ear_root-.01,q[...,2]) if s.ear_up else sstep(s.ear_root-.035,s.ear_root+.01,q[...,2]))
            full=smin(d,ear,k)
        else: full=d
        if parts: return full,d,ear,P
        return full
    def mouth(s,q):
        """negative inside the open mouth"""
        z=q[...,2]-s.smile*q[...,1]**2
        return poly2(q[...,0],z,s.mouth_poly)
    def full(s,p,curls=True):
        d=s.base(p)
        if curls and s.curls is not None:
            q=s.fold(p); C,R=s.curls
            sh=d.shape; qf=q.reshape(-1,3); df=d.reshape(-1)
            for i in range(0,len(qf),20000):
                b=qf[i:i+20000]; dd=np.sqrt(((b[:,None]-C[None])**2).sum(-1))-R[None]
                m=dd.min(1); df[i:i+20000]=smin(df[i:i+20000],m,s.curl_k)
            d=df.reshape(sh)
        q=s.fold(p)
        d=smax(d,-s.mouth(q),.007)
        fr=s.fringe(q)
        return d if fr is None else smin(d,fr,.008)
    def fringe(s,q): return None   # tufts that hang over the lip, added after the mouth is cut
    # ---- cloth
    def neckbody(s,q):
        d=None
        for name,bone,grp,k,v in s.prims(q):
            if name in s.cloth_on: d=v if d is None else smin(d,v,.06)
        return d
    def cloth(s,p):
        q=s.fold(p); d=s.neckbody(q); x,y,z=q[...,0],q[...,1],q[...,2]
        a,b=A(*s.cl_top_back),A(*s.cl_top_front); n=np.array([-(b-a)[1],(b-a)[0]]);n/=np.hypot(*n)
        up=(x-a[0])*n[0]+(z-a[1])*n[1]                      # >0 above the neck edge
        a2,b2=A(*s.cl_low_back),A(*s.cl_tip); m=np.array([-(b2-a2)[1],(b2-a2)[0]]);m/=np.hypot(*m)
        lo=(x-a2[0])*m[0]+(z-a2[1])*m[1]-s.cl_v*y*sstep(s.cl_low_back[0],s.cl_tip[0],x) # <0 below the V
        fl=sstep(.14,0,np.hypot(x-b2[0],z-b2[1]))*s.cl_lift
        # folds: soft pleats that run from the knot to the front
        fold=s.cl_fold*np.sin(up*s.cl_foldn+1.)*sstep(0,.05,y)*sstep(0,-.03,up)
        sh=np.abs(d-s.cl_off-fl-fold)-s.cl_t
        roll=.006*np.exp(-(up/.012)**2)                      # rolled neck edge
        return smax(smax(sh-roll,up,.010),-lo,.006)
    hide_skin=False            # True drops skin under the bandana (saves triangles, can show a gap in deep bends)
    def covered(s,p,m):
        """skin that the bandana hides for good"""
        q=s.fold(p);x,y,z=q[...,0],q[...,1],q[...,2]
        a,b=A(*s.cl_top_back),A(*s.cl_top_front);n=np.array([-(b-a)[1],(b-a)[0]]);n/=np.hypot(*n);up=(x-a[0])*n[0]+(z-a[1])*n[1]
        a2,b2=A(*s.cl_low_back),A(*s.cl_tip);k=np.array([-(b2-a2)[1],(b2-a2)[0]]);k/=np.hypot(*k)
        lo=(x-a2[0])*k[0]+(z-a2[1])*k[1]-s.cl_v*y*sstep(s.cl_low_back[0],s.cl_tip[0],x)
        return (up<-m)&(lo>2.2*m)&(np.abs(s.neckbody(q))<.03)
    def knot(s,p):
        c=A(*s.knot_c); r=s.knot_r
        d=ell(p,s.knot_c,(r*.9,r*1.05,r))
        for (dx,dy,dz),L,w in s.knot_tails:
            v=A(dx,dy,dz);v/=np.sqrt(v@v); side=np.cross(v,A(0,0,1) if abs(v[2])<.8 else A(1,0,0)); side=side/np.sqrt(side@side); nn=np.cross(v,side)
            q=p-c; t=q@v; u=q@side; w2=q@nn
            tt=np.clip(t/L,0,1); half=w*np.maximum(np.sin(np.pi*tt**.75),0)**.8+.002
            bend=w2-.18*L*tt*tt
            leaf=np.sqrt(np.maximum(np.abs(u)-half,0)**2+np.maximum(np.abs(bend)-.003,0)**2+np.maximum(np.maximum(-t,t-L),0)**2)-.0045
            d=smin(d,leaf*.8,.008)
        return d
    def pads(s,q,n,put,body,x0,x1,yc,sz):
        """dark pads under the paws, seen when a paw is lifted"""
        x,y,z=q[...,0],q[...,1],q[...,2];m=body&(n[...,2]<-.35)&(z<.03*sz)
        for X in(x0,x1):
            put(m&blob(x,y,'o',(X,yc,.017*sz,.021*sz)),'pad')
            for dx,dy in((.030,-.024),(.040,-.0085),(.040,.0085),(.030,.024)): put(m&blob(x,y,'o',(X+dx*sz,yc+dy*sz,.0095*sz,.0068*sz)),'pad')
    head_scale=1.; body_len=1.; body_span=(.5,.7)
    def warp(s,p,ear=None):
        """toy proportions, applied after modelling: bigger head, shorter back. Works on points and joints."""
        p=np.array(p,np.float64); n=np.array(s.J['neck'],float); h=np.array(s.J['head'],float); a=(h-n);L=np.sqrt(a@a);a/=L
        m=sstep(.15*L,1.05*L,(p-n)@a)
        if ear is not None: m=np.where(ear,1.,m)
        o=n+a*L*.55
        p=p+(p-o)*(m*(s.head_scale-1))[...,None]
        x0,x1=s.body_span; x=p[...,0].copy(); cut=(x1-x0)*(1-s.body_len)
        p[...,0]=np.where(x<x0,x,np.where(x<x1,x0+(x-x0)*s.body_len,x-cut))
        return p
    def surf(s,o,d,f=None):
        """march from o along d to the skin"""
        f=f or (lambda p:s.full(p,curls=False))
        o=A(*o).copy();d=A(*d);d/=np.sqrt(d@d)
        for _ in range(80):
            h=float(f(o[None])[0])
            if abs(h)<2e-4: break
            o=o+d*h*.8
        return o
    def grad(s,p,f=None,e=.002):
        f=f or s.full; g=np.zeros_like(p)
        for i in range(3):
            dv=np.zeros(3,np.float32);dv[i]=e; g[:,i]=f(p+dv)-f(p-dv)
        return g/np.maximum(length(g)[:,None],1e-9)

class Dachshund(Dog):
    short=True; fat=1.
    head_scale=1.14; body_len=.86; body_span=(.47,.84); ear_root=.512; smile=2.2; ear_k=.037
    cloth_on={'neck','neck2','chest','chest2','shoulder','skull'}
    cl_top_back=(.915,.405); cl_top_front=(1.125,.315); cl_low_back=(.895,.375); cl_tip=(1.115,.135); cl_v=.75
    cl_off=.014; cl_t=.005; cl_lift=.012; cl_fold=.0022; cl_foldn=95.
    knot_c=(.893,0,.402); knot_r=.018; knot_tails=[((-.62,.30,.75),.082,.020),((-.95,-.30,.10),.082,.020)]
    mouth_poly=None
    # joints in the side plane (x,z) and half width y
    J=dict(hips=(.40,0,.27),spine=(.56,0,.265),chest=(.80,0,.25),neck=(.965,0,.30),head=(1.02,0,.425),jaw=(1.075,0,.418),
      tongue1=(1.13,0,.402),tongue2=(1.20,0,.395),ear1=(.99,.088,.495),ear2=(.955,.135,.41),ear_end=(.945,.14,.30),
      tail1=(.305,0,.30),tail2=(.235,0,.298),tail3=(.165,0,.313),tail4=(.10,0,.348),tail_end=(.045,0,.40),
      f_upper=(.925,.07,.20),f_lower=(.905,.078,.125),f_paw=(.915,.078,.05),f_end=(.965,.078,.03),
      h_upper=(.385,.06,.235),h_lower=(.41,.078,.15),h_paw=(.325,.078,.09),h_end=(.35,.078,.03),
      scarf=(1.10,0,.30),scarf_end=(1.115,0,.135),knot=(.893,0,.402),knot_end=(.82,0,.45))
    def __init__(s):
        s.mouth_poly=curve([(1.094,.424),(1.12,.425),(1.165,.418),(1.21,.417),(1.262,.422),(1.34,.42),(1.32,.375),(1.20,.375),(1.15,.378),(1.115,.390)],6,True)
    def prims(s,q):
        E=lambda *a,**k:ell(q,*a,**k); K=lambda *a:cone(q,*a); yc=q[...,1]
        # ear: a flat flap whose middle plane swings outward
        z=q[...,2]; yy=soft(z,[.27,.33,.40,.46,.51,.56],[.150,.153,.150,.136,.106,.078]).astype(np.float32)
        th=.46; yy=yy+.012-.62*(q[...,0]-.965)          # the flap turns its face a little to the front
        qe=np.stack([q[...,0],(yc-yy)/th,z],-1)
        ear=smin(smin(cone(qe,(.998,0,.504),(.965,0,.43),.044,.066),cone(qe,(.965,0,.43),(.948,0,.370),.066,.076),.02),
                 cone(qe,(.948,0,.370),(.944,0,.362),.076,.076),.02)*.52
        k=s.body_k
        return [
         ('rump','hips','body',k,E((.385,0,.262),(.100,.092,.097))),
         ('loin','spine','body',k,cone(q*A(1,1.08,1),(.47,0,.267),(.66,0,.240),.090,.100)),
         ('barrel','spine','body',k,cone(q*A(1,1.12,1),(.60,0,.250),(.80,0,.232),.093,.114)),
         ('chest','chest','body',k,cone(q*A(1,1.18,1),(.80,0,.232),(.97,0,.236),.114,.120)),
         ('chest2','chest','body',k,E((1.015,0,.245),(.105,.098,.112))),
         ('neck','neck','body',.05,K((.965,0,.30),(1.01,0,.40),.108,.088)),
         ('neck2','head','body',.05,K((1.01,0,.40),(1.03,0,.45),.088,.084)),
         ('skull','head','body',.03,E((1.052,0,.482),(.104,.097,.102))),
         ('dome','head','body',.03,E((1.050,0,.516),(.086,.074,.078))),
         ('brow','head','body',.03,E((1.112,.040,.516),(.042,.044,.040))),
         ('muzzle','head','body',.04,cone(q*A(1,.90,1),(1.11,0,.450),(1.208,0,.456),.064,.047)),
         ('cheek','head','body',.035,E((1.098,.046,.436),(.052,.046,.040))),
         ('jaw','jaw','body',.02,cone(q*A(1,.82,1),(1.075,0,.402),(1.176,0,.380),.046,.031)),
         ('nose','head','body',.006,E((1.240,0,.481),(.028,.032,.026),rot=-12)),
         ('shoulder','chest','body',.04,E((.93,.052,.205),(.066,.056,.082))),
         ('fup','f_upper','body',.03,K((.925,.068,.185),(.905,.078,.12),.052,.042)),
         ('flo','f_lower','body',.02,K((.905,.078,.12),(.915,.079,.045),.040,.032)),
         ('fpaw','f_paw','body',.02,E((.932,.079,.031),(.046,.037,.031))),
         ('ftoe','f_paw','body',.008,np.minimum(np.minimum(E((.966,.0565,.024),(.017,.0125,.0225)),E((.973,.079,.026),(.019,.0135,.0245))),E((.966,.1015,.024),(.017,.0125,.0225)))),
         ('thigh','h_upper','body',.035,E((.392,.062,.198),(.074,.054,.088),rot=-18)),
         ('hup','h_upper','body',.03,K((.40,.072,.16),(.338,.078,.10),.048,.033)),
         ('hlo','h_lower','body',.02,K((.338,.078,.10),(.330,.079,.045),.033,.030)),
         ('hpaw','h_paw','body',.02,E((.350,.079,.030),(.046,.036,.030))),
         ('htoe','h_paw','body',.008,np.minimum(np.minimum(E((.383,.057,.023),(.017,.012,.0215)),E((.390,.079,.025),(.019,.013,.0235))),E((.383,.101,.023),(.017,.012,.0215)))),
         ('t1','tail1','body',.03,K((.315,0,.300),(.235,0,.298),.036,.028)),
         ('t2','tail2','body',.01,K((.235,0,.298),(.165,0,.313),.028,.023)),
         ('t3','tail3','body',.01,K((.165,0,.313),(.10,0,.348),.023,.016)),
         ('t4','tail4','body',.01,K((.10,0,.348),(.048,0,.398),.016,.010)),
         # soft tufts, as in the drawing: chest, elbow, tail
         ('tuft1','chest','body',.008,cone(q,(1.085,0,.275),(1.128,0,.236),.030,.006)),
         ('tuft2','chest','body',.008,cone(q,(1.075,0,.225),(1.118,0,.186),.030,.006)),
         ('elb1','f_upper','body',.008,cone(q,(.892,.088,.165),(.846,.096,.122),.028,.010)),
         ('elb2','f_lower','body',.008,cone(q,(.892,.088,.13),(.856,.096,.080),.025,.009)),
         ('tt1','tail2','body',.006,cone(q,(.215,0,.285),(.190,0,.255),.022,.009)),
         ('tt2','tail3','body',.006,cone(q,(.150,0,.303),(.122,0,.279),.020,.009)),
         ('ear','ear','ear',.01,ear)]
    def colour(s,p,n,near):
        """flat colour for points on the skin. near = name index lookup of the closest shape"""
        q=s.fold(p);x,y,z=q[...,0],q[...,1],q[...,2];C={k:rgb(v) for k,v in s.C.items()}
        c=np.tile(C['coat'],(len(p),1))
        def put(m,k): c[m]=C[k]
        body=near!='ear'
        s.patches(p,put,body)
        # tan face: muzzle sides and cheeks, a dark blaze runs down to the nose
        side=poly2(x,z,curve(s.tan_face,6,True))<0
        blaze=y<np.interp(x,[1.10,1.15,1.20,1.235],[.060,.038,.024,.020])
        up=n[...,2]>.12
        put(body&side&~(blaze&up&(z>.445)),'tan')
        put(body&(ell(q,(1.125,.039,.556),(.036,.0125,.0105))<0),'tan')
        # chest patch, paws
        put(body&(np.hypot((y-.060)/.026,(z-.190)/.030)<1)&(x>1.0),'tan')
        put(body&(z<s.sock+np.where(x>.7,-.10*(.93-x),-.10*(.35-x))+.003*np.sin(y*110))&(x>.2)&(near!='tuft2'),'tan')
        put(near=='ear','ear');s.ear_patches(p,put,near=='ear')
        s.pads(q,n,put,body,.930,.348,.079,1.)
        # lines
        toe=lambda x0:(np.minimum(np.abs(y-.0675),np.abs(y-.0905))<.0032)&(x>x0)&(z<.046)
        put(toe(.950)&(x>.7),'line');put(toe(.368)&(x<.7)&(x>.3),'line')
        put(body&(line2(x,z,curve([(.452,.245),(.458,.215),(.445,.185),(.418,.155)]))<.0042)&(y>.05),'line')
        put(body&(line2(x,z,curve([(.965,.17),(.953,.145),(.952,.115)]))<.0042)&(y>.06),'line')
        m=s.mouth(q); put(body&(m<.0055)&(x>1.05)&(z>.34),'mouth');t=np.clip((x-1.075)/.101,0,1);put(body&(x>1.10)&(z-(.402-.022*t)>.62*(.046-.015*t))&(z<.425-0*x)&(near=='jaw'),'mouth')
        put(body&(line2(x,z-s.smile*y*y,curve([(1.094,.424),(1.086,.430),(1.083,.440)]))<.0045)&(y>.03)&(z>.40),'line')
        put(body&(y<.0026)&(x>1.2)&(z<.465)&(z>.41),'line');put(near=='nose','nose')
        return c
    def patches(s,p,put,body): pass
    def ear_patches(s,p,put,ear): pass
    def tongue(s,p):
        q=p.copy(); x=p[...,0]
        w=np.interp(x,[1.10,1.18,1.24],[.80,.72,.72]); q=np.stack([x,p[...,1]*w,p[...,2]],-1)
        cl=curve([(1.10,0,.392),(1.155,0,.402),(1.194,0,.394),(1.215,0,.372),(1.219,0,.347)],3)
        d=None
        # flat strap swept along the curve
        for i,(a,b) in enumerate(zip(cl[:-1],cl[1:])):
            a=A(*a);b=A(*b);t=(b-a)/np.sqrt((b-a)@(b-a));nn=np.array([-t[2],0,t[0]],np.float32)
            v=q-a;u=np.clip(v@t,0,np.sqrt((b-a)@(b-a)));w2=v@nn
            hw=.0145*np.sqrt(np.clip(1-((i+u/np.sqrt((b-a)@(b-a)))/len(cl[1:])-.62)/.42,0,1)) if i>5 else .0145
            dd=np.sqrt(((v@t)-u)**2+np.maximum(np.abs(q[...,1])-hw,0)**2+(w2*1.9)**2)-.0115
            d=dd if d is None else np.minimum(d,dd)
        return d*.75
    def tongue_colour(s,p):
        c=np.tile(rgb(s.C['tongue']),(len(p),1)); m=(np.abs(p[:,1])<.0026)&(p[:,0]>1.17)&(p[:,2]>.368); c[m]=rgb(s.C['line']); return c
    ear_box=(.118,.27); nrm_e=.008
    eyes=dict(o=(1.25,.069,.521),d=(-1,-.16,-.02),r=.0135,arc=.0205,tube=.0050)

class Niji(Dachshund):
    """Browns only. His patches are hand placed: right side from the side drawing, left side and forehead from the front drawing."""
    name='niji'
    gait=dict(hind=.024); bows=True      # walk, dash, shake and bow: see clips.py
    all_chips=True; skin_bandana=True     # the bandana is painted on the skin, its colour stays
    C=dict(coat='#563320',ear='#371F0F',tan='#B57940',light='#7B4B2D',dark='#371F0F',eye='#010101',cloth='#D95D21',tongue='#D95D21',line='#010101',pad='#371F0F',mouth='#010101',nose='#0a0808')
    tan_face=[(1.262,.485),(1.225,.503),(1.18,.499),(1.155,.489),(1.13,.468),(1.097,.455),(1.073,.447),(1.057,.425),(1.050,.398),(1.040,.380),(1.027,.369),(1.057,.348),(1.08,.315),(1.12,.305),(1.17,.33),(1.24,.40)]; sock=.071
    # ears: right one in 1/3000 units of the side drawing, left one in pixels of the front drawing
    R_EAR=[('p',[(395,418),(428,470),(408,545),(370,625),(330,606),(285,632),(200,560),(300,400)]),('o',(480,547,26,28)),('o',(575,635,40,56)),
           ('p',[(410,645),(480,675),(518,735),(510,810),(470,838),(430,800),(370,755),(360,690)]),('p',[(585,765),(615,775),(655,740),(700,765),(760,870),(680,1020),(520,1020),(500,930),(550,860)])]
    L_EAR=[('p',[(515,92),(565,112),(640,120),(640,180),(578,196),(548,190),(540,158),(515,130)]),('o',(532,226,23,23)),('p',[(575,255),(600,212),(650,205),(660,285),(610,292)]),('o',(569,297,11,11)),
           ('p',[(440,285),(500,254),(530,285),(532,322),(582,333),(596,365),(570,450),(480,450),(440,370)])]
    # forehead, in pixels of the front drawing
    TOP=[('dark',('p',[(330,8),(382,8),(372,45),(395,70),(345,90),(320,85),(312,50)])),('dark',('p',[(305,92),(328,80),(347,100),(334,137),(312,140),(302,115)])),('light',('o',(338,117,10,22))),
         ('light',('p',[(210,30),(225,-40),(290,-30),(298,35),(272,60),(225,60)])),('light',('p',[(368,30),(375,-25),(435,-30),(446,30),(425,50),(398,54)])),
         ]
    CHEEK=[('light',-1,('o',(826,488,40,44))),('dark',1,('p',[(1035,205),(960,190),(885,225),(845,300),(872,375),(885,440),(950,445),(990,400),(955,345),(958,290),(1010,262)])),('light',1,('o',(810,520,32,44)))]
    # back and shoulders, 1/2500 units of the side drawing; the left side has its own shapes
    BACK=[(-1,('p',[(312,20),(330,80),(410,100),(450,140),(500,153),(548,130),(550,95),(540,60),(560,30),(560,-90),(330,-90)])),(-1,('p',[(580,180),(612,132),(670,125),(690,200),(620,205)])),
          (1,('p',[(395,-90),(385,20),(400,70),(450,85),(480,125),(540,140),(585,175),(630,150),(640,60),(640,-90)])),(1,('p',[(215,35),(250,10),(300,25),(312,60),(270,82),(225,72)]))]
    def patches(s,p,put,body):
        x,y,z=p[:,0],p[:,1],p[:,2]
        phi=np.degrees(np.arctan2(z-.48,x-1.05)); X=322+1670*y; Y=145-(phi-34)/.37
        for c,b in s.TOP: put(body&(z>.50)&(x>1.0)&blob(X,Y,*b),c)
        X,Y=(x-.78)*3000,(.615-z)*3000
        for c,g,b in s.CHEEK: put(body&(y*g>.03)&blob(X,Y,*b),c)
        X,Y=(x-.64)*2500,(.345-z)*2500
        mid=.012*np.sin(x*70)                      # where the two halves meet, never a straight line
        for g,b in s.BACK: put(body&(x<.97)&(x>.6)&((y-mid)*g>0)&blob(X,Y,*b),'dark')
    def ear_patches(s,p,put,ear):
        x,y,z=p[:,0],p[:,1],p[:,2]
        X,Y=(x-.78)*3000,(.615-z)*3000
        for b in s.R_EAR: put(ear&(y<0)&blob(X,Y,*b),'light')
        X,Y=470+(1.02-x)/.155*165,45+(.53-z)/.245*380
        for b in s.L_EAR: put(ear&(y>0)&blob(X,Y,*b),'light')

class Kumo(Dog):
    name='kumo'; fat=1.35; scale=1.15
    gait=dict(hind=-.012); bows=True
    all_chips=True; skin_bandana=True
    C=dict(coat='#EED89F',ear='#DFBC78',eye='#010201',pad='#6b4a33',cloth='#7A5EB5',tongue='#E35C25',line='#1a1208',mouth='#050203',nose='#0e0c0c')
    head_scale=1.14; ear_root=.80; smile=1.5; ear_k=.05; body_k=.06; voxel=.0065
    cloth_on={'neck','neck2','chest','chest2'}
    strokes=[[(.585,.545),(.568,.532),(.560,.515)],[(.580,.505),(.565,.495),(.570,.480),(.560,.468),(.563,.452)],[(.592,.455),(.585,.440),(.584,.422)],
             [(.405,.365),(.412,.340),(.408,.315)]]
    earstrokes=[[(.700,.735),(.684,.715),(.692,.700),(.680,.688),(.692,.675),(.686,.660)]]
    cl_top_back=(.625,.640); cl_top_front=(.90,.515); cl_low_back=(.615,.605); cl_tip=(.905,.335); cl_v=.62
    cl_off=.026; cl_t=.006; cl_lift=.012; cl_fold=.003; cl_foldn=65.
    knot_c=(.590,0,.640); knot_r=.026; knot_tails=[((-.70,.35,.62),.115,.027),((-.90,-.35,-.25),.110,.027)]
    J=dict(hips=(.38,0,.44),spine=(.50,0,.43),chest=(.66,0,.43),neck=(.73,0,.54),head=(.775,0,.665),jaw=(.83,0,.635),
      tongue1=(.875,0,.622),tongue2=(.955,0,.605),ear1=(.735,.115,.80),ear2=(.70,.180,.69),ear_end=(.69,.185,.56),
      tail1=(.265,0,.51),tail2=(.185,0,.555),tail3=(.130,0,.63),tail4=(.125,0,.71),tail_end=(.165,0,.79),
      f_upper=(.72,.085,.38),f_lower=(.705,.092,.21),f_paw=(.715,.092,.065),f_end=(.79,.092,.035),
      h_upper=(.345,.085,.38),h_lower=(.385,.098,.24),h_paw=(.285,.098,.15),h_end=(.335,.098,.035),
      scarf=(.875,0,.53),scarf_end=(.905,0,.335),knot=(.590,0,.640),knot_end=(.50,0,.69))
    def __init__(s):
        s.mouth_poly=curve([(.832,.640),(.865,.632),(.905,.622),(.95,.618),(1.0,.618),(1.08,.615),(1.06,.56),(.955,.578),(.905,.588),(.865,.604)],6,True)
    def prims(s,q):
        E=lambda *a,**k:ell(q,*a,**k); K=lambda *a:cone(q,*a); yc=q[...,1]; z=q[...,2]
        yy=soft(z,[.54,.60,.67,.74,.79,.84],[.190,.196,.196,.174,.140,.107]).astype(np.float32)
        th=.36; yy=yy+.010-.32*(q[...,0]-.705)
        qe=np.stack([q[...,0],(yc-yy)/th,z],-1)
        ear=smin(cone(qe,(.735,0,.772),(.705,0,.690),.052,.062),cone(qe,(.705,0,.690),(.695,0,.625),.062,.066),.02)*.5
        k=s.body_k
        return [
         ('rump','hips','body',k,E((.365,0,.425),(.135,.122,.130))),
         ('loin','spine','body',k,K((.42,0,.432),(.60,0,.425),.122,.132)),
         ('chest','chest','body',k,E((.665,0,.420),(.150,.124,.145))),
         ('chest2','chest','body',k,E((.735,0,.445),(.125,.118,.140))),
         ('neck','neck','body',.07,K((.725,0,.53),(.765,0,.63),.118,.108)),
         ('neck2','head','body',.06,K((.765,0,.63),(.78,0,.68),.108,.108)),
         ('skull','head','body',.04,E((.780,0,.750),(.118,.128,.114))),
         ('pouf','head','body',.05,E((.780,0,.828),(.102,.112,.096))),
         ('cheeks','head','body',.04,E((.835,.055,.655),(.062,.056,.056))),
         ('muzzle','head','body',.016,E((.903,0,.682),(.088,.108,.068))),
         ('jaw','jaw','body',.03,E((.866,0,.574),(.080,.084,.054))),
         ('nose','head','body',.006,E((.972,0,.712),(.028,.040,.031),rot=-10)),
         ('shoulder','chest','body',.05,E((.71,.062,.38),(.085,.068,.11))),
         ('fup','f_upper','body',.04,K((.715,.082,.36),(.705,.092,.21),.070,.060)),
         ('flo','f_lower','body',.03,K((.705,.092,.21),(.712,.092,.065),.060,.054)),
         ('fpaw','f_paw','body',.025,E((.738,.092,.043),(.066,.056,.043))),
         ('ftoe','f_paw','body',.010,np.minimum(np.minimum(E((.786,.057,.034),(.025,.019,.032)),E((.796,.092,.036),(.028,.020,.035))),E((.786,.127,.034),(.025,.019,.032)))),
         ('thigh','h_upper','body',.045,E((.352,.080,.330),(.098,.070,.120),rot=-15)),
         ('hup','h_upper','body',.04,K((.365,.092,.27),(.295,.098,.165),.074,.060)),
         ('hlo','h_lower','body',.03,K((.295,.098,.165),(.285,.098,.065),.060,.054)),
         ('hpaw','h_paw','body',.025,E((.310,.098,.042),(.066,.054,.042))),
         ('htoe','h_paw','body',.010,np.minimum(np.minimum(E((.358,.064,.033),(.025,.019,.031)),E((.368,.098,.035),(.028,.020,.034))),E((.358,.132,.033),(.025,.019,.031)))),
         ('t1','tail1','body',.04,K((.275,0,.505),(.185,0,.550),.046,.056)),
         ('t2','tail2','body',.03,K((.185,0,.550),(.130,0,.630),.056,.066)),
         ('t3','tail3','body',.03,K((.130,0,.630),(.118,0,.715),.066,.064)),
         ('t4','tail4','body',.03,K((.118,0,.715),(.136,0,.790),.064,.044)),
         ('ear','ear','ear',.01,ear)]
    def fringe(s,q):
        d=None
        def add(a,b,r0,r1):
            nonlocal d
            v=cone(q,a,b,r0,r1);d=v if d is None else np.minimum(d,v)
        for f in(13,37,61):          # moustache, parted under the nose
            c,n=np.cos(np.radians(f)),np.sin(np.radians(f));x,y=.900+.068*c,.082*n;z=np.interp(x,[.865,.905,.95],[.632,.622,.618])+s.smile*y*y
            add((x,y,z+.018),(x+.006*c,y+.008*n,z+.007),.017,.0145)
        for f in(0,30,56):           # beard
            c,n=np.cos(np.radians(f)),np.sin(np.radians(f));x,y=.866+.058*c,.056*n
            add((x,y,.562),(x+.014*c,y+.014*n,.539),.024,.017)
        return d
    def curl_size(s,p,near):
        """spacing between curls at p, 0 = no curl here"""
        x,y,z=p[:,0],np.abs(p[:,1]),p[:,2]; r=np.full(len(p),.081,np.float32)
        r[z>.60]=.060
        r[(z>.80)&(x>.6)]=.066
        r[near=='ear']=.061
        r[np.isin(near,['muzzle','cheeks'])]=.042
        r[near=='jaw']=.050
        r[np.isin(near,['fup','flo','hup','hlo'])]=.071
        r[np.isin(near,['t1','t2','t3','t4'])&(x<.27)]=.064;r[(near=='t4')&(z>.775)]=0
        # clean spots: nose, eyes, mouth, paws, under the cloth
        r[near=='nose']=0; r[(z<.075)]=0
        q=np.stack([x,y,z],-1)
        r[ell(q,(.985,0,.712),(.050,.058,.044))<0]=0
        r[ell(q,(.900,.074,.780),(.085,.066,.056))<0]=0
        r[(s.mouth(q)<.003)&(x>.80)]=0
        r[s.cloth(q)<.034]=0
        r[(near=='ear')&(y<.155)&(z<.78)]=0      # inside of the ear flap
        return r
    def colour(s,p,n,near):
        q=s.fold(p);x,y,z=q[...,0],q[...,1],q[...,2];C={k:rgb(v) for k,v in s.C.items()}
        c=np.tile(C['coat'],(len(p),1))
        def put(m,k): c[m]=C[k]
        body=near!='ear'
        put((near=='ear')&((y>.140)|(z>.75)),'ear')
        toe=lambda x0:(np.minimum(np.abs(y-x0[1]),np.abs(y-x0[2]))<.0042)&(x>x0[0])&(z<.066)
        put(toe((.765,.0745,.1095))&(x>.6),'line');put(toe((.337,.081,.115))&(x<.6),'line');s.pads(q,n,put,body,.738,.312,.095,1.5)
        put(near=='nose','nose')
        m=s.mouth(q); put(body&(m<.003)&(x>.79)&(z>.50)&(s.fringe(q)>.005),'mouth')
        # brow curls and the few curl strokes of the drawing
        b=np.minimum(np.minimum(np.abs(np.hypot(y-.045,z-.834)-.0125),np.abs(np.hypot(y-.068,z-.845)-.0135)),np.abs(np.hypot(y-.090,z-.834)-.0125))
        top=(z>np.where(np.abs(y-.068)<.0125,.845,.834))
        put(body&(x>.84)&top&(b<.0032)&(y>.030)&(y<.104),'line')
        st=np.minimum.reduce([line2(x,z,curve(k)) for k in s.strokes]);put(body&(y>.07)&(st<.0036),'line')
        st=np.minimum.reduce([line2(x,z,curve(k)) for k in s.earstrokes]);put((near=='ear')&(y>.19)&(st<.0034),'line')
        put(body&(y<.0032)&(x>.92)&(z<.70)&(z>.622),'line')
        return c
    def tongue(s,p):
        x=p[...,0]; q=p
        cl=curve([(.86,0,.603),(.915,0,.612),(.955,0,.606),(.982,0,.583),(.987,0,.553)],3); d=None
        for i,(a,b) in enumerate(zip(cl[:-1],cl[1:])):
            a=A(*a);b=A(*b);L=np.sqrt((b-a)@(b-a));t=(b-a)/L;nn=np.array([-t[2],0,t[0]],np.float32)
            v=q-a;u=np.clip(v@t,0,L);w2=v@nn
            hw=.023*np.sqrt(np.clip(1-((i+u/L)/len(cl[1:])-.62)/.42,0,1)) if i>5 else .023
            dd=np.sqrt(((v@t)-u)**2+np.maximum(np.abs(q[...,1])-hw,0)**2+(w2*1.9)**2)-.0165
            d=dd if d is None else np.minimum(d,dd)
        return d*.75
    def tongue_colour(s,p):
        c=np.tile(rgb(s.C['tongue']),(len(p),1)); m=(np.abs(p[:,1])<.0036)&(p[:,0]>.93)&(p[:,2]>.578); c[m]=rgb(s.C['line']); return c
    ear_box=(.152,.53); nrm_e=.008
    eyes=dict(o=(1.05,.130,.784),d=(-1,-.38,0),r=.0195,arc=.029,tube=.0060,glint=1)

class Sunny(Dog):
    """Golden retriever. No standing side master: proportions from the logo, the play bow, sit and wave.
    The fur is a set of pointed locks (LOCKS, EARLOCKS); the back stays smooth."""
    name='sunny'; all_chips=True; fat=1.2; scale=1.06
    C=dict(coat='#F9B429',eye='#010201',pad='#8a4a1c',cloth='#E4632B',tongue='#F05C23',line='#0b0702',mouth='#050203',nose='#0b0a0a')
    head_scale=1.07; ear_root=.775; smile=1.8; ear_k=.045; body_k=.055; voxel=.005; relax_it=4
    # how he moves, read by clips.py: nose angle, stride, seat
    # toes: his hind feet have one more bone, so the foot can lie flat when he sits
    toes=True; ear_calm=.35; ear_in=14; look=-13; jaw_open=3; seat=dict(hp=62,sp=-4,ch=-46,nk=-8,fx=-.046,py=.030,turn=8,hock=.066,foot=58,heel=.020,haunch=(.010,.138,.165,11),fl=2,sb=-.02,up=(-.004,.030),tail0=74,tail=8); stride=dict(D=15/24,A=.160,LF=.105,HB=.075,arch=11,pitch=5,tail=-12,nose=6)
    gait=dict(WD=1.,WA=.115,WH=.052,wdip=.019,wtail=-4,DD=13/24,DA=.198,DL=.118,DB=.088,dip=.016,darch=14,dpitch=7,dtail=-18,sh=15,shdip=.036)      # walk, dash, shake: see clips.py
    cloth_on={'neck','neck2','chest','chest2'}
    cl_top_back=(.632,.612); cl_top_front=(.885,.520); cl_low_back=(.622,.590); cl_tip=(.900,.322); cl_v=.30
    cl_off=.031; cl_t=.0055; cl_lift=.012; cl_fold=.0026; cl_foldn=75.
    knot_c=(.594,0,.612); knot_r=.024; knot_tails=[((-.72,.32,.60),.128,.029),((-.92,-.32,-.12),.122,.029)]
    J=dict(hips=(.33,0,.45),spine=(.47,0,.44),chest=(.65,0,.43),neck=(.725,0,.535),head=(.785,0,.675),jaw=(.835,0,.668),
      tongue1=(.905,0,.648),tongue2=(.975,0,.640),ear1=(.725,.105,.790),ear2=(.680,.150,.700),ear_end=(.665,.155,.585),
      tail1=(.225,0,.510),tail2=(.150,0,.545),tail3=(.092,0,.625),tail4=(.080,0,.725),tail_end=(.125,0,.840),
      f_upper=(.715,.080,.37),f_lower=(.695,.086,.215),f_paw=(.708,.088,.062),f_end=(.78,.088,.032),
      h_upper=(.305,.075,.40),h_lower=(.355,.086,.255),h_paw=(.224,.088,.150),h_tuft=(.275,.080,.335),h_toe=(.258,.088,.045),h_end=(.330,.088,.032),
      scarf=(.880,0,.53),scarf_end=(.890,0,.345),knot=(.600,0,.612),knot_end=(.51,0,.66))
    # the round thigh of the sit: a plain egg on its own bone, tiny and inside the body in every other clip
    J['haunch']=(.325,.035,.43); haunch_r=(.108,.056,.116); body_tris=13200
    # tufts: name, bone, root, tip, bend of the middle, root radius
    LOCKS=[
     ('belly0','spine',(.500,.030,.350),(.428,.044,.290),(.016,0,-.016),.044),('belly1','spine',(.585,.036,.326),(.512,.052,.262),(.016,0,-.016),.046),('belly2','chest',(.670,.036,.304),(.602,.050,.238),(.016,0,-.016),.044),
     ('ch1','chest',(.812,0,.318),(.852,0,.262),(.018,0,.000),.046),('ch2','chest',(.790,.030,.300),(.812,.040,.236),(.020,0,.000),.046),
     ('ch4','chest',(.795,.070,.350),(.828,.090,.296),(.012,.010,.004),.042),
     ('el1','f_upper',(.684,.092,.300),(.604,.106,.228),(-.004,.004,-.020),.040),('el2','f_lower',(.684,.094,.215),(.632,.104,.146),(-.002,.004,-.018),.032),
     ('br1','h_tuft',(.250,.066,.410),(.168,.078,.338),(-.010,.004,-.014),.048),('br2','h_tuft',(.256,.076,.320),(.170,.092,.248),(-.008,.004,-.016),.042),
     ('tl1','tail1',(.190,0,.520),(.142,0,.436),(-.018,0,-.006),.046),('tl2','tail2',(.140,0,.560),(.060,0,.496),(-.012,0,-.020),.052),
     ('tl3','tail3',(.106,0,.632),(.018,0,.594),(-.004,0,-.024),.052),('tl4','tail3',(.092,0,.710),(.010,0,.712),(-.002,0,-.022),.046),
     ('hd1','head',(.715,.052,.800),(.692,.062,.806),(-.004,0,-.008),.020)]
    # ear waves: root and tip in the side plane, root radius
    EARLOCKS=[((.672,.705),(.608,.672),.036),((.670,.648),(.602,.602),.036),((.680,.610),(.652,.556),.036),((.700,.612),(.700,.556),.032)]
    strokes=[[(.672,.505),(.655,.485),(.648,.458)],[(.690,.440),(.680,.425),(.679,.402)],[(.400,.452),(.425,.412),(.434,.365),(.424,.312)],[(.676,.350),(.662,.325),(.660,.298)],
             [(.800,.445),(.788,.420),(.803,.412),(.797,.385),(.812,.372)],[(.820,.626),(.840,.611),(.866,.602)]]
    earline=[(.748,.792),(.754,.772),(.756,.748)]
    def __init__(s):
        s.mouth_poly=curve([(.826,.704),(.858,.686),(.905,.681),(.955,.686),(1.01,.700),(1.09,.71),(1.08,.60),(.965,.628),(.925,.632),(.885,.643),(.848,.668)],6,True)
    def mouth(s,q,core=True):
        m=Dog.mouth(s,q)       # a dark wall down the middle, behind the tongue, so nobody looks through the open mouth from the side
        return smax(m,np.where(q[...,0]<.955,.013,.013-2*(q[...,0]-.955))-np.abs(q[...,1]),.004) if core else m
    @staticmethod
    def lock(q,a,b,bend,r,e=.019):
        """a tuft: thick at the root, bent in the middle, e = radius of the rounded tip"""
        a,b,bend=A(*a),A(*b),A(*bend);m=(a+b)/2+bend;c=(a+b)/2;R=float(np.sqrt((b-a)@(b-a)))/2+r+.02
        out=length(q-c)-R;k=out<.03;d=np.maximum(out,.03).astype(np.float32)
        if k.any():
            p=q[k];o=None
            P=[a,(a*.25+m*.5+b*.25)*.5+(a+m)*.25,m*.5+(a+b)*.25,(a*.25+m*.5+b*.25)*.5+(m+b)*.25,b]
            for i in range(4):
                v=cone(p,P[i],P[i+1],(r-e)*(1-(i/4)**1.5)+e,(r-e)*(1-((i+1)/4)**1.5)+e);o=v if o is None else np.minimum(o,v)
            d[k]=o
        return d
    def prims(s,q):
        E=lambda *a,**k:ell(q,*a,**k); K=lambda *a:cone(q,*a); yc=q[...,1]; z=q[...,2]
        # ear: a hanging flap, the locks along its rear and lower edge are part of it
        yy=soft(z,[.54,.60,.66,.72,.78,.83],[.176,.170,.157,.140,.116,.086]).astype(np.float32)
        th=.42; yy=yy+.004-.26*(q[...,0]-.690)
        qe=np.stack([q[...,0],(yc-yy)/th,z],-1)
        ear=smin(cone(qe,(.722,0,.790),(.704,0,.715),.026,.044),cone(qe,(.704,0,.715),(.692,0,.630),.044,.050),.02)
        for (ax,az),(bx,bz),r in s.EARLOCKS: ear=smin(ear,s.lock(qe,(ax,0,az),(bx,0,bz),(-.006,0,-.014),r,.016),.010)
        ear=ear*.5; k=s.body_k
        return [
         ('rump','hips','body',k,E((.325,0,.440),(.126,.108,.115))),
         ('loin','spine','body',k,K((.38,0,.444),(.58,0,.434),.108,.122)),
         ('chest','chest','body',k,E((.650,0,.424),(.148,.122,.148))),
         ('chest2','chest','body',k,E((.735,0,.432),(.122,.114,.142))),
         ('neck','neck','body',.07,K((.715,0,.52),(.775,0,.65),.106,.088)),
         ('neck2','head','body',.05,K((.775,0,.65),(.790,0,.70),.088,.088)),
         ('skull','head','body',.03,E((.796,0,.752),(.104,.102,.094))),
         ('dome','head','body',.03,E((.796,0,.790),(.082,.078,.068))),
         ('cheeks','head','body',.035,E((.842,.046,.708),(.058,.048,.048))),
         ('muzzle','head','body',.035,cone(q*A(1,.92,1),(.862,0,.742),(.968,0,.754),.060,.047)),
         ('jaw','jaw','body',.02,cone(q*A(1,.84,1),(.835,0,.640),(.932,0,.620),.044,.030)),
         ('nose','head','body',.006,E((.988,0,.779),(.034,.035,.028),rot=8)),
         ('shoulder','chest','body',.05,E((.705,.058,.39),(.082,.060,.105))),
         ('fup','f_upper','body',.04,K((.712,.076,.35),(.695,.086,.215),.058,.044)),
         ('flo','f_lower','body',.03,K((.695,.086,.215),(.706,.088,.062),.044,.038)),
         ('fpaw','f_paw','body',.025,E((.728,.088,.038),(.058,.048,.038))),
         ('ftoe','f_paw','body',.009,np.minimum(np.minimum(E((.771,.058,.030),(.022,.0165,.028)),E((.780,.088,.032),(.025,.0175,.031))),E((.771,.118,.030),(.022,.0165,.028)))),
         ('thigh','h_upper','body',.045,E((.320,.074,.340),(.112,.064,.132),rot=-15)),
         ('hup','h_upper','body',.04,K((.335,.080,.28),(.240,.088,.165),.074,.047)),
         ('hlo','h_lower','body',.03,K((.240,.088,.165),(.252,.088,.062),.045,.037)),
         ('hpaw','h_paw','body',.025,E((.276,.088,.037),(.058,.047,.037))),
         ('htoe','h_paw','body',.009,np.minimum(np.minimum(E((.318,.059,.029),(.022,.0165,.027)),E((.327,.088,.031),(.025,.0175,.030))),E((.318,.117,.029),(.022,.0165,.027)))),
         ('t1','tail1','body',.04,K((.240,0,.500),(.150,0,.548),.040,.058)),
         ('t2','tail2','body',.02,K((.150,0,.548),(.100,0,.628),.058,.066)),
         ('t3','tail3','body',.02,K((.100,0,.628),(.084,0,.725),.066,.050)),
         ('t4','tail4','body',.02,s.lock(q,(.084,0,.715),(.136,0,.862),(-.018,0,.004),.044,.009)),
         *[(n,b,'body',.014,s.lock(q,a,t,m,r,.014 if n=='hd1' else .015 if n[:2]=='tl' else .019)) for n,b,a,t,m,r in s.LOCKS],
         ('ear','ear','ear',.01,ear)]
    def colour(s,p,n,near):
        q=s.fold(p);x,y,z=q[...,0],q[...,1],q[...,2];C={k:rgb(v) for k,v in s.C.items()}
        c=np.tile(C['coat'],(len(p),1))
        def put(m,k): c[m]=C[k]
        body=near!='ear'
        toe=lambda x0:(np.minimum(np.abs(y-.073),np.abs(y-.103))<.0040)&(x>x0)&(z<.057)
        put(toe(.753)&(x>.6),'line');put(toe(.300)&(x<.6),'line');s.pads(q,n,put,body,.728,.276,.088,1.3)
        m=s.mouth(q,False);put(body&(m<.004)&(x>.80)&(z>.56),'mouth')
        t=np.clip((x-.835)/.097,0,1);put((near=='jaw')&(x>.865)&(z-(.640-.020*t)>.62*(.044-.014*t))&(z<.70),'mouth')   # floor of the mouth
        put(body&(line2(x,z-s.smile*y*y,curve([(.826,.704),(.817,.711),(.814,.722)]))<.0050)&(y>.035)&(z>.66),'line')
        put(body&(y<.0030)&(x>.96)&(z<.775)&(z>.695),'line');put(near=='nose','nose')
        st=np.minimum.reduce([line2(x,z,curve(k)) for k in s.strokes]);put(body&(y>.05)&(st<.0042),'line')
        put((line2(x,z,curve(s.earline))<.0050)&(z>s.earline[-1][1])&(y>.07),'line')     # the outline draws the rest of the ear's edge
        return c
    def tongue(s,p):
        x=p[...,0]; q=p
        cl=curve([(.870,0,.640),(.924,0,.658),(.970,0,.647),(1.000,0,.612),(1.010,0,.570)],3); d=None; n=len(cl)-1
        for i,(a,b) in enumerate(zip(cl[:-1],cl[1:])):       # a leaf: narrow at the root, fullest past the lip, round at the tip
            a=A(*a);b=A(*b);L=np.sqrt((b-a)@(b-a));t=(b-a)/L;nn=np.array([-t[2],0,t[0]],np.float32)
            v=q-a;u=np.clip(v@t,0,L);w2=v@nn;g=(i+u/L)/n
            R=np.interp(g,[0,.35,.72,1],[.012,.017,.028,.014]);hw=np.interp(g,[0,.35,.72,.9,1],[.016,.022,.022,.012,.001])
            dd=np.sqrt(((v@t)-u)**2+np.maximum(np.abs(q[...,1])-hw,0)**2+(w2*1.15)**2)-R
            d=dd if d is None else np.minimum(d,dd)
        return d*.75
    def tongue_colour(s,p):
        c=np.tile(rgb(s.C['tongue']),(len(p),1)); m=(np.abs(p[:,1])<.0034)&(p[:,0]>.945)&(p[:,2]>.612); c[m]=rgb(s.C['line']); return c
    ear_box=(.128,.54); nrm_e=.007
    eyes=dict(o=(1.05,.068,.793),d=(-1,-.06,0),r=.0175,arc=.0265,tube=.0064)
DOGS=dict(niji=Niji,kumo=Kumo,sunny=Sunny)

"""Clips as plain functions of time. Axes: x forward, y left, z up (dog space, before the turn to Blender).
rot(pitch,yaw,roll) in degrees: pitch + lifts the nose or swings a leg forward, yaw + turns left, roll + leans to the dog's right."""
import numpy as np
from numpy import sin,cos,pi
LOOP={}
M=np.array([[0,1,0],[-1,0,0],[0,0,1.]])        # dog space to Blender space
def Rx(a):c,s=cos(a),sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=cos(a),sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):c,s=cos(a),sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def rot(p=0,y=0,r=0):p,y,r=np.radians([p,y,r]);return Rz(y)@Ry(-p)@Rx(r)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def bump(t,a,b,e=.12):return ss(a,a+e,t)*(1-ss(b-e,b,t))
def back(a,b,x):
    """arrive with a small overshoot"""
    t=np.clip((x-a)/(b-a),0,1);return 1+2.2*(t-1)**3+1.2*(t-1)**2
class Body:
    """forward and inverse kinematics on the rest joints"""
    def __init__(s,dog,C):
        s.dog=dog;s.par=C['par'];s.p={k:M.T@v for k,v in C['pos'].items()};s.end={k:(M.T@v if v is not None else None) for k,v in C['ends'].items()}
        s.k=dog.scale;s.order=list(s.par)
    def world(s,pose,b):
        """(R,t) so that x -> R x + t for bone b"""
        ch=[]
        while b: ch.append(b);b=s.par[b]
        R=np.eye(3);t=np.zeros(3)
        for b in reversed(ch):
            r,l,_=pose.get(b,(np.eye(3),np.zeros(3),0));h=s.p[b];t=t+R@(h+l-r@h);R=R@r
        return R,t
    def leg(s,pose,pre,sd,target,paw=0.,slide=0.,st=1.,turn=0.):
        """put the paw joint at target (world), the paw at the given world pitch; keeps the rest bend side"""
        U,L,P=[pre+x+sd for x in('upper','lower','paw')];R,t=s.world(pose,s.par[U]);T=R.T@np.array([0,0,-slide]);v=R.T@(target-t)-s.p[U]-T;tz=Rz(np.radians(turn)*(1 if sd=='.L' else -1));v=tz.T@v   # turn: knee swung outward
        g1=s.p[L]-s.p[U];g2=s.p[P]-s.p[L];u1=g1*st;u2=g2*st;ry=u1[1]+u2[1];rz=-(u1[2]+u2[2])
        roll=np.arctan2(v[1],max(-v[2],.04*s.dog.scale))-np.arctan2(ry,rz);roll=np.clip(roll,-.9,.9);v=Rx(-roll)@v
        l1=np.hypot(u1[0],u1[2]);l2=np.hypot(u2[0],u2[2]);d=np.hypot(v[0],v[2]);dc=np.clip(d,abs(l1-l2)*1.02+1e-4,(l1+l2)*.999)
        ang=lambda a,b:np.arctan2(b,a)
        th=ang(v[0],v[2]);sg=np.sign(u1[0]*u2[2]-u1[2]*u2[0]) or 1
        a=np.arccos(np.clip((l1*l1+dc*dc-l2*l2)/(2*l1*dc),-1,1));w1=th-sg*a
        k=np.array([l1*cos(w1),l1*sin(w1)]);e=np.array([v[0],v[2]])*(dc/max(d,1e-6))-k;w2=ang(e[0],e[1])
        r1=w1-ang(u1[0],u1[2]);r2=w2-ang(u2[0],u2[2])
        pose[U]=(tz@Rx(roll)@Ry(-r1),T,np.ones(3));pose[L]=(Ry(-(r2-r1)),g1*(st-1),np.ones(3))
        Rw,_=s.world(pose,L);want=rot(paw,turn*.4*(1 if sd=='.L' else -1));pose[P]=(Rw.T@Rz(np.arctan2(Rw[1,0],Rw[0,0])*0)@want,g2*(st-1),np.ones(3))
def make(dog,C):
    b=Body(dog,C);ny=dog.short;K=dog.scale;Z=np.zeros(3);O=np.ones(3);H=.001
    def P(**k):
        out={}
        for n,v in k.items():
            n=n.replace('_L','.L').replace('_R','.R')
            out[n]=(rot(*v) if isinstance(v,tuple) else rot(v),Z,O)
        return out
    def eyes(pose,l,r):
        """0 = open dot, 1 = happy arc; anything between squashes the dot like a lid"""
        if getattr(dog,'both_shut',False): l=r=max(l,r)      # both eyes happily closed, except for the glances
        for sd,x in(('.L',l),('.R',r)):
            x=float(np.clip(x,0,1));o=max(H,1-x/.62);a=max(H,(x-.55)/.45)
            pose['eye'+sd]=(np.eye(3),Z,np.array([1. if o>H else H,1. if o>H else H,o]));pose['arc'+sd]=(np.eye(3),Z,np.array([a**.3 if a>H else H]*3))
    def feet(pose,lift={},toe={}):
        for pre in('f_','h_'):
            for sd in('.L','.R'):
                t=b.p[pre+'paw'+sd]+np.array(lift.get(pre+sd,(0,0,0)),float)*K;b.leg(pose,pre,sd,t,toe.get(pre+sd,0))
    def tail(pose,wag,up,lag=.6,ph=0.,curl=0.,first=None):
        for i in range(4): pose['tail%d'%(i+1)]=(rot(-(first if first is not None and i==0 else up*(.55 if i==0 else .25))-curl*i,wag*(.8 if i==0 else .75)*sin(ph-i*lag),0),Z,O)
        ln=getattr(dog,'tail_lean',0)
        if ln: pose['tail1']=(rot(0,0,-ln*.7)@pose['tail1'][0],Z,O);pose['tail3']=(rot(0,0,-ln*.4)@pose['tail3'][0],Z,O)     # the plume falls to his left side
    def ears(pose,l=(0,0),r=(0,0)):
        """(swing forward, flare out) per side; the tip follows further"""
        for sd,g,(s,f) in(('.L',1,l),('.R',-1,r)):
            f*=getattr(dog,'ear_calm',1)
            if dog.ear_up and not dog.ear_side: s,f=-s,-f          # a standing ear leans the other way
            pose['ear1'+sd]=(rot(s*.6,0,g*f*.6),Z,O);pose['ear2'+sd]=(rot(s*.7,0,g*f*.8),Z,O)
    def tongue(pose,j,a,ph,side=4):
        j-=getattr(dog,'jaw_open',2 if ny else 7)                       # the smile stays open
        pose['jaw']=(rot(j+a*sin(ph)),Z,O);pose['tongue1']=(rot(-j*.25+a*1.3*sin(ph-.7),0,0),Z,O);pose['tongue2']=(rot(a*2.6*sin(ph-1.4),0,side*sin(ph*.5)),Z,O)
    tu=0 if not ny else 12
    wk=0. if getattr(dog,'big_eyes',False) else 1.      # big round eyes: both open, the wink only in wave
    look=getattr(dog,'look',-13 if ny else -5)      # nose a little down, so the face meets the viewer
    # ------------------------------------------------ idle, 4 s
    def idle(t):
        w=2*pi*t/4;br=sin(2*w);pose=P()
        tilt=back(2.05,2.45,t)*(1-ss(3.35,3.75,t));glance=bump(t,.45,1.75,.3)
        pose['hips']=(rot(.5*br,1.5*sin(4*w-.5)),np.array([0,.0015*sin(w),-.0025+.0025*br])*K,O)
        pose['spine']=(rot(-.4*br),Z,np.array([1,1+.012*br,1+.012*br]));pose['chest']=(rot(.6*br,1.2*sin(w)),Z,np.array([1,1+.018*br,1+.012*br]))
        pose['neck']=(rot(look*.3+1.2*br,7*glance,-4*tilt),Z,O);pose['head']=(rot(look*.7+1.5*sin(2*w-.8)-2*glance,9*glance-3*tilt,-13*tilt),Z,O)
        tl=back(2.2,2.75,t)*(1-ss(3.5,3.9,t));tw=bump(t,1.30,1.62,.07)*sin((t-1.3)*50)
        ears(pose,(3*sin(2*w-1.6)+4*glance,3*sin(2*w-1.2)+9*tl),(3*sin(2*w-1.6)+16*tw,3*sin(2*w-1.2)-3*tl+10*abs(tw)))
        tongue(pose,2,2.2,2*pi*t*2.5);tail(pose,17,tu,.55,2*pi*t*1.75);pose['scarf']=(rot(1.5*sin(2*w-1)),Z,O);pose['knot']=(rot(3*sin(2*w-1.3),2*sin(w)),Z,O)
        bl=max(bump(t,.30,.48,.07),bump(t,1.80,1.98,.07),bump(t,3.72,3.90,.07));
        if dog.name=='sunny':
            # his habit: he turns to the viewer and wags slow and big, so big that the rump swings along
            g=bump(t,1.85,3.75,.45);wg=2*pi*t*1.25;sw=sin(wg)
            pose['hips']=(rot(.5*br,(2.5+4*g)*sw,1.5*g*sin(wg+.5)),pose['hips'][1],O);pose['spine']=(rot(-.4*br,-(1.2+2*g)*sw),Z,pose['spine'][2]);pose['chest']=(rot(.6*br,-(1.2+2*g)*sw),Z,pose['chest'][2])
            pose['neck']=(rot(look*.3+1.2*br+2*g,7*glance-9*g),Z,O);pose['head']=(rot(look*.7+1.5*sin(2*w-.8)-2*glance+2*g,9*glance-15*g,7*g+1.5*g*sin(wg-.6)),Z,O)
            ears(pose,(3*sin(2*w-1.6)+4*glance,3*sin(2*w-1.2)+5*g+2*g*sin(wg-1.2)),(3*sin(2*w-1.6)+16*tw,3*sin(2*w-1.2)+10*abs(tw)-2*g*sin(wg-1.2)))
            tail(pose,26+12*g,-6+6*g,.75,wg-.4);eyes(pose,bl,max(bl,1-bump(t,.42,1.75,.10)));feet(pose);return pose
        if dog.name=='niji':
            # his own habit: head cocked the other way, he pats the ground with one front paw, twice and once more: hurry up
            h=lambda a:float(sin(pi*np.clip((t-a)/.30,0,1)));pat=h(2.35)+h(2.70)+h(3.15)*.8;g=bump(t,2.15,3.6,.22)
            pose['chest']=(rot(.6*br+1.5*pat,1.2*sin(w),3.5*g),np.array([0,.006*g,0])*K,pose['chest'][2])
            pose['head']=(rot(look*.7+1.5*sin(2*w-.8)-2*glance+5*g+2.5*pat,9*glance+4*tilt,15*tilt-3.5*g),Z,O);pose['neck']=(rot(look*.3+1.2*br,7*glance,4*tilt),Z,O)
            ears(pose,(3*sin(2*w-1.6)+4*glance+5*h(2.45)+5*h(2.80),3*sin(2*w-1.2)-3*tl),(3*sin(2*w-1.6)+16*tw+5*h(2.45)+5*h(2.80),3*sin(2*w-1.2)+9*tl+10*abs(tw)))
            eyes(pose,bl,max(bl,1-bump(t,.42,2.0,.10)));feet(pose,{'f_.R':(.030*min(pat,1),0,.062*pat)},{'f_.R':-18*pat});return pose
        eyes(pose,bl,max(bl,1-bump(t,.42,2.0,.10)));feet(pose);return pose
    # ------------------------------------------------ run
    G=dict(D=.5,A=.085,LF=.055,HB=.034,arch=13,pitch=7,tail=34) if ny else dict(D=14/24,A=.150,LF=.105,HB=.050,arch=11,pitch=9,tail=2)
    G.update(getattr(dog,'stride',{}));D,A,LF,HB=[G[k] for k in('D','A','LF','HB')]
    def step(ph,st=.36):
        """foot path: on the ground going back, then lifted forward"""
        ph%=1
        if ph<st: u=ph/st;return A*(1-2*u),0.,(8-26*u if u<.5 else -5-40*(u-.5))
        u=(ph-st)/(1-st);e=u*u*(3-2*u);return A*(-1+2*e),LF*sin(pi*u)**.9,-55*(1-u)**1.5*1+22*sin(pi*u)*u
    def run(t):
        p=t/D;w=2*pi*p;pose=P()
        # fore paws land at 0, hind paws at .5; two moments in the air: stretched after the hind push, gathered after the front one
        g=sin(w+.55)                                             # +1 gathered, -1 stretched
        z=HB*(.5-.5*cos(2*w-.75*2))
        pitch=G['pitch']*sin(w+pi+.35);arch=G['arch']*g
        pose['hips']=(rot(pitch-arch*.55),np.array([.012*g,0,z-.006])*K,O)
        pose['spine']=(rot(arch*.5),Z,O);pose['chest']=(rot(arch*.45),Z,O)
        pose['neck']=(rot(-pitch*.5-arch*.2+2),Z,O);pose['head']=(rot(-pitch*.45-arch*.1+look*.3+G.get('nose',0)+3*sin(w-.9)),Z,O)
        fa,fb=(22,20) if ny else (15,14)
        v=sin(2*w-.75*2-1.0);ears(pose,(-16+9*sin(w-1.),fa+fb*v),(-16+9*sin(w-1.25),fa+fb*sin(2*w-1.5-1.25)))
        tongue(pose,3,3.5,2*w-1.2,8);pose['tongue2']=(rot(22+16*sin(2*w-2.4),0,6*sin(w)),Z,O)
        tail(pose,9,G['tail'],.7,w,0);
        for i in range(1,5): pose['tail%d'%i]=(pose['tail%d'%i][0]@rot(7*sin(2*w-1.2-i*.6)),Z,O)
        pose['scarf']=(rot(8+9*sin(2*w-2.2)),Z,O);pose['knot']=(rot(-10+12*sin(2*w-2.4)),Z,O)
        lift={};toe={}
        for k,off in(('f_.L',0.),('f_.R',-.09 if ny else -.13),('h_.L',.50),('h_.R',.50-(.07 if ny else .11))):
            x,h,q=step(p-off);fr=k[0]=='f';lift[k]=(x+(.012 if fr else -.01),0,h+.0010*min(abs(q),26));toe[k]=q
        eyes(pose,0,wk);feet(pose,lift,toe);return pose
    # ------------------------------------------------ for the walking card: walk (four beats, slow), dash (full run, long strides), shake (water off; written at half speed, play it twice as fast)
    # the left front paw lands at .24 in walk and at 0 in run and dash: the card uses that to keep step. Numbers per dog: gait in dogs.py
    Y=dict(WD=20/24,WA=.095,WH=.030,wdip=.010,wtail=20,DD=.5,DA=.118,DL=.068,DB=.050,dip=.012,darch=18,dpitch=9,dtail=22,sh=17,shdip=.014,puff=0.) if ny else dict(WD=1.,WA=.125,WH=.058,wdip=.010,wtail=4,DD=13/24,DA=.188,DL=.115,DB=.066,dip=.012,darch=15,dpitch=10,dtail=-8,sh=14,shdip=.014,puff=0.)
    Y.update(getattr(dog,'gait',{}))
    def stepw(ph,A,LF,st,t0=6,t1=-30):
        ph%=1
        if ph<st:
            u=ph/st;return A*(1-2*u),0.,(t0*(1-u/.2) if u<.2 else (t1*((u-.7)/.3)**2 if u>.7 else 0.))
        u=(ph-st)/(1-st);e=u*u*(3-2*u);return A*(-1+2*e),LF*sin(pi*u)**1.1,t1*(1-u)**1.5+(t0)*u*u+10*sin(pi*u)*u
    WS=.64;WD=Y['WD'];DS=.33;DD=Y['DD'];KD=44/24
    def walk(t):
        p=t/WD;w=2*pi*p;pose=P();lat=sin(w-.35)
        pose['hips']=(rot(1.*sin(2*w+.6),3.0*lat,3.2*sin(w+.5)),np.array([0,.004*lat,-Y['wdip']+.0045*sin(2*w+1.0)])*K,O)
        pose['spine']=(rot(.6*sin(2*w+.2),-2.6*lat,-2.*sin(w+.3)),Z,O);pose['chest']=(rot(-1.2*sin(2*w+.3),-2.4*sin(w-.7),-2.6*sin(w+.1)),Z,O)
        pose['neck']=(rot(look*.3+2.2*sin(2*w-.5),1.6*sin(w-.8),0),Z,O);pose['head']=(rot(look*.55+1.8*sin(2*w-1.2),1.5*sin(w-1.1),1.6*sin(w-.4)),Z,O)
        ears(pose,(4*sin(2*w-1.8),3+3*sin(2*w-1.4)),(4*sin(2*w-2.1),3+3*sin(2*w-1.7)))
        tongue(pose,2,1.8,2*w-1.);tail(pose,15,Y['wtail'],.6,w,0)
        pose['scarf']=(rot(2+2.5*sin(2*w-1.4)),Z,O);pose['knot']=(rot(3*sin(2*w-1.8),3*sin(w-1.)),Z,O)
        lift={};toe={}
        for k,off in(('h_.L',0.),('f_.L',.24),('h_.R',.5),('f_.R',.74)):
            x,h,q=stepw(p-off,Y['WA'],Y['WH'],WS);lift[k]=(x+(.006 if k[0]=='f' else -.010),0,h+.0010*min(abs(q),26));toe[k]=q
        bl=1. if getattr(dog,'both_shut',False) else bump(t,.30,.46,.06);eyes(pose,bl,bl);feet(pose,lift,toe);return pose
    def dash(t):
        p=t/DD;w=2*pi*p;pose=P();g=sin(w+.55);z=Y['DB']*(.5-.5*cos(2*w-1.5))
        pitch=Y['dpitch']*sin(w+pi+.35);arch=Y['darch']*g
        pose['hips']=(rot(pitch-arch*.55),np.array([.018*g,0,z-Y['dip']])*K,O);pose['spine']=(rot(arch*.5),Z,O);pose['chest']=(rot(arch*.45),Z,O)
        pose['neck']=(rot(-pitch*.5-arch*.2-3),Z,O);pose['head']=(rot(-pitch*.45-arch*.1+look*.3+G.get('nose',0)+4*sin(w-.9)+3),Z,O)
        fa,fb=(30,20) if ny else (22,15);ears(pose,(-26+9*sin(w-1.),fa+fb*sin(2*w-2.5)),(-26+9*sin(w-1.25),fa+fb*sin(2*w-2.75)))
        tongue(pose,5,3.5,2*w-1.2,8);pose['tongue2']=(rot(28+16*sin(2*w-2.4),0,6*sin(w)),Z,O);tail(pose,7,Y['dtail'],.7,w,0)
        for i in range(1,5): pose['tail%d'%i]=(pose['tail%d'%i][0]@rot(7*sin(2*w-1.2-i*.6)),Z,O)
        pose['scarf']=(rot(12+9*sin(2*w-2.2)),Z,O);pose['knot']=(rot(-14+12*sin(2*w-2.4)),Z,O);lift={};toe={}
        for k,off in(('f_.L',0.),('f_.R',-.10 if ny else -.13),('h_.L',.50),('h_.R',.50-(.07 if ny else .10))):
            x,h,q=stepw(p-off,Y['DA'],Y['DL'],DS,8,-50);fr=k[0]=='f';lift[k]=(x+(.014 if fr else Y.get('hind',-.012)),0,h+.0010*min(abs(q),26));toe[k]=q
        eyes(pose,0,wk);feet(pose,lift,toe);return pose
    def shake(t):
        e=float(ss(.12,.55,t)*(1-ss(1.25,1.75,t)));q=2*pi*t*3.6;pose=P();a=Y['sh'];pf=Y['puff']*e
        pose['hips']=(rot(0,2*e*sin(q-1.5),.55*a*e*sin(q-1.6)),np.array([0,0,-Y['shdip']*e])*K,O);pose['spine']=(rot(0,0,.35*a*e*sin(q-1.0)),Z,np.array([1,1+pf,1]));pose['chest']=(rot(0,0,.55*a*e*sin(q-.5)),Z,np.array([1,1+pf,1]))
        pose['neck']=(rot(-8*e,0,.6*a*e*sin(q-.1)),Z,O);pose['head']=(rot(look*.5-4*e,5*e*sin(q),1.0*a*e*sin(q+.2)),Z,O)
        s=sin(q-.9);ec=.7/max(getattr(dog,'ear_calm',.7),.1) if not dog.ear_up else 1.;ears(pose,(6*e*s,e*(38+30*s)*ec),(-6*e*s,e*(38-30*s)*ec));tongue(pose,1,2*e,q);tail(pose,24*e,tu,.8,q-2.)
        pose['scarf']=(rot(4*e*sin(2*q),0,8*e*sin(q-1)),Z,O);pose['knot']=(rot(0,10*e*sin(q-1.3)),Z,O);eyes(pose,e,e);feet(pose);return pose
    BD=44/24      # bow (dogs with bows=True): a small play bow with a wiggle
    def bow(t):
        e=float(back(.05,.42,t)*(1-ss(1.40,1.75,t)));q=2*pi*t*3;j=e*abs(sin(2*pi*t*1.5));pose=P()
        pose['hips']=(rot(-25*e,7*e*sin(q),3*e*sin(q+.4)),np.array([-.055*e,0,.012*e+.010*j])*K,O);pose['spine']=(rot(-5*e,-4*e*sin(q-.3)),Z,O);pose['chest']=(rot(4*e,-3*e*sin(q-.5)),Z,O)
        pose['neck']=(rot(12*e+look*.3),Z,O);pose['head']=(rot(15*e+look*.5+3*e*sin(q*.5),4*e*sin(q-1.),-9*e*sin(q*.33)),Z,O)
        ears(pose,(6*e*sin(q-1.6),7*e+6*e*sin(q-1.2)),(6*e*sin(q-1.9),7*e+6*e*sin(q-1.5)));tongue(pose,2,3*e,2*pi*t*4);tail(pose,38*e,(tu if ny else 0)+(14*e),.5,q-.4)
        pose['scarf']=(rot(8*e),Z,O);pose['knot']=(rot(4*sin(q-1.3)*e),Z,O);eyes(pose,0,e);h={k:(.085*e,.018*e*(1 if k[-1]=='L' else -1),0) for k in('f_.L','f_.R')};feet(pose,h,{});return pose
    # ------------------------------------------------ sitting, base for sit and wave
    S=dict(hp=49,sp=-8,ch=-22,nk=-3,fx=-.020,px=.075,py=.040,sl=.030,fl=-4,sb=0.,st=1.28,sq=(-.030,-.055),up=(.010,.030)) if ny else dict(hp=57,sp=-11,ch=-37,nk=-4,fx=-.03,px=.035,py=.058,sl=0.,fl=9,sb=-.042,st=1.,sq=(0,0),up=(-.020,.002))
    S.update(getattr(dog,'seat',{}))
    def seat(t,T,lean=0.):
        w=2*pi*t/T;br=sin(2*w);pose=P()
        pose['hips']=(rot(S['hp']+.5*br,1.5*sin(4*w),lean),Z,O)
        pose['spine']=(rot(S['sp']+.5*br),np.array([S['sq'][0],0,0])*K,np.array([1,1+.012*br,1+.012*br]));pose['chest']=(rot(S['ch']+.6*br,0,-lean*.4),np.array([S['sq'][1],0,0])*K,np.array([1,1+.018*br,1+.012*br]))
        # slide the body so the front legs stand straight under the shoulders; the pitch alone decides how low the rump sits
        U,L,Q=[b.p['f_'+x+'.R'] for x in('upper','lower','paw')];reach=np.linalg.norm(L-U)+np.linalg.norm(Q-L)
        Rw,tw=b.world(pose,'chest');sh=Rw@U+tw;goal=np.array([Q[0]+S['fx']*K,0,Q[2]+reach*S['st']*(.965+.008*br)+S['sl']*K]);d=goal-sh;d[1]=0
        pose['hips']=(pose['hips'][0],d,O);S['low']=(b.p['hips']+d)[2]/K
        rest=S['hp']+S['sp']+S['ch'];pose['neck']=(rot(S['nk']+1.*br,0,-lean*.3),np.array([S['up'][0],0,S['up'][1]])*K,O);pose['head']=(rot(-(rest+S['nk'])+look+1.5*sin(2*w-.8)),Z,O)
        return pose,w,br
    def seatfeet(pose,skip=()):
        for pre in('h_','f_'):
            for sd,g in(('.L',1),('.R',-1)):
                if pre+sd in skip: continue
                if pre=='h_' and 'hock' in S:
                    # the foot lies flat: heel on the floor ahead of the hip, toes pointing forward
                    fp=S['foot'];hip=b.world(pose,'hips');hj=hip[0]@b.p['h_upper'+sd]+hip[1];v=rot(fp)@(b.p['h_toe'+sd]-b.p['h_paw'+sd])
                    b.leg(pose,pre,sd,np.array([hj[0]+S['hock']*K,b.p['h_paw'+sd][1]+S['py']*g*K,b.p['h_toe'+sd][2]-v[2]+S['heel']*K]),fp,0,1.,S['turn'])
                    hx,hy,hz,ha=S['haunch'];pose['haunch'+sd]=(hip[0].T@rot(0,ha*g),hip[0].T@(np.array([hj[0]+(S['hock']+hx)*K,hy*g*K,hz*K])-hip[1])-b.p['haunch'+sd],O)
                    Rw,_=b.world(pose,'h_paw'+sd);pose['h_tuft'+sd]=(np.eye(3),np.array([.055,-.01*g,-.02])*K,O*.12);pose['h_toe'+sd]=(Rw.T@rot(0,S['turn']*.4*g),Rw.T@np.array([.004,0,-S['heel']])*K,O);continue
                o=np.array([S['px'],S['py']*g,.0 if ny else .015]) if pre=='h_' else np.array([S['fx']*0,0,0])
                if pre=='h_': o[0]+=((b.p['hips']+pose['hips'][1])[0]-b.p['h_paw.L'][0])/K
                b.leg(pose,pre,sd,b.p[pre+'paw'+sd]+o*K,0,0 if pre=='h_' else S['sl']*K,1. if pre=='h_' else S['st'],S.get('turn',0) if pre=='h_' else 0)
    seattail=S.get('tail',-74 if ny else -30)
    def sit(t):
        T=4;pose,w,br=seat(t,T);tilt=back(1.0,1.45,t)*(1-ss(2.5,2.95,t));h=pose['head'][0]
        pose['head']=(h@rot(0,5*sin(w),13*tilt),Z,O);tl=back(1.15,1.75,t)*(1-ss(2.7,3.2,t))
        ears(pose,(3*sin(2*w-1.6),3*sin(2*w-1.2)-3*tl),(3*sin(2*w-1.6),3*sin(2*w-1.2)+9*tl))
        tongue(pose,2,2.4,2*pi*t*2.5);tail(pose,20,-seattail,.5,2*pi*t*1.5,first=S.get('tail0'));bl=max(bump(t,.4,.58,.07),bump(t,3.3,3.48,.07));eyes(pose,bl,max(bl,wk*(1-bump(t,2.7,3.85,.1))))
        pose['scarf']=(rot(S['fl']+1.5*sin(2*w-1)),np.array([S['sb'],0,0])*K,O);pose['knot']=(rot(3*sin(2*w-1.3)),Z,O);seatfeet(pose);return pose
    def wave(t):
        T=2.5;pose,w,br=seat(t,T,5);q=2*pi*t/T*4;h=pose['head'][0]
        pose['head']=(h@rot(2*sin(w),4,-9+3*sin(w*2-.5)),Z,O);s=sin(q)
        Rc,_=b.world(pose,'chest');out=Rc.T@np.array([.030,.022,.045] if ny else [.030,.020,.035])*K
        pose['f_upper.L']=(rot((88 if ny else 84)+3*s,(34 if ny else 28)+9*s,0),out,O);ws=1.2 if ny else 1.;g1=b.p['f_lower.L']-b.p['f_upper.L'];g2=b.p['f_paw.L']-b.p['f_lower.L'];pose['f_lower.L']=(rot((54 if ny else 52)+5*s,12*s,0),g1*(ws-1),O);pose['f_paw.L']=(rot(-34+6*sin(q-.7),16*sin(q-.7),0),g2*(ws-1),O)
        ei=getattr(dog,'ear_in',0)/getattr(dog,'ear_calm',1);ears(pose,(4*sin(q-1.4),4+4*sin(q-1.2)),(4*sin(q-1.7),9-ei+4*sin(q-1.5)));tongue(pose,1,2.5,2*pi*t*2.4);tail(pose,26,-seattail,.5,2*pi*t*2.4,first=S.get('tail0'))
        pose['scarf']=(rot(S['fl']+2*sin(q-1)),np.array([S['sb'],0,0])*K,O);pose['knot']=(rot(4*sin(q-1.3)),Z,O);bl=bump(t,1.5,1.68,.07);eyes(pose,bl,1);seatfeet(pose,('f_.L',));return pose
    # ------------------------------------------------ happy: the wag takes the whole back end along, two small hops
    def happy(t):
        T=2.;f=3.;q=2*pi*t*f;w=2*pi*t/T;pose=P();a=15 if ny else 12
        hop=lambda x:np.where((x%1)<.42,sin(pi*np.clip((x%1)/.42,0,1)),0.);hl=float(hop(t/T*2));hr=float(hop(t/T*2-.12))
        up=.020*(hl+hr)/2
        pose['hips']=(rot(-1.5*up/.02,a*sin(q),4*sin(q+.4)),np.array([0,0,-.012+.010*abs(sin(q))])*K,O);pose['spine']=(rot(3*up/.02,-a*.45*sin(q-.3)),Z,O)
        pose['chest']=(rot(3.5*up/.02,-a*.75*sin(q-.5),-2*sin(q)),Z,O);pose['neck']=(rot(look*.2,-a*.05*sin(q-.8)),Z,O);pose['head']=(rot(look*.5+3*sin(2*w-.7),a*.2*sin(q-1.),-6*sin(w)),Z,O)
        ears(pose,(8*sin(q-1.6),8+9*sin(2*w*2-1.4)),(8*sin(q-1.9),8+9*sin(2*w*2-1.7)));tongue(pose,-1,3.2,2*pi*t*4,7)
        tail(pose,40,(30 if ny else 0),.55,q-.5);pose['scarf']=(rot(3*sin(q-1),4*sin(q-1.2)),Z,O);pose['knot']=(rot(5*sin(q-1.3),8*sin(q-1)),Z,O)
        eyes(pose,1,1);h=.035 if ny else .055;feet(pose,{'f_.L':(.006*hl,0,h*hl),'f_.R':(.006*hr,0,h*hr)},{'f_.L':-22*hl,'f_.R':-22*hr});return pose
    # ------------------------------------------------ master: the stance of the drawing, one still frame for comparing
    def master(t):
        pose=P(head=2 if ny else 0);tail(pose,0,-22 if ny else 0);eyes(pose,0,1);feet(pose);return pose
    seat(0,4);print('sitting hips height',S['low'])
    out=dict(idle=(4.,idle),run=(D,run),sit=(4.,sit),wave=(2.5,wave),happy=(2.,happy))
    if getattr(dog,'gait',None): out.update(walk=(WD,walk),dash=(DD,dash),shake=(KD,shake))
    if getattr(dog,'bows',False): out['bow']=(BD,bow)
    if getattr(dog,'with_master',True): out['master']=(1/12,master)
    def conv(fn,name=''):
        shut=getattr(dog,'closed',0) if name in('idle','sit','walk','shake') else 0
        def g(t):
            pose=fn(t)
            if shut: pose['jaw']=(rot(shut),Z,O);pose['tongue1']=(np.eye(3),Z,O*.02)      # a closed smile, the tongue is folded away
            for k in b.par:
                if k[:6]=='haunch' and k not in pose: pose[k]=(np.eye(3),Z,O*.05)
            return {k:(M@R@M.T,M@T,np.abs(M@S_)) for k,(R,T,S_) in pose.items()}
        return g
    return {k:(d,conv(f,k)) for k,(d,f) in out.items()}

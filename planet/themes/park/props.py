"""Blender --background --factory-startup --python props.py : every piece of the dog park, all our own shapes,
as flat vertex colours (alpha 0 = lights up). Blender axes: front is -Y, up is Z, dog units (Niji stands 0.6 tall)."""
import bpy,bmesh,math,os,sys
from math import sin,cos,pi,radians
from mathutils import Matrix,Vector,Euler
H=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]
CREAM,INK,GLOW='#FBF3E2','#1D1726','#FFD26A'
class Piece:
    """collects parts, ends as one mesh with colours"""
    def __init__(s,name): s.name=name;s.bm=bmesh.new();s.col=s.bm.loops.layers.float_color.new('Col')
    def add(s,bm,color,m=None,glow=False,smooth=35,turned=False,flat=False):
        """smooth: edges flatter than this many degrees are smooth"""
        if m is not None: bm.transform(m)
        bm.faces.ensure_lookup_table();bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.faces.ensure_lookup_table()
        mid=sum((v.co for v in bm.verts),Vector())/max(1,len(bm.verts))     # Blender sometimes guesses the wrong side: outward is where the volume is positive
        for f in bm.faces: f.normal_update()
        if (bm.faces[0].normal.z if len(bm.faces)==1 or flat else sum(((f.calc_center_median()-mid)*Vector((1,1,0 if turned else 1))).dot(f.normal)*f.calc_area() for f in bm.faces))<0: bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
        for f in bm.faces: f.smooth=True
        for e in bm.edges: e.smooth=len(e.link_faces)==2 and e.calc_face_angle(0)<radians(smooth)
        me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();n=len(s.bm.faces);s.bm.from_mesh(me);bpy.data.meshes.remove(me);s.bm.faces.ensure_lookup_table()
        c=(*lin(color),0. if glow else 1.)
        for f in s.bm.faces[n:]:
            for l in f.loops: l[s.col]=c
        return s
    def box(s,color,c,size,rot=(0,0,0),bevel=.02,seg=2,glow=False,taper=None):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
        if taper:
            for v in bm.verts:
                if v.co.z>0: v.co.x*=taper;v.co.y*=taper
        for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
        if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=seg,profile=.5,affect='EDGES')
        return s.add(bm,color,Matrix.Translation(c)@Euler([radians(a) for a in rot]).to_matrix().to_4x4(),glow,50)
    def ball(s,color,c,r,u=14,v=8,glow=False,rot=(0,0,0)):
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=1)
        r=r if hasattr(r,'__len__') else(r,r,r);return s.add(bm,color,Matrix.Translation(c)@Euler([radians(a) for a in rot]).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)),glow,80)
    def rod(s,color,a,b,r0,r1=None,seg=10,glow=False,smooth=50):
        a,b=Vector(a),Vector(b);d=b-a;bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r0,radius2=r0 if r1 is None else r1,depth=d.length)
        return s.add(bm,color,Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4(),glow,smooth)
    def plate(s,color,pts,y0,y1,m=None,glow=False,bevel=.006):
        """outline in x,z pushed from y0 to y1"""
        bm=bmesh.new();a=[bm.verts.new((x,y0,z)) for x,z in pts];f=bm.faces.new(a);r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,y1-y0,0))
        if bevel: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.y-e.verts[1].co.y)<1e-6],offset=bevel,segments=1,affect='EDGES')
        return s.add(bm,color,m,glow)
    def lathe(s,color,prof,seg=24,wave=0,n=8,c=(0,0,0),smooth=60,ph=0.):
        """rings (r,z,w): w = how much the wave moves this ring"""
        bm=bmesh.new();R=[]
        for r,z,w in prof:
            if r<1e-4: R.append([bm.verts.new((c[0],c[1],c[2]+z))]);continue
            R.append([bm.verts.new((c[0]+(r+w*wave*cos(n*t+ph))*cos(t),c[1]+(r+w*wave*cos(n*t+ph))*sin(t),c[2]+z-w*wave*.7*cos(n*t+ph))) for t in [2*pi*i/seg for i in range(seg)]])
        for a,b in zip(R[:-1],R[1:]):
            for i in range(seg):
                j=(i+1)%seg
                if len(a)==1: bm.faces.new((a[0],b[i],b[j]))
                elif len(b)==1: bm.faces.new((a[i],b[0],a[j]))
                else: bm.faces.new((a[i],b[i],b[j],a[j]))
        return s.add(bm,color,None,False,smooth,turned=True,flat=max(q[1] for q in prof)-min(q[1] for q in prof)<.02)
    def done(s,up=(0,0,0),k=1.):
        """up: a part built round its own pivot is moved to where it sits on its parent, so both share one origin. k: size"""
        s.bm.transform(Matrix.Translation(up)@Matrix.Scale(k,4))
        bmesh.ops.triangulate(s.bm,faces=s.bm.faces[:]);me=bpy.data.meshes.new(s.name);s.bm.to_mesh(me);s.bm.free();me.color_attributes.active_color_index=0;me.color_attributes.render_color_index=0
        ob=bpy.data.objects.new(s.name,me);bpy.context.collection.objects.link(ob);OUT.append(ob);print('%-10s %5d triangles'%(s.name,len(me.polygons)),tuple(round(x,2) for x in ob.dimensions));return ob
OUT=[]
def heart(r,n=26,c=(0,0)):
    P=[]
    for i in range(n):
        t=2*pi*i/n;P.append((c[0]+r*16*sin(t)**3/17,c[1]+r*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/17))
    return P
def arch(w,h,n=8,c=(0,0)):
    return [(c[0]-w/2,c[1]),(c[0]+w/2,c[1])]+[(c[0]+w/2*cos(pi*i/n),c[1]+h-w/2+w/2*sin(pi*i/n)) for i in range(n+1)]
WOOD,WOOD2,WOODD='#C98A52','#DDA468','#7C4B30'
ORANGE,TEAL,RED,PURPLE,GOLD,PINK,PINK2,GREEN,STONE,WATER='#E4632B','#1E9089','#C9281F','#7B5FC0','#F9B429','#F6A5C0','#FBC9D8','#1B8A48','#C9C3D4','#6CC6E8'
LEAF=['#2F9E57','#3FAF5F','#55BE68']                    # crowns: cooler and darker than the grass, so they stand off it
def sag(r): return -r*r/10.                            # how far a planet of radius 5 has dropped at distance r
def puffs(p,balls,u=12,v=8,keep=.93):
    """overlapping balls as one cloud: what lies inside another ball is left out"""
    B=[(Vector(c),Vector(r) if hasattr(r,'__len__') else Vector((r,r,r))) for _,c,r in balls]
    for i,(col,_,_) in enumerate(balls):
        c,r=B[i];bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=1);bm.transform(Matrix.Translation(c)@Matrix.Diagonal((*r,1))@Matrix.Rotation(i*.7,4,'Z'))
        ins=lambda q:any(j!=i and sum(((q[k]-b[k])/s[k])**2 for k in range(3))<keep*keep for j,(b,s) in enumerate(B))
        dead={x for x in bm.verts if ins(x.co)};bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(x in dead for x in f.verts)],context='FACES')
        # open shells: turn the faces outward by hand, away from the ball's own middle
        for f in bm.faces:
            f.normal_update()
            if f.normal.dot(f.calc_center_median()-c)<0: f.normal_flip()
            f.smooth=True
        me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();n=len(p.bm.faces);p.bm.from_mesh(me);bpy.data.meshes.remove(me);p.bm.faces.ensure_lookup_table()
        for f in p.bm.faces[n:]:
            for l in f.loops: l[p.col]=(*lin(col),1.)
def paw(r,c=(0,0)):
    """a paw print as five outlines: pad and four toes"""
    el=lambda x,z,a,b,q=0,n=12:[(c[0]+r*(x+a*cos(2*pi*i/n)*cos(q)-b*sin(2*pi*i/n)*sin(q)),c[1]+r*(z+a*cos(2*pi*i/n)*sin(q)+b*sin(2*pi*i/n)*cos(q))) for i in range(n)]
    return [el(0,-.32,.52,.40),el(-.70,.20,.19,.27,.35,9),el(-.26,.58,.20,.29,.1,9),el(.26,.58,.20,.29,-.1,9),el(.70,.20,.19,.27,-.35,9)]
def pawOn(p,col,r,c,y0,y1):
    for o in paw(r,c): p.plate(col,o,y0,y1,bevel=0)
def tufts(p,pts,col='#4FAE4E',h=.12):
    """little blades that hide where a post meets the ground"""
    for i,(x,y) in enumerate(pts):
        for k in(-1,0,1): p.rod(col,(x+k*.022,y,-.03),(x+k*.055,y-.01,h*(1-.25*abs(k))),.020,.002,4,smooth=80)
def flower(p,x,y,z,r,col,mid=GOLD,n=5,tilt=(0,0)):
    """five round petals and a heart, facing up and a little outward"""
    m=Matrix.Translation((x,y,z))@Euler((tilt[0],tilt[1],0)).to_matrix().to_4x4()
    for i in range(n):
        a=2*pi*i/n;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=6,v_segments=3,radius=1);bm.transform(m@Matrix.Rotation(a,4,'Z')@Matrix.Translation((r*.60,0,0))@Matrix.Diagonal((r*.48,r*.42,r*.20,1)));p.add(bm,col,smooth=80)
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=6,v_segments=3,radius=1);bm.transform(m@Matrix.Translation((0,0,r*.10))@Matrix.Diagonal((r*.36,r*.36,r*.26,1)));p.add(bm,mid,smooth=80)
# ---------------------------------------------------------------- mailbox: same body and slot as in the snow, so the envelope sits the same; its door stands open
p=Piece('mailbox')
p.box(WOOD,(0,.03,.15),(.10,.10,.66),bevel=.014);p.box(WOODD,(0,.03,.405),(.20,.30,.05),bevel=.012,seg=1)
body=[(-.15,.44),(.15,.44)]+[(.15*cos(pi*i/10),.57+.15*sin(pi*i/10)) for i in range(11)]
p.plate(RED,body,-.17,.23,bevel=.012);p.plate('#4A1016',[(x*.80,.445+(z-.44)*.86+.012) for x,z in body],-.176,-.12,bevel=0)
p.box(RED,(0,-.245,.425),(.27,.16,.025),(8,0,0),.008,1)
p.box(GOLD,(.175,.08,.62),(.02,.03,.22),bevel=.005,seg=1);p.box(GOLD,(.178,.045,.70),(.022,.11,.07),bevel=.006,seg=1)
tufts(p,[(-.09,-.05),(.10,-.02),(.02,.12)]);flower(p,-.15,-.10,.10,.075,CREAM,GOLD,5,(.7,-.3));flower(p,.16,-.08,.13,.065,PINK,CREAM,5,(.7,.3));p.rod(GREEN,(-.13,-.06,-.03),(-.15,-.09,.10),.011,seg=4);p.rod(GREEN,(.14,-.05,-.03),(.16,-.07,.12),.011,seg=4)
p.done()
# ---------------------------------------------------------------- park gate: a post with a round paw sign (twice) and a low picket leaf that swings
# no arch over the path: the camera runs behind the dog and would look straight at its back
p=Piece('gatePost');p.box('#B9B2C6',(0,0,.10),(.30,.30,.34),bevel=.035);p.box(CREAM,(0,0,.78),(.18,.18,1.14),bevel=.02,seg=1);p.box(ORANGE,(0,0,.98),(.195,.195,.10),bevel=0);p.box(TEAL,(0,0,1.36),(.27,.27,.08),bevel=.02,seg=1)
p.plate(TEAL,[(.245*cos(2*pi*i/22),1.62+.245*sin(2*pi*i/22)) for i in range(22)],-.055,.055,bevel=.012);pawOn(p,CREAM,.155,(0,1.635),-.075,-.04);pawOn(p,CREAM,.155,(0,1.635),.04,.075)
tufts(p,[(-.17,-.12),(.17,-.13),(.0,.18)]);p.done()
p=Piece('gateLeaf')                                    # hinge at its origin, reaches to +x, .62 wide
for i in range(4):
    x=.09+i*.155;h=.42+.10*sin(pi*(i+.5)/4);p.plate(CREAM,[(x-.052,.05),(x+.052,.05),(x+.052,h),(x,h+.075),(x-.052,h)],-.020,.020,bevel=.007)
for z in(.14,.33): p.box(ORANGE,(.31,.034,z),(.62,.03,.055),bevel=0)
p.done()
# ---------------------------------------------------------------- the club house: planks, a round-shouldered shingle roof, a porch with a striped awning
def club():
    p=Piece('home');w,d,h=1.45,1.15,.86;y=-d/2;fl=.10
    p.box(WOODD,(0,-.12,-.02),(w+.26,d+.62,.24),bevel=.03,seg=1)                    # deck
    for i in range(7): p.box(WOOD2 if i%2 else WOOD,((i-3)*(w+.22)/7,-.12,.105),((w+.22)/7-.012,d+.60,.05),bevel=.008,seg=1)
    n=5
    for i in range(n): p.box('#E8B878' if i%2 else '#DDA468',(0,0,fl+.03+(i+.5)*(h-.03)/n),(w,d,(h-.03)/n+.004),bevel=.016,seg=1)
    # gambrel gable: two slopes each side, that is what makes it a little barn and not a snow house
    A=[(-w/2,h+fl),(w/2,h+fl),(w/2-.10,h+fl+.40),(0,h+fl+.68),(-w/2+.10,h+fl+.40)];p.plate('#E8B878',A,y+.004,-y-.004,bevel=0)
    def slope(a,b,over0,over1,rows):
        a,b=Vector((a[0],0,a[1])),Vector((b[0],0,b[1]));u=(b-a).normalized();sg=1 if a.x>0 or b.x>0 else -1;nn=Vector((-u.z,0,u.x))
        if nn.z<0: nn=-nn
        a=a-u*over0;b=b+u*over1;L=(b-a).length;rot=math.degrees(math.atan2(-u.z,u.x))
        for i in range(rows):
            c=a+u*(L*(i+.5)/rows)+nn*(.045);col='#1E9089' if i%2 else '#27A69A';p.box(col,c,(L/rows+.045,d+.30,.075),(0,rot+(-5 if u.x<0 else 5)*0,0),.018,1)
    for sg in(-1,1): slope((sg*w/2,h+fl),(sg*(w/2-.10),h+fl+.40),.13,.02,2);slope((sg*(w/2-.10),h+fl+.40),(0,h+fl+.68),.02,.03,3)
    p.rod(ORANGE,(0,y-.18,h+fl+.755),(0,-y+.18,h+fl+.755),.055,seg=8)
    # door frame; the door itself is its own piece
    Y=y-.004
    p.plate(CREAM,arch(.56,.70,8,(0,fl)),Y-.035,Y+.03);p.plate('#5A3324',arch(.44,.62,8,(0,fl+.01)),Y-.042,Y,bevel=0)
    # paw over the door on a round shield
    p.plate(ORANGE,[(.185*cos(2*pi*i/22),h+fl+.27+.185*sin(2*pi*i/22)) for i in range(22)],Y-.045,Y+.02,bevel=.008);pawOn(p,CREAM,.125,(0,h+fl+.275),Y-.07,Y-.03)
    # windows: warm, open, shutters folded back, a flower box under each
    def window(m,ww,wh):
        def bx(col,c,s,g=False,b=.008):
            bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bm.transform(Matrix.Translation(c)@Matrix.Diagonal((*s,1)));bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=1,affect='EDGES') if b else None;p.add(bm,col,m,g)
        bx(CREAM,(0,-.01,0),(ww+.09,.07,wh+.09));bx(GLOW,(0,-.03,0),(ww,.05,wh),True,0)
        for sx in(-1,1): bx(ORANGE,(sx*(ww/2+.085),-.075,0),(.10,.03,wh+.04))
        bx(WOODD,(0,-.085,-wh/2-.075),(ww+.10,.11,.085))
        for i in range(4):
            bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=6,v_segments=4,radius=1);bm.transform(Matrix.Translation(((i-1.5)*ww*.29,-.09,-wh/2-.015))@Matrix.Diagonal((.055,.055,.05,1)));p.add(bm,[RED,CREAM,PINK,GOLD][i],m,smooth=80)
    T=Matrix.Translation;Rz=lambda a:Matrix.Rotation(radians(a),4,'Z')
    for sg in(-1,1): window(T((sg*.50,y,fl+.50)),.17,.26);window(T((sg*w/2,0,fl+.50))@Rz(90*sg),.36,.28)
    window(T((0,-y,fl+.50))@Rz(180),.42,.30)
    # awning on two posts
    for sg in(-1,1): p.rod(CREAM,(sg*.42,y-.40,.08),(sg*.42,y-.40,fl+.76),.030,seg=8)
    for i in range(7):
        x=(i-3)*.142;p.box(RED if i%2==0 else CREAM,(x,y-.215,fl+.855),(.142,.47,.03),(17,0,0),0);p.ball(RED if i%2==0 else CREAM,(x,y-.435,fl+.775),(.071,.018,.062),8,5)
    p.box(WOODD,(0,y-.55,-.01),(.60,.20,.13),bevel=.02,seg=1)                        # one step
    p.rod(CREAM,(.34,.20,h+fl+.55),(.34,.20,h+fl+1.18),.018,seg=6);p.ball(GOLD,(.34,.20,h+fl+1.20),.035,8,5)    # flag pole, the flag is 'pennant'
    return p.done()
club()
p=Piece('homeDoor')                                     # hinge at its origin: the left edge as you look at it, place at (-.21,0,-.585) of the club house
o=[(x+.21,z) for x,z in arch(.42,.60,8,(0,0))];p.plate('#E4632B',o,-.030,.0,bevel=.006)
for z in(.14,.36): p.box('#C94F1E',(.21,-.034,z),(.35,.014,.030),bevel=0)
p.ball(GOLD,(.355,-.05,.27),.026,8,5);p.plate(CREAM,heart(.060,16,(.21,.47)),-.045,-.02,bevel=0);p.done()
p=Piece('homeTop')                                      # pivot at the pole, waves
p.plate(ORANGE,[(0,-.10),(.36,0),(0,.10)],-.010,.010,bevel=0);p.done((.34,-.0+.20,2.02))
# ---------------------------------------------------------------- agility
p=Piece('tunnel')                                       # a cloth tunnel along x, open at both ends, striped, curved with the ground
SEG,ARC=6,12;r0=.44;Ln=1.55
for i in range(SEG):
    for ins in(0,1):
        bm=bmesh.new();rows=[]
        for q in(0,.5,1):
            x=-Ln/2+Ln*(i+q)/SEG;rr=(r0+(.030 if q==.5 else 0))-(.035 if ins else 0);rows.append([bm.verts.new((x,rr*cos(pi*(-.10+1.20*k/ARC)),sag(x)+.10+rr*sin(pi*(-.10+1.20*k/ARC)))) for k in range(ARC+1)])
        for a,b in zip(rows[:-1],rows[1:]):
            for k in range(ARC): bm.faces.new((a[k],b[k],b[k+1],a[k+1]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        c=Vector((0,0,.1))
        for f in bm.faces:
            f.normal_update();m=f.calc_center_median();m.x=0
            if (f.normal.dot(m-c)<0)!=bool(ins): f.normal_flip()
            f.smooth=True
        col=(('#2C5FA8','#E9B93A')[i%2]) if not ins else ('#234A86','#C99A28')[i%2]
        me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();n=len(p.bm.faces);p.bm.from_mesh(me);p.bm.faces.ensure_lookup_table()
        for f in p.bm.faces[n:]:
            for l in f.loops: l[p.col]=(*lin(col),1.)
for x in(-Ln/2,Ln/2):
    pts=[(x,(r0-.012)*cos(pi*(-.10+1.2*k/12)),sag(x)+.10+(r0-.012)*sin(pi*(-.10+1.2*k/12))) for k in range(13)]
    for a,b in zip(pts[:-1],pts[1:]): p.rod(ORANGE,a,b,.036,seg=6,smooth=80)
p.done()
p=Piece('jump')                                         # two wings, the bar is its own piece
for sg in(-1,1):
    p.box(CREAM,(sg*.50,0,.34),(.07,.07,.78),bevel=.01,seg=1);p.box(TEAL,(sg*.50,0,-.0),(.12,.52,.09),bevel=.02,seg=1);p.ball(ORANGE,(sg*.50,0,.76),.055,10,6);p.box(TEAL,(sg*.425,-.03,.265),(.09,.11,.035),bevel=.008,seg=1)
    p.plate(TEAL,[(sg*.535,.10),(sg*.80,.02),(sg*.80,.34),(sg*.535,.60)][::sg],-.02,.02,bevel=.006)
p.done()
p=Piece('jumpTop')                                      # pivot at its middle, rests at height .31
for i in range(7): p.rod(RED if i%2==0 else CREAM,((i-3.5)*.128,0,0),((i-2.5)*.128,0,0),.030,seg=8)
p.done((0,0,.31))
p=Piece('seesaw');p.plate(PURPLE,[(-.24,-.05),(.24,-.05),(.05,.30),(-.05,.30)],-.20,.20,bevel=.014);p.rod(GOLD,(0,-.25,.28),(0,.25,.28),.040,seg=8);p.done()
p=Piece('seesawTop')                                        # pivot at the axle, place at height .32, rests at about 13 degrees
for i,c in enumerate((GOLD,TEAL,TEAL,TEAL,TEAL,GOLD)): p.box(c if i in(0,5) else ('#27A69A' if i%2 else '#1E9089'),((i-2.5)*.33,0,.02),(.332,.36,.05),bevel=.008 if i in(0,5) else 0,seg=1)
for i in(-2,-1,0,1,2): p.box(CREAM,(i*.33,0,.05),(.035,.33,.016),bevel=0)
p.done((0,0,.32))
p=Piece('weave');p.lathe(TEAL,[(0,.045,0),(.075,.045,0),(.095,.02,0),(.10,-.04,0)],12)      # one pole, placed six times; pivot at the ground so it sways
for i in range(5): p.rod(ORANGE if i%2==0 else CREAM,(0,0,.03+i*.155),(0,0,.03+(i+1)*.155),.028,seg=8)
p.ball(ORANGE,(0,0,.81),.036,8,5);p.done()
# ---------------------------------------------------------------- fountain: basin, its water is a second piece that can grow
p=Piece('fountain');S1,S2='#D9D2E4','#BFB6D0'
p.lathe(S1,[(.98,-.16,0),(.98,.02,0),(1.0,.06,0),(1.0,.24,0),(.96,.28,0),(.84,.28,0),(.80,.24,0),(.80,.10,0)],28,smooth=40)
p.lathe(WATER,[(0,.19,0),(.45,.185,0),(.82,.17,0)],28);p.lathe('#BFE9F6',[(.46,.196,0),(.50,.196,0)],24);p.lathe('#BFE9F6',[(.66,.187,0),(.685,.187,0)],24)
p.lathe(S2,[(.24,.12,0),(.20,.24,0),(.11,.32,0),(.10,.54,0),(.16,.60,0)],14,smooth=50)
p.lathe(S1,[(.10,.55,0),(.30,.62,0),(.43,.72,0),(.44,.76,0),(.38,.77,0)],22,smooth=50);p.lathe(WATER,[(0,.75,0),(.385,.745,0)],22)
p.lathe(S2,[(.07,.72,0),(.06,.86,0),(.10,.90,0),(0,.94,0)],10)
for i in range(6):
    a=2*pi*i/6;p.ball(ORANGE if i%2 else TEAL,(.985*cos(a),.985*sin(a),.15),(.062,.062,.062),8,5)
p.done()
p=Piece('fountainTop')                                          # pivot at the spout, height .92: a soft plume with eight falling drops
W2='#A9E1F5';p.lathe(W2,[(.035,0,0),(.045,.16,0),(.09,.30,0),(.13,.38,0),(.10,.45,0),(0,.48,0)],10)
for i in range(6):
    a=2*pi*i/6;c,s=cos(a),sin(a);pts=[(.06,.36),(.17,.40),(.27,.28),(.33,.06),(.345,-.15)]
    for j,(q,w) in enumerate(zip(pts[:-1],pts[1:])): p.rod(W2 if (i+j)%2 else '#D6F2FB',(q[0]*c,q[0]*s,q[1]),(w[0]*c,w[0]*s,w[1]),.030+.004*j,.034+.004*j,5,smooth=80)
p.done((0,0,.92))
# ---------------------------------------------------------------- small park things
p=Piece('hydrant');H2='#E23B2E'
p.lathe(H2,[(.17,-.05,0),(.17,.05,0),(.125,.07,0),(.12,.40,0),(.155,.41,0),(.155,.46,0),(.13,.47,0),(.12,.53,0),(.07,.59,0),(0,.61,0)],14,smooth=45);p.rod(GOLD,(0,0,.59),(0,0,.66),.036,seg=6)
for sg in(-1,1): p.rod(H2,(sg*.10,0,.30),(sg*.185,0,.30),.055,seg=10);p.rod(GOLD,(sg*.18,0,.30),(sg*.215,0,.30),.042,seg=6)
p.rod(H2,(0,-.10,.27),(0,-.185,.27),.070,seg=12);p.rod(CREAM,(0,-.18,.27),(0,-.215,.27),.054,seg=10);p.done()
p=Piece('bench')
for z,yy,ro in((.30,-.11,0),(.30,.0,0),(.30,.11,0),(.44,.185,72),(.57,.225,72)): p.box(WOOD2,(0,yy,z),(1.05,.095,.040),(ro,0,0),.010,1)
for sg in(-1,1):
    p.box(TEAL,(sg*.40,-.10,.12),(.055,.055,.34),bevel=.008,seg=1);p.box(TEAL,(sg*.40,.17,.30),(.055,.055,.70),(-14,0,0),.008,1);p.box(TEAL,(sg*.40,.03,.265),(.055,.34,.045),bevel=.008,seg=1)
p.done()
p=Piece('sign');p.box(WOODD,(0,.02,.22),(.08,.07,.90),bevel=.012,seg=1);p.plate(WOOD2,[(-.32,.40),(.18,.40),(.36,.54),(.18,.68),(-.32,.68)],-.045,.0,bevel=.012);pawOn(p,'#8A3E1E',.105,(-.06,.55),-.062,-.03);tufts(p,[(-.07,-.03),(.08,.0)]);p.done()
p=Piece('fence')                                        # one length of low fence, 1.0 wide, follows the ground
for i in range(5):
    x=(i-2)*.2;z=sag(x);p.plate(CREAM,[(x-.055,z-.06),(x+.055,z-.06),(x+.055,z+.33),(x,z+.41),(x-.055,z+.33)],-.022,.022,bevel=.007)
for z in(.10,.25): p.box('#EBD9B4',(0,.036,z-.012),(1.01,.03,.055),bevel=0)
p.done()
p=Piece('light')                                        # one of the 13 along the path: a tall flower with its bud shut. lightOn opens round the bud
p.lathe(TEAL,[(.135,-.12,0),(.135,.05,0),(.06,.11,0),(.034,.16,0),(.030,1.02,0),(.06,1.08,0)],8,smooth=45)
for sg in(-1,1): p.ball('#3FAF5F',(sg*.135,0,.50+.09*sg),(.150,.060,.030),7,4,rot=(0,-sg*32,0))
p.lathe(ORANGE,[(.05,1.05,0),(.125,1.13,0),(.140,1.22,0),(.09,1.33,0),(.0,1.41,0)],9,smooth=70)
for i in range(4):
    a=2*pi*i/4+.4;p.ball('#2F9E57',(.085*cos(a),.085*sin(a),1.115),(.075,.035,.095),6,4,rot=(0,0,math.degrees(a)))
p.done()
p=Piece('lightOn')                                      # eight petals and a warm heart, turned to whoever comes; pivot at the ground like its post, the page grows it
F=Matrix.Translation((0,-.03,1.25))@Matrix.Rotation(radians(62),4,'X')
for i in range(8):
    a=2*pi*i/8;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=6,v_segments=4,radius=1);bm.transform(F@Matrix.Rotation(a,4,'Z')@Matrix.Translation((.235,0,.02*(i%2)))@Matrix.Rotation(radians(-14),4,'Y')@Matrix.Diagonal((.165,.098,.030,1)));p.add(bm,CREAM if i%2 else '#FBC9D8',smooth=80)
bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=10,v_segments=6,radius=1);bm.transform(F@Matrix.Translation((0,0,.06))@Matrix.Diagonal((.150,.150,.115,1)));p.add(bm,GOLD,smooth=80);p.done()
p=Piece('edge')                                         # little paw post at the plaza
p.box(CREAM,(0,0,.13),(.10,.10,.50),bevel=.012,seg=1);p.box(ORANGE,(0,0,.30),(.112,.112,.06),bevel=0);p.plate(TEAL,[(.135*cos(2*pi*i/14),.50+.135*sin(2*pi*i/14)) for i in range(14)],-.035,.035,bevel=0);pawOn(p,CREAM,.085,(0,.508),-.048,-.03);p.done()
p=Piece('lamp');p.lathe(TEAL,[(.13,-.05,0),(.13,.05,0),(.06,.12,0),(.038,.18,0),(.034,1.02,0),(.075,1.07,0),(.10,1.10,0)],10,smooth=45)       # by day a plain cream globe
p.ball('#FFF1C9',(0,0,1.235),(.165,.165,.165),13,8);p.lathe(TEAL,[(.125,1.345,0),(.105,1.395,0),(.03,1.43,0),(0,1.475,0)],12);p.ball(GOLD,(0,0,.60),(.05,.05,.03),10,5);p.done()
# ---------------------------------------------------------------- trees, bushes, flowers, grass, stones
def trunk(p,h,r,col='#8A5638',forks=()):
    p.lathe(col,[(r*1.9,-.10,0),(r*1.35,.03,0),(r,.16,0),(r*.86,h,0)],10,.012,5)
    for a,b,q in forks: p.rod(col,a,b,q,q*.65,7)
p=Piece('tree');trunk(p,.62,.085,forks=[((0,0,.38),(.22,-.05,.68),.045)])
G0,G1,G2=LEAF;puffs(p,[(G0,(0,0,.98),(.50,.48,.42)),(G0,(-.32,-.06,.80),(.30,.29,.26)),(G0,(.33,.02,.84),(.32,.31,.28)),(G1,(-.20,-.12,1.20),(.34,.33,.30)),(G1,(.20,.06,1.22),(.34,.33,.30)),(G2,(-.02,-.03,1.42),(.29,.28,.24)),(G0,(.02,.28,.86),(.32,.26,.28)),(G0,(.03,-.31,.86),(.30,.24,.26))],11,8);p.done()
p=Piece('treeB');trunk(p,.42,.060,'#96603F');puffs(p,[(G1,(0,0,.62),(.33,.32,.30)),(G1,(-.19,-.04,.52),(.20,.20,.18)),(G1,(.19,.03,.54),(.21,.21,.19)),(G2,(.02,-.02,.84),(.23,.22,.20))],12,8)
p.done();p=Piece('treeBTop')                       # the apples: they fall when the tree is touched and grow back
for x,y,z in((-.14,-.29,.60),(.15,-.28,.70),(.03,-.30,.49),(.31,-.14,.55),(-.31,-.12,.52),(-.05,-.20,.92),(.15,.30,.62),(-.18,.27,.64)): p.ball(RED,(x,y,z),.042,6,4)
p.done()
p=Piece('blossom');P0,P1,P2='#EF8FB1','#F6A8C3','#F9B5CC';trunk(p,.72,.13,'#7A4B3A',[((0,0,.48),(-.38,-.06,.98),.075),((0,0,.52),(.40,.02,1.02),.075)])
puffs(p,[(P0,(0,0,1.36),(.62,.58,.46)),(P0,(-.56,-.06,1.12),(.40,.38,.32)),(P0,(.58,.02,1.16),(.40,.39,.33)),(P1,(-.34,-.16,1.58),(.42,.40,.35)),(P1,(.34,-.08,1.62),(.42,.40,.35)),(P0,(.05,.38,1.22),(.44,.34,.36)),(P0,(.05,-.40,1.20),(.42,.30,.32)),(P2,(0,-.02,1.88),(.38,.36,.29)),(P1,(.72,.0,1.42),(.24,.24,.21)),(P1,(-.72,-.04,1.38),(.24,.24,.21))],12,8)
for x,y,z,r in((-.30,-.56,1.62,.07),(.18,-.68,1.25,.075),(.44,-.46,1.58,.07),(-.58,-.44,1.18,.065),(.02,-.40,1.92,.06),(.80,-.32,1.22,.06)): flower(p,x,y,z,r,CREAM,'#E8588A',5,(1.35,.5*x))
p.done()
p=Piece('heap');puffs(p,[('#34A35A',(0,0,.13),(.30,.27,.25)),('#34A35A',(-.27,-.02,.08),(.20,.20,.17)),('#49B563',(.25,-.03,.10),(.22,.21,.19)),('#49B563',(-.06,-.05,.27),(.19,.18,.15))],11,7)
for x,y,z in((-.13,-.24,.17),(.11,-.26,.12),(.30,-.22,.16),(-.31,-.18,.10),(.02,-.18,.36)): p.ball(CREAM,(x,y,z),(.036,.030,.036),7,5)
p.done()
SPOT=[(0,0,.24,.115),(-.23,-.08,.19,.095),(.22,-.10,.20,.100),(-.10,.17,.21,.095),(.12,.13,.17,.095)]
p=Piece('flowers')                                        # stems, leaves and closed buds on a low green cushion
p.ball('#49B563',(0,-.01,-.02),(.33,.30,.095),12,5)
for i,(x,y,z,r) in enumerate(SPOT):
    p.rod('#2F9E57',(x*.85,y*.85,-.04),(x,y,z*.62),.013,seg=4);p.ball(('#F6A5C0','#FBF3E2','#A98BE0')[i%3],(x,y,z*.66),(.034,.034,.050),6,3)
    for sg in(-1,1): p.ball('#3FAF5F',(x*.9+sg*.055,y*.9,.045),(.060,.026,.018),5,3,rot=(0,-sg*28,i*50))
p.done()
for nm,cs in(('flowersOn',(RED,CREAM,PINK,PURPLE,CREAM,'#F07A45')),):      # the open heads, same places; pivot on the ground: grow it from .25 to 1
    p=Piece(nm)
    for i,(x,y,z,r) in enumerate(SPOT): flower(p,x,y,z*.80+.02,r,cs[i],GOLD if cs[i]!=GOLD else CREAM,5,(.45-y*1.2,x*1.6))
    p.done()
p=Piece('grass')
for i in range(5):
    a=-1+i*.5;p.rod('#5DB44F' if i%2 else '#4AA54A',(a*.055,(i%2)*.02,-.03),(a*.13,(i%2)*.05-.02,.17-.045*abs(a)),.024,.003,4,smooth=80)
p.done()
p=Piece('stone');p.ball('#C2BBCF',(0,0,.03),(.19,.15,.12),9,6);p.ball('#D5CFDF',(.17,-.05,.01),(.10,.09,.075),8,5);p.done()
# ---------------------------------------------------------------- pond, its shape follows the planet; the duck floats by itself
p=Piece('pond');bl=lambda t:1+.07*cos(3*t+.6)+.05*cos(5*t);bm=bmesh.new()
bm.free()
for i in range(15):
    t=2*pi*(i+.3*(i%2))/15;r=1.02*(1+.015*cos(3*t));k=.095+.030*((i*7)%4)/3;p.ball(('#C2BBCF','#D5CFDF','#B1A9C2')[i%3],(r*cos(t),r*sin(t),sag(r)+.015),(k,k*.85,k*.62),8,5,rot=(0,0,i*40))
for x,y,r in((-.42,.24,.13),(-.20,.36,.09),(.46,-.24,.12)):
    q=[(0,0)]+[(r*cos(.35+5.6*i/11),r*sin(.35+5.6*i/11)) for i in range(12)];bm=bmesh.new();f=bm.faces.new([bm.verts.new((x+a,y+b,.045+sag(math.hypot(x+a,y+b)))) for a,b in q]);p.add(bm,'#3FAF5F')
p.lathe('#74CBEA',[(0,.034,0),(.5,.034+sag(.5),0),(.93,.034+sag(.93),0)],24)      # still water over the page's own pool, which has streaks in the colour of the ground
flower(p,-.40,.25,.075,.085,PINK2,GOLD,6)
for x,y,hh in((.72,.60,.46),(.80,.52,.38),(.64,.66,.34)): p.rod('#2F9E57',(x,y,-.06),(x+.02,y,hh),.012,seg=4);p.rod(WOODD,(x+.018,y,hh-.03),(x+.024,y,hh+.09),.026,seg=6)
p.done()
p=Piece('duck')                                         # pivot at the water line, looks to the front
p.ball('#FFFDF6',(0,.02,.055),(.115,.155,.090),12,8);p.rod('#FFFDF6',(0,.13,.09),(0,.215,.155),.050,.012,7);p.ball('#FFFDF6',(0,-.115,.205),(.078,.080,.078),11,8);p.ball(ORANGE,(0,-.200,.190),(.040,.050,.020),8,5)
for sg in(-1,1): p.ball('#EFE6D2',(sg*.100,.045,.070),(.022,.085,.042),8,5,rot=(12,0,0));p.ball(INK,(sg*.050,-.170,.228),.0135,6,4)
p.rod('#FFFDF6',(0,-.07,.09),(0,-.105,.18),.066,.058,9);p.done()
# ---------------------------------------------------------------- toys
p=Piece('toyA');p.ball('#D9E84A',(0,0,.085),.085,12,8)                # rests on the ground, rolls about its middle (height .085)
for sg in(-1,1):                                          # the two seams
    pts=[]
    for i in range(13):
        t=2*pi*i/12;v=Vector((sg*(.62+.22*cos(2*t)),.62*cos(t),.75*sin(t)));v=v.normalized()*.0855;pts.append((v.x,v.y,v.z+.085))
    for a,b in zip(pts[:-1],pts[1:]): p.rod(CREAM,a,b,.0065,seg=3,smooth=80)
p.done(k=1.65)
p=Piece('toyB');p.rod(CREAM,(-.11,0,.045),(.11,0,.045),.034,seg=8)
for sx in(-1,1):
    for sy in(-1,1): p.ball(CREAM,(sx*.125,sy*.036,.046),.046,9,6)
p.done(k=1.55)
p=Piece('toyC');p.lathe(PURPLE,[(0,.050,0),(.10,.050,0),(.155,.042,0),(.178,.018,0),(.176,.0,0),(.160,.004,0)],20,smooth=60);p.lathe(CREAM,[(.085,.0545,0),(.112,.0545,0)],18);p.done(k=1.3)
p=Piece('bowl');p.lathe(TEAL,[(.175,-.02,0),(.165,.045,0),(.140,.105,0),(.122,.105,0),(.112,.080,0)],18,smooth=50);p.lathe(WATER,[(0,.086,0),(.116,.086,0)],18);pawOn(p,CREAM,.042,(0,.045),-.174,-.150);p.done()
# ---------------------------------------------------------------- bunting for the end: a pole, and a string of flags that opens from the top
BW=1.50
p=Piece('buntPole');p.lathe(CREAM,[(.075,-.05,0),(.07,.03,0),(.030,.06,0),(.026,1.30,0)],8,smooth=50);p.ball(ORANGE,(0,0,1.33),.055,9,6);p.done()
p=Piece('bunting')                                      # pivot in the middle between two poles, place it at height 1.27 (sink -1.27) and let it grow from nothing
dz=lambda x:-.17*(1-(x/(BW/2))**2)
for i in range(8):
    a,b=-BW/2+BW*i/8,-BW/2+BW*(i+1)/8;p.rod(INK,(a,0,dz(a)),(b,0,dz(b)),.008,seg=4)
for i,cw in enumerate((ORANGE,CREAM,TEAL,PINK,GOLD,PURPLE,RED)):
    x=(i-3)*.200;z=dz(x);p.plate(cw,[(x-.085,z),(x+.085,z),(x,z-.21)],-.007,.007,bevel=0)
p.done()
# ---------------------------------------------------------------- air: half a butterfly (hinge at the body, place it twice, once mirrored), a cloud
p=Piece('wing');bm=bmesh.new()
for o,cw in(([(0,.0),(.02,-.05),(.09,-.075),(.115,-.035),(.075,.01)],'#F07A45'),([(0,.005),(.07,.015),(.085,.055),(.045,.080),(.008,.045)],GOLD)):
    bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,y,0)) for x,y in o]);r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,.005));p.add(bm,cw)
p.box(INK,(0,0,.003),(.010,.10,.012),bevel=0);p.done()
p=Piece('cloud');C='#FFFFFF';puffs(p,[(C,(0,0,0),(.62,.34,.34)),(C,(-.58,0,-.10),(.40,.27,.23)),(C,(.60,0,-.08),(.44,.28,.25)),(C,(-.24,0,.20),(.36,.29,.28)),(C,(.27,0,.24),(.32,.27,.25)),(C,(-.92,0,-.17),(.22,.18,.14)),(C,(.98,0,-.16),(.24,.19,.15))],11,7);p.done()
# ---------------------------------------------------------------- out
for o in bpy.context.scene.objects: o.select_set(o in OUT)
m=bpy.data.materials.new('flat')
for o in OUT: o.data.materials.clear();o.data.materials.append(m)
bpy.ops.export_scene.gltf(filepath=H+'/world-raw.glb',export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_texcoords=False,export_normals=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT')
print('total',sum(len(o.data.polygons) for o in OUT),'raw KB',os.path.getsize(H+'/world-raw.glb')//1024)

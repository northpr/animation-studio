"""Blender --background --factory-startup --python props.py : the envelope and its note, the same in every theme (world-raw.glb here),
as flat vertex colours (alpha 0 = lights up). Blender axes: front is -Y, up is Z, dog units (Niji stands 0.6 tall)."""
import bpy,bmesh,math,os,sys
from math import sin,cos,pi,radians
from mathutils import Matrix,Vector,Euler
H=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]
CREAM,INK='#FBF3E2','#1D1726'
class Piece:
    """collects parts, ends as one mesh with colours"""
    def __init__(s,name): s.name=name;s.bm=bmesh.new();s.col=s.bm.loops.layers.float_color.new('Col')
    def add(s,bm,color,m=None,glow=False,smooth=35):
        """smooth: edges flatter than this many degrees are smooth"""
        if m is not None: bm.transform(m)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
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
        return s.add(bm,color,None,False,smooth)
    def done(s):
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
# ---------------------------------------------------------------- envelope: body, flap (hinge at its origin), note
W,Q=.46,.30
p=Piece('envBody');p.box('#FFF6E0',(0,0,0),(W,.026,Q),bevel=.008,seg=1)
for sg in(-1,1): p.rod(INK,(sg*(W/2-.012),-.0135,-Q/2+.012),(sg*.02,-.0135,-.005),.0042,seg=5)
p.done()
p=Piece('envFlap');p.plate('#F4DFB4',[(-W/2+.006,0),(0,-.185),(W/2-.006,0)],-.024,-.013,bevel=.003)
for sg in(-1,1): p.rod(INK,(sg*(W/2-.012),-.0245,-.004),(0,-.0245,-.180),.0045,seg=5)
p.plate('#D8302A',heart(.052,20,(0,-.160)),-.036,-.020,bevel=.004);p.done()
p=Piece('note');p.box('#FFFDF6',(0,0,0),(W*.9,.010,Q*1.02),bevel=.004,seg=1);p.plate('#E0342C',heart(.095,30,(0,-.004)),-.020,.018,bevel=.004);p.done()
m=bpy.data.materials.new('flat')
for o in OUT: o.data.materials.clear();o.data.materials.append(m)
for o in bpy.context.scene.objects: o.select_set(o in OUT)
bpy.ops.export_scene.gltf(filepath=H+'/world-raw.glb',export_format='GLB',use_selection=True,export_yup=True,export_animations=False,export_texcoords=False,export_normals=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT');print('raw KB',os.path.getsize(H+'/world-raw.glb')//1024)

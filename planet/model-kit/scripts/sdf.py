"""Small signed distance toolkit (numpy only). Dog space: x forward, y to the dog's left, z up."""
import numpy as np
A=lambda *v: np.array(v,dtype=np.float32)
def length(v): return np.sqrt((v*v).sum(-1))
def smin(a,b,k):
    k=np.maximum(k,1e-6); h=np.maximum(k-np.abs(a-b),0)/k
    return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def sstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cone(p,a,b,ra,rb):
    """rounded cone from a to b (cheap version: radius follows the projection)"""
    a=A(*a);b=A(*b);ab=b-a;t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1)
    return length(p-a-t[...,None]*ab)-(ra+(rb-ra)*t)
def ell(p,c,r,rot=0.,yaw=0.):
    """ellipsoid; rot pitches it nose up (degrees), yaw turns it to the left"""
    q=p-A(*c)
    if yaw:
        s,co=np.sin(np.radians(yaw)),np.cos(np.radians(yaw))
        q=np.stack([co*q[...,0]+s*q[...,1],-s*q[...,0]+co*q[...,1],q[...,2]],-1)
    if rot:
        s,co=np.sin(np.radians(rot)),np.cos(np.radians(rot))
        q=np.stack([co*q[...,0]+s*q[...,2],q[...,1],-s*q[...,0]+co*q[...,2]],-1)
    r=A(*r);k0=length(q/r);k1=length(q/(r*r))
    return k0*(k0-1)/np.maximum(k1,1e-6)
def poly2(x,z,pts):
    """exact 2D signed distance to a closed polygon"""
    pts=np.asarray(pts,np.float32);n=len(pts);d=np.full(x.shape,1e9,np.float32);s=np.ones(x.shape,np.float32)
    for i in range(n):
        a=pts[i];b=pts[i-1];e=b-a;wx=x-a[0];wz=z-a[1]
        t=np.clip((wx*e[0]+wz*e[1])/(e@e),0,1);bx=wx-e[0]*t;bz=wz-e[1]*t
        d=np.minimum(d,bx*bx+bz*bz)
        c1=z>=a[1];c2=z<b[1];c3=e[0]*wz>e[1]*wx
        s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def line2(x,z,pts):
    """distance to an open polyline"""
    d=np.full(x.shape,1e9,np.float32)
    for a,b in zip(pts[:-1],pts[1:]):
        a=A(*a);b=A(*b);e=b-a;t=np.clip(((x-a[0])*e[0]+(z-a[1])*e[1])/max(e@e,1e-12),0,1)
        d=np.minimum(d,np.hypot(x-a[0]-e[0]*t,z-a[1]-e[1]*t))
    return d
def curve(pts,n=8,closed=False):
    """Catmull-Rom through the points, so hand-typed outlines come out round"""
    P=np.asarray(pts,float);m=len(P);out=[]
    g=(lambda i:P[i%m]) if closed else (lambda i:P[min(max(i,0),m-1)])
    for i in range(m if closed else m-1):
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.arange(n)/n:
            out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out)

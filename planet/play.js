// What a pet does of its own. A way: points on the ground, bent clear of things and dogs, with a speed for every bend. The pet runs it from end to end.
import * as THREE from 'three'
import {R,V,flat,gap} from './world.js'
const GAP=.06,clampQ=x=>Math.min(1.5,Math.max(1,x))
const left=(n,f)=>V().crossVectors(n,f)
// from: where it stands, a list of places to pass, all unit vectors. stay: circles {n,r} to keep clear of (r already holds both sizes)
export function plan(list,stay,{top=5.2,grip=15,start=11,stop=9,longest=5.6,least=0}={}){
  const cr=new THREE.CatmullRomCurve3(list.map(n=>n.clone().multiplyScalar(R)),false,'centripetal'),N=Math.max(24,Math.round(cr.getLength()/GAP)),p=cr.getSpacedPoints(N).map(v=>v.normalize())
  const way={p,stay,top,grip,s:0,v:0,t:0};for(let i=0;i<60;i++)clear(way,1,N-1,i<52);speeds(way,start,stop,longest,least);return way}
const LIM=new THREE.Vector3();function clear(w,a,b,smooth,soft){const p=w.p;for(let i=a;i<b;i++){if(soft)LIM.copy(p[i]);for(const c of w.stay){const d=gap(p[i],c.n);if(d<c.r){const o=flat(p[i].clone().sub(c.n),c.n);p[i].copy(c.n).multiplyScalar(Math.cos(c.r/R)).addScaledVector(o,Math.sin(c.r/R)).normalize()}}
    if(smooth)p[i].multiplyScalar(2).add(p[i-1]).add(p[i+1]).normalize();if(soft)p[i].lerp(LIM,1-Math.min(1,(i-a+1)/12)).normalize()}}
function speeds(w,start,stop,longest,least){const p=w.p,n=p.length,d=w.d=[0],v=w.sp=[],k=w.k=[];for(let i=1;i<n;i++)d.push(d[i-1]+gap(p[i-1],p[i]));w.len=w.len0=d[n-1]
  for(let i=0;i<n;i++){const a=p[Math.max(0,i-3)],b=p[i],c=p[Math.min(n-1,i+3)],u=flat(b.clone().sub(a),b),q=flat(c.clone().sub(b),b);const l=(gap(a,b)+gap(b,c))/2||1;k[i]=i<3||i>n-4?0:Math.atan2(V().crossVectors(u,q).dot(b),u.dot(q))/l;v[i]=Math.min(w.top,Math.max(w.top*.3,Math.sqrt(w.grip/Math.max(.01,Math.abs(k[i])))))}
  v[0]=.6;for(let i=1;i<n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*start*(d[i]-d[i-1])));v[n-1]=.25;for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*stop*(d[i+1]-d[i])))
  let T=0;for(let i=1;i<n;i++)T+=(d[i]-d[i-1])/Math.max(.25,(v[i]+v[i-1])/2);const q=T>longest?T/longest:T<least?T/least:1;if(q!==1)for(let i=0;i<n;i++)v[i]*=q;w.time=T/q}
// one frame further: puts the pet on the way. true when it is at the end. moving: circles that may have come nearer since; only what lies ahead bends
export function follow(w,pet,dt,moving=[]){const n=w.p.length;let i=w.i||0;while(i<n-2&&w.d[i+1]<=w.s)i++;w.i=i
  if(moving.length&&i<n-6){const st=w.stay;w.stay=moving;const e=Math.min(n-1,i+34);for(let q=0;q<3;q++)clear(w,i+2,e,true,true);w.stay=st;for(let q=i+1;q<n;q++)w.d[q]=w.d[q-1]+gap(w.p[q-1],w.p[q]);w.len=w.d[n-1]}
  const f=Math.min(1,(w.s-w.d[i])/Math.max(1e-5,w.d[i+1]-w.d[i])),v=(w.sp[i]+(w.sp[i+1]-w.sp[i])*f)*clampQ(w.len/w.len0);w.v=v;w.t+=dt;w.bend=w.k[i]+(w.k[i+1]-w.k[i])*f;w.s+=v*dt
  pet.n.lerpVectors(w.p[i],w.p[i+1],f).normalize();const j=Math.min(n-1,i+2),h=Math.max(0,i-1),a=w.p[h],b=w.p[j];flat(pet.f.lerp(flat(b.clone().sub(a),pet.n),1-Math.exp(-22*dt)),pet.n);pet.v=v;w.rest=w.len-w.s;return w.s>=w.len-.04}
const spot=(c,f,ahead,side)=>{const x=left(c,f);return c.clone().addScaledVector(f,ahead/R).addScaledVector(x,side/R).normalize()}
// round c (radius r) once and a bit, starting on the side where the pet is, then a figure eight round e, then home
export function wild({from,face,c,r,e,ef,home,homeF,calm,dir=1,turns=1.2}){const list=[from.clone(),spot(from,face,.55,0)],to=flat(from.clone().sub(c),c),N=Math.round((calm?.95:turns)*8)
  for(let i=1;i<=N;i++){const a=dir*i*Math.PI/4;list.push(spot(c,to,Math.cos(a)*r,Math.sin(a)*r))}
  if(!calm&&e)for(const a of[1,2,3,4,5,6,7]){const q=a*Math.PI/4;list.push(spot(e,ef,Math.sin(2*q)*.50,-dir*Math.sin(q)*.95))}
  list.push(spot(home,homeF,-.62,.10),home.clone());return list}
// round the hero in touch with its side: d hero, s the side away from where the pet came from (1 left, -1 right)
export function rubWay({from,d,s,b,home}){const q=(a,x)=>spot(d.n,d.f,a,s*x),z=d.tall/.72;return[from.clone(),q(.52*z+.12,-.42),q(.60*z+.14,.02),q(.36*z,b),q(-.02,b*.94),q(-.36*z,b),q(-.60*z-.08,.06),q(-.48*z-.05,-.46),home.clone()]}

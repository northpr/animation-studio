// What each pet can do when it is tapped (pets.js: trick). On top of the clips every pet has: a few bones, and the whole body turned.
// The body is never let into the ground: the lowest point of the real skin is looked up in every frame and set where it was when the trick began.
import * as THREE from 'three'
import {wear,look,turn} from './face.js'
const M=()=>new THREE.Matrix4(),V=()=>new THREE.Vector3(),PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},bump=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t))
// each: len seconds, clip, at(t,s): yaw, roll, pitch, air (height), look [name, mouth], legs (fu fl hu hl: fore and hind, upper and lower; plus swings forward). s: the side with more room (1 or -1)
export const TRICKS={
 spin:{len:1.35,clip:'happy',sp:1.7,at:(t,s)=>({yaw:s*4*PI*sm(.08,1.2,t),air:.24*Math.abs(Math.sin(PI*clamp((t-.08)/.56,0,2))),look:['happy',.8]})},
 // down on the side with belly and paws to the viewer, a few swings over the back, and up again the same way
 roll:{len:4.0,clip:'idle',wide:1,at:(t,s)=>{const on=sm(.10,.80,t)*(1-sm(3.10,3.80,t)),w=bump(.75,1.05,2.75,3.05,t);return{roll:-s*(1.95*on+.42*w*Math.sin((t-.75)*6.3)),yaw:s*1.48*on,go:on,neck:.62*on,chin:.62*on,turn:-s*.55*on,look:['happy',.9*on],wag:on*.35*Math.sin(t*15),legs:{fu:.10*on+.20*w*Math.sin(t*9),fl:-.55*on,hu:-.10*on-.18*w*Math.sin(t*9+1),hl:-.35*on}}}},
 pretty:{len:2.9,clip:'sit',at:(t,s)=>{const on=bump(.12,.60,2.3,2.8,t);return{pitch:-.40*on+.03*on*Math.sin(t*7),roll:.04*on*Math.sin(t*5),look:['wide',.5*on],tail:.9*on,legs:{fu:.75*on+.16*on*Math.sin(t*11),fl:-1.15*on,hu:-.40*on}}}},
 chase:{len:2.4,clip:'run',sp:1.25,at:(t,s)=>({yaw:s*6*PI*sm(0,2.35,t),out:.18*bump(0,.4,1.9,2.35,t)*s,turn:s*.55*bump(.1,.5,1.8,2.3,t),look:['happy',.6]})},
 hop:{len:1.75,clip:'happy',sp:1.3,at:(t,s)=>{const a=clamp((t-.10)/.55,0,1),b=clamp((t-.80)/.70,0,1);return{air:Math.sin(PI*a)*.24+Math.sin(PI*b)*.42,yaw:s*2*PI*sm(.85,1.45,t),look:['happy',.8]}}},
 bow:{len:2.3,clip:'idle',at:t=>{const on=bump(.10,.45,1.75,2.15,t);return{pitch:.36*on,look:['happy',.7*on],up:.42*on,legs:{fu:.95*on,fl:.10*on,hu:.36*on},wag:on*.5*Math.sin(t*17)}}},
 yawn:{len:4.3,clip:'sit',at:t=>{const y=bump(1.75,2.35,3.15,3.65,t),b=bump(.10,.75,.95,1.55,t);return{lid:Math.max(b,y),mouth:1.2*y,up:.42*y,tilt:.10*y*Math.sin(t*5)}}},
 paw:{len:2.5,clip:'wave',at:t=>({look:[t>.9&&t<1.9?'wink':'happy',.7]})},
 // the quiet one: a paw with open eyes and a closed mouth
 hand:{len:2.5,clip:'wave',at:()=>({look:['rest',0]})},
 shake:{len:1.9,clip:'shake',sp:1.4,at:()=>({})}}
// a few outer points of the skin for every bone, in the bone's own space: enough to know how deep anything reaches
export function skin(d){if(d.skin)return;const B=[];d.g.traverse(m=>{if(!m.isSkinnedMesh||m.material.side===THREE.BackSide)return;const a=m.geometry.attributes,k=m.skeleton.bones,inv=m.skeleton.boneInverses,own=new Map(),v=V();for(let i=0;i<a.position.count;i++){let w=-1,b=0;for(let j=0;j<4;j++){const q=a.skinWeight.getComponent(i,j);if(q>w){w=q;b=a.skinIndex.getComponent(i,j)}}v.fromBufferAttribute(a.position,i).applyMatrix4(m.bindMatrix).applyMatrix4(inv[b]);let l=own.get(b);if(!l)own.set(b,l=[]);l.push(v.x,v.y,v.z)}
  for(const[b,l]of own){const best=new Set();for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){if(!x&&!y&&!z)continue;let q=-1e9,p=0;for(let i=0;i<l.length;i+=3){const s=l[i]*x+l[i+1]*y+l[i+2]*z;if(s>q){q=s;p=i}}best.add(p)}B.push([k[b],[...best].map(p=>V().set(l[p],l[p+1],l[p+2]))])}});d.skin=B}
const A=M(),C=M(),D=M(),I=M(),side=V()
// the lowest point of the pet when its body is turned by that matrix, in the model's own measure
// (soft: a hanging ear carries nobody, its tip may lie out of sight)
export function low(d,body,soft){I.copy(d.g.matrixWorld).invert().premultiply(body);let y=1e9;for(const[b,l]of d.skin){if(soft&&/^ear/.test(b.name))continue;A.multiplyMatrices(I,b.matrixWorld);const e=A.elements;for(const q of l){const h=e[1]*q.x+e[5]*q.y+e[9]*q.z+e[13];if(h<y)y=h}}return y}
// to: a free place beside him for those who lie down; he is back where he was at the end
export function begin(d,name,s=1,to=null){const q=TRICKS[name];skin(d);d.trick={name,from:d.n.clone(),to,t:0,s,q,fast:1,base:null};d.v=0;d.play(d.act[q.clip]?q.clip:'happy',.14,q.sp||1,true)}
// one frame, after clip and look are set. true when it is over
export function tricks(d,dt){const T=d.trick,q=T.q;T.t+=dt*T.fast;if(T.t>=q.len){if(T.to)d.n.copy(T.from);return true}const t=T.t,o=q.at(t,T.s),L=o.legs,edge=sm(0,.12,t)*(1-sm(q.len-.15,q.len,t));side.crossVectors(d.n,d.f)
 const bone=(n,axis,a)=>{const b=d.g.getObjectByName(n);if(!b||!a)return;const c=b.quaternion.clone();d.undo.push(()=>b.quaternion.copy(c));turn(b,axis,a);b.updateMatrixWorld(true)}
 d.g.updateMatrixWorld(true)
 if(L)for(const x of['L','R']){bone('f_upper'+x,side,-(L.fu||0));bone('f_lower'+x,side,-(L.fl||0));bone('h_upper'+x,side,-(L.hu||0));bone('h_lower'+x,side,-(L.hl||0))}
 if(T.to){d.n.lerpVectors(T.from,T.to,o.go||0).normalize();d.f.addScaledVector(d.n,-d.f.dot(d.n)).normalize()}
 if(o.neck){bone('neck',side,o.neck);bone('head',side,o.chin)}
 if(o.tail)bone('tail1',side,o.tail);if(o.wag)bone('tail1',d.n,o.wag);if(o.turn)bone('head',d.n,o.turn)
 if(o.lid!==undefined)wear(d,{...look('rest'),eL:1-o.lid,eR:1-o.lid,up:o.up,roll:o.tilt},o.mouth,1,false)
 else if(o.look)wear(d,{...look(o.look[0],T.s),up:o.up||0,side:0},o.look[1],edge,false)
 d.g.updateMatrixWorld(true)
 const h=d.high*.48;C.makeRotationY(o.yaw||0).multiply(D.makeTranslation(o.out||0,h,0)).multiply(D.makeRotationX(o.pitch||0)).multiply(D.makeRotationZ(o.roll||0)).multiply(D.makeTranslation(0,-h,0))
 const y=low(d,C,q.wide);T.base??=y;T.low=y;const lift=T.lift=T.base-y+(o.air||0);d.g.matrix.multiply(D.makeTranslation(0,lift,0)).multiply(C);d.g.matrixWorldNeedsUpdate=true;return false}

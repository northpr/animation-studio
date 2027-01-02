// A living face on top of whatever clip plays: mouth, eyes, ears, tongue, head. Works on the bones every pet has (head, jaw, tongue1/2, eyeL/R, arcL/R, ear1L/R).
// Nothing is stored in the bones: what is set here is taken back by d.undo before the next frame, as the clips write a bone only when its value changes.
import * as THREE from 'three'
const Q=new THREE.Quaternion(),P=new THREE.Quaternion(),I=new THREE.Quaternion(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),U=V(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
// e: eyes left and right, 0 shut (the little arc) .. 1 as made .. 1.2 wide. ear: lifted by so much (radians). open: mouth when he does not speak. tongue: length. up, side: chin and look (radians). big faces only for a picture
export const LOOKS={
 happy:s=>({eL:0,eR:0,ear:[.12,.12],open:.75}),
 wide:s=>({eL:1.36,eR:1.36,ear:[.42,.42],up:.05,open:.45}),
 wink:s=>({[s>0?'eL':'eR']:0,ear:s>0?[.05,.18]:[.18,.05],open:.6}),
 ear:s=>({ear:s>0?[.75,0]:[0,.75],eL:1.06,eR:1.06}),
 tongue:s=>({tongue:1.45,open:.8,eL:s>0?0:1,eR:s>0?1:0}),
 proud:s=>({up:.24,ear:[.10,.10],eL:0,eR:0,open:0}),
 think:s=>({side:.34*s,up:.12,ear:s>0?[.30,0]:[0,.30],open:0})}
// a whole state from its name. rest: nothing
export const look=(n,s=1)=>{const l=n==='rest'?{}:LOOKS[n](s),o={...REST,...l,earL:l.ear?.[0]||0,earR:l.ear?.[1]||0};delete o.ear;return o}
const KEYS=['eL','eR','earL','earR','open','tongue','up','side','roll'],REST={eL:1,eR:1,earL:0,earR:0,open:0,tongue:1,up:0,side:0,roll:0},R=Math.random
export const turn=(b,axis,a)=>{b.parent.getWorldQuaternion(P);I.copy(P).invert();Q.setFromAxisAngle(axis,a);b.quaternion.premultiply(I.multiply(Q).multiply(P))}
const bones=d=>d.fb||=(()=>{const g=n=>d.g.getObjectByName(n),b={head:g('head'),jaw:g('jaw'),t1:g('tongue1'),t2:g('tongue2'),eye:[g('eyeL'),g('eyeR')],arc:[g('arcL'),g('arcR')],ear:[g('ear1L'),g('ear1R')]}
  // the middle of all head positions of the sitting clip: from there the head is moved here, so that its own tilt and ours do not add up
  const k=d.act.sit?.getClip().tracks.find(t=>t.name==='head.quaternion');if(k){const s=[0,0,0,0],v=k.values;for(let i=0;i<v.length;i+=4){const z=v[i]*v[0]+v[i+1]*v[1]+v[i+2]*v[2]+v[i+3]*v[3]<0?-1:1;for(let j=0;j<4;j++)s[j]+=z*v[i+j]}b.mid=new THREE.Quaternion(...s).normalize()}
  // the mouth is shut where any of the clips has it shut the most
  b.shut=9;for(const c of Object.values(d.act)){const j=c.getClip().tracks.find(t=>t.name==='jaw.quaternion');if(j)for(let i=0;i<j.values.length;i+=4)b.shut=Math.min(b.shut,2*Math.atan2(j.values[i],j.values[i+3]))}if(b.shut>1)b.shut=-.05
  return b})()
// puts one state into the bones. mouth: 0 shut .. 1 wide open, null leaves the clip's own
// middle: from the middle of the sitting clip's head positions, else on top of whatever the clip does
export function wear(d,v,mouth,k=1,middle=true){const b=bones(d),n=d.n,f=d.f,keep=(o,p)=>{const c=o[p].clone();d.undo.push(()=>o[p].copy(c))},side=V().crossVectors(n,f)
  if(v){keep(b.head,'quaternion');if(b.mid&&middle)b.head.quaternion.slerp(b.mid,.85*k);d.g.updateMatrixWorld(true);if(v.roll)turn(b.head,f,v.roll*k);if(v.up)turn(b.head,side,-v.up*k);if(v.side)turn(b.head,n,v.side*k);d.g.updateMatrixWorld(true)
   for(const i of[0,1]){const e=b.ear[i],a=[v.earL,v.earR][i]*k;if(!e||a<.01)continue;keep(e,'quaternion');const tip=e.children[0]?e.children[0].getWorldPosition(V()).sub(e.getWorldPosition(V())):V(),hangs=tip.dot(n)<0,out=e.getWorldPosition(V()).sub(b.head.getWorldPosition(V())).dot(side)>0?1:-1
     // a hanging ear swings out and up, a standing one leans out a little
     turn(e,f,(hangs?-1:.35)*out*a*-1)}
   for(const i of[0,1]){const e=b.eye[i],c=b.arc[i];if(!e||!c)continue;keep(e,'scale');keep(c,'scale');const o=mix(1,[v.eL,v.eR][i],k),lid=1-o;e.getWorldQuaternion(P).invert();U.copy(n).applyQuaternion(P);const z=Math.max(.02,1-lid/.62)
     if(lid<=0)e.scale.setScalar(o);else if(z<=.02)e.scale.setScalar(.02);else e.scale.set(mix(1,z,U.x**2),mix(1,z,U.y**2),mix(1,z,U.z**2));const a=clamp((lid-.55)/.45,0,1);c.scale.setScalar(a>0?Math.max(.4,a**.3):.0001)}}
  if(mouth!==null&&b.jaw){keep(b.jaw,'quaternion');keep(b.t1,'scale');b.jaw.quaternion.identity();b.jaw.rotateX(b.shut-.07*(1-sm(0,.3,mouth))+.44*mouth);const t=sm(.10,.42,mouth)*(v?mix(1,v.tongue,k):1);b.t1.scale.set(Math.min(1,t)||.02,Math.min(1,t)||.02,Math.max(.02,t))}}
// the life of a face while somebody talks: looks that fit or by chance, never the same twice running; a tilt of the head now and then; blinks. calm: mouth and blinks only
// soft: no faces at all, only blinks and now and then a small tilt of the head
export function alive(calm,soft){const X={log:[],force:null,on:false};let v={...REST},look=null,t=0,len=0,gap=.8,last='',tilt=0,tT=0,tGap=1+R()*1.5,lastTilt=0,bl=1.5+R()*2,ask=null
  const begin=n=>{const s=R()<.5?-1:1,l=LOOKS[n](s);look={...REST,...l,earL:l.ear?.[0]||0,earR:l.ear?.[1]||0};delete look.ear;t=0;len=1+R()*1.5;last=n;X.log.push(n)}
  return Object.assign(X,{start(){v={...REST};look=null;ask=null;gap=.5+R()*.8;last='';tilt=0;tT=0;tGap=.8+R()*1.6;X.log=[];X.tilts=[];X.on=true},wants(n){ask=n},
   step(d,dt,mouth){const to={...REST};let speaks=mouth>.04
    if(X.force){const l=LOOKS[X.force](X.sideOf||1);Object.assign(to,l,{earL:l.ear?.[0]||0,earR:l.ear?.[1]||0,roll:X.rollOf||0})}
    else if(!calm){t+=dt;if(look){Object.assign(to,look);if(t>len){look=null;gap=.35+R()*1.3;t=0}}else if(!soft&&((gap-=dt)<0||ask&&ask!==last)){let n=ask&&ask!==last?ask:null;ask=null;while(!n||n===last)n=Object.keys(LOOKS)[R()*7|0];begin(n)}
     if(tilt){if((tT-=dt)<0){tilt=0;tGap=1.5+R()*2.5}}else if((tGap-=dt)<0){let a;do a=(R()<.5?-1:1)*(8+R()*8);while(Math.abs(a-lastTilt)<1);lastTilt=a;tilt=a*(soft?.5:1)*Math.PI/180;tT=.7+R()*1.6;X.tilts.push(+a.toFixed(1))}to.roll=tilt}
    const e=1-Math.exp(-dt*9);for(const q of KEYS)v[q]=mix(v[q],to[q],q==='roll'?1-Math.exp(-dt*6):q[0]==='e'&&q[1]!=='a'?1-Math.exp(-dt*16):e)
    bl-=dt;let w=v;if(bl<.16){const u=1-Math.sin(Math.PI*clamp(bl/.16,0,1));w={...v,eL:Math.min(v.eL,u),eR:Math.min(v.eR,u)};if(bl<0)bl=1.8+R()*3.4}
    X.v=v;wear(d,w,Math.max(mouth,speaks?0:v.open*(X.idle=mix(X.idle||0,speaks?0:1,1-Math.exp(-dt*4)))))}})}

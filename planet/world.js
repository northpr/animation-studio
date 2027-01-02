// The planet: ground, sky, things on it, prints, bits that fly or fall. It knows no story and no theme: colours, pieces and places come from themes/<name>.js.
import * as THREE from 'three'
import {toonMaterial,lineMaterial,LIGHT} from './toon.js'
export const R=5,V=(...a)=>new THREE.Vector3(...a)
export const rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(11)
// the path is a great circle: t runs along it, s is the angle to its left
export const E1=V(0,1,0),E2=V(0,0,-1),AX=V(-1,0,0)
export const at=(t,s=0)=>V().addScaledVector(E1,Math.cos(t)*Math.cos(s)).addScaledVector(E2,Math.sin(t)*Math.cos(s)).addScaledVector(AX,Math.sin(s))
export const along=(t)=>V().addScaledVector(E1,-Math.sin(t)).addScaledVector(E2,Math.cos(t))
export const flat=(v,n)=>v.addScaledVector(n,-v.dot(n)).normalize()
export const turn=(f,n,a)=>f.clone().applyAxisAngle(n,a)
export function basis(n,f,h=0,m=new THREE.Matrix4()){const x=V().crossVectors(n,f);m.makeBasis(x,n,f);return m.setPosition(n.x*(R+h),n.y*(R+h),n.z*(R+h))}
export const gap=(a,b)=>Math.acos(Math.min(1,Math.max(-1,a.dot(b))))*R
export const MARK={start:at(0),slotSide:at(.035,-.055),host:at(3.05,.045),hero:at(3.03,-.075),pal:at(3.06,.20),keeper:at(3.05,-.215),post:at(.05,.15),behind:at(3.30,-.31),house:at(3.43)}
const T={uT:{value:0}}
// ------------------------------------------------ shallow water one can walk in: a stream that winds once round the planet, pools and puddles.
// The same few lines here and in the ground shader, so what is wet to the eye is wet to the paw. A theme without `stream` has none of it.
// stream: {at:t where it crosses the path, lean: how far it leans along the path, half: half its width, bend:[[waves, size, shift]...], pools:[[t,s,radius]...]} all angles
let WET=null;export const RINGS=8,rings=Array.from({length:RINGS},()=>new THREE.Vector4(0,0,0,-9));let ringI=0
export function setWater(g){if(!g){WET=null;return}const P=at(g.at),D=AX.clone().multiplyScalar(Math.cos(g.lean)).addScaledVector(along(g.at),Math.sin(g.lean)).normalize();WET={...g,P,D,N:V().crossVectors(P,D).normalize(),pool:g.pools.map(([t,s,r])=>[at(t,s),r])}}
const streamAt=n=>{const u=Math.atan2(n.dot(WET.D),n.dot(WET.P));let b=0;for(const[k,a,f]of WET.bend)b+=a*Math.sin(k*u+f);return Math.abs(Math.asin(Math.min(1,Math.max(-1,n.dot(WET.N))))-b)-WET.half}
// how far inside the water a point is, in units; below 0: how far it still is to the edge. only: 'stream' leaves the pools out
export const wet=(n,only)=>{if(!WET)return -99;let w=streamAt(n);if(!only)for(const[c,r]of WET.pool)w=Math.min(w,Math.acos(Math.min(1,n.dot(c)))-r);return -w*R}
// the middle of the stream next to n
export const bank=(n,side,far)=>{const m=n.clone(),e=(x)=>{const u=Math.atan2(x.dot(WET.D),x.dot(WET.P));let b=0;for(const[k,a,f]of WET.bend)b+=a*Math.sin(k*u+f);return Math.asin(x.dot(WET.N))-b};const x=side||Math.sign(e(m))||1,to=x*(WET.half+far);for(let i=0;i<6;i++)m.addScaledVector(WET.N,to-e(m)).normalize();return m}
export const ripple=n=>{rings[ringI++%RINGS].set(n.x,n.y,n.z,T.uT.value)}
// ------------------------------------------------ ground
const GROUND={vertexShader:'varying vec3 vP,vN;void main(){vP=normalize(position);vN=normalize(normalMatrix*vP);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vP,vN;uniform vec3 uL,uTop,uTop2,uPath,uEdge,uDark,uWater,E1,E2,AX,uHome,uStart,uPool;
 #ifdef STREAM
 uniform vec3 SP,SD,SN,uShallow;uniform vec4 uPools[STREAM],uRings[RINGS];uniform float uT;
 #endif
 float hill(vec3 p){return sin(p.x*5.1+1.3*sin(p.z*3.7))+sin(p.y*4.7+1.9*sin(p.x*4.1))+sin(p.z*5.6+1.1*sin(p.y*5.3));}
 float sn(float a,float b){float h=max(.12-abs(a-b),0.)/.12;return min(a,b)-h*h*.03;}
 float mask(float d){float w=fwidth(d)*.8+.0015;return 1.-smoothstep(-w,w,d);}
 void main(){vec3 n=normalize(vP);float t=atan(dot(n,E2),dot(n,E1)),lat=asin(clamp(dot(n,AX),-1.,1.))+.022*sin(t*6.)+.010*sin(t*14.+1.);
  float away=smoothstep(3.35,3.5,t<0.?t+6.2832:t)*(1.-smoothstep(6.0,6.15,t<0.?t+6.2832:t));
  float d=abs(lat)-.082+.03*away;d=sn(d,acos(clamp(dot(n,uHome),-1.,1.))-.27+.012*sin(t*40.)*cos(lat*50.));d=sn(d,acos(clamp(dot(n,uStart),-1.,1.))-.17);
  vec3 c=mix(uTop,uTop2,mask(.95-hill(n)));c=mix(c,uEdge,mask(d-.014));c=mix(c,uPath,mask(d));
  float q=acos(clamp(dot(n,uPool),-1.,1.))+.018*sin(5.*atan(n.x-uPool.x,n.z-uPool.z));c=mix(c,uEdge,mask(q-.215));c=mix(c,uWater,mask(q-.19));
  float s1=abs(fract((n.x+n.y*.6)*9.)-.5)-.035;c=mix(c,uTop,mask(q-.17)*mask(s1)*step(.2,sin(n.y*23.+n.x*11.)));
  #ifdef STREAM
  {float u=atan(dot(n,SD),dot(n,SP)),e=asin(clamp(dot(n,SN),-1.,1.))-(BEND),w=abs(e)-HALF+.006*sin(u*23.)*cos(u*9.),pw=9.;
   for(int i=0;i<STREAM;i++)pw=min(pw,2.*asin(min(1.,.5*distance(n,uPools[i].xyz)))-uPools[i].w+.075*uPools[i].w*(sin(3.*atan(n.x-uPools[i].x,n.z-uPools[i].z)+float(i))+.5*sin(5.*atan(n.x-uPools[i].x,n.z-uPools[i].z))));
   float z=min(w,pw);c=mix(c,uEdge,mask(z-.020));
   if(z<.012){vec3 q=mix(uShallow,uWater,smoothstep(-.012,-.040,z));
    float run=step(w,pw),f1=abs(fract(e*24.+.16*sin(u*31.))-.5)-.055;q=mix(q,vec3(.93,.985,1.),run*mask(f1)*step(.35,sin(u*46.+floor(e*24.)*2.4-uT*2.2))*step(z,-.012));
    float foam=abs(z+.009+.003*sin(u*60.+uT*2.+n.x*70.))-.0035;q=mix(q,vec3(.93,.985,1.),mask(foam)*.9);
    for(int i=0;i<RINGS;i++){float a=uT-uRings[i].w;if(a<1.1){float o=abs(distance(n,uRings[i].xyz)-.008-.075*a)-.0035*(1.1-a);q=mix(q,vec3(.93,.985,1.),mask(o)*(1.-a/1.1));}}
    c=mix(c,q,mask(z));}}
  #endif
  vec3 v=normalize(vN);float l=dot(v,uL);c=mix(uDark*c,c,smoothstep(-.02,.16,l));c=mix(c,uDark*1.05,smoothstep(.55,1.,1.-v.z)*.35);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}
export function ground(g){const u={uL:LIGHT,uHome:{value:at(3.12)},uStart:{value:at(.01,-.04)},uPool:{value:at(...(g.pool||[2.02,.56]))},E1:{value:E1},E2:{value:E2},AX:{value:AX}}
  setWater(g.stream);const defines={};if(WET){const f=x=>x.toFixed(4);Object.assign(defines,{STREAM:WET.pool.length,RINGS,HALF:f(WET.half),BEND:WET.bend.map(([k,a,p])=>`${f(a)}*sin(${f(k)}*u+${f(p)})`).join('+')});Object.assign(u,{SP:{value:WET.P},SD:{value:WET.D},SN:{value:WET.N},uT:T.uT,uRings:{value:rings},uPools:{value:WET.pool.map(([c,r])=>new THREE.Vector4(c.x,c.y,c.z,r))},uShallow:{value:new THREE.Color(g.shallow)}})}
  for(const[k,c]of Object.entries({uTop:g.top,uTop2:g.top2,uPath:g.path,uEdge:g.edge,uDark:g.dark,uWater:g.water}))u[k]={value:new THREE.Color(c)}
  return new THREE.Mesh(new THREE.IcosahedronGeometry(R,34),new THREE.ShaderMaterial({uniforms:u,defines,...GROUND}))}
// ------------------------------------------------ sky
// a kit to make a sky with: points far away, flat pictures that always face the viewer, a soft glow round the planet
export function skyKit(){const g=new THREE.Group(),faces=[],pr={uPR:{value:1}};g.userData={faces,pr}
  const face=(size,frag,dir,far=28)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...T},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float uT;'+frag+'\n#include <colorspace_fragment>\n}'}));m.position.copy(dir).multiplyScalar(far);g.add(m);faces.push(m);return m}
  const stars=(n=420)=>{const p=[],a=[];for(let i=0;i<n;i++){const v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize();p.push(v.x*30,v.y*30,v.z*30);a.push(rnd()**3*3.2+1.5,rnd()*6.28,rnd())}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));b.setAttribute('a',new THREE.Float32BufferAttribute(a,3))
  const st=new THREE.Points(b,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...T,...pr},vertexShader:`attribute vec3 a;uniform float uT,uPR;varying float vA;varying float vC;varying float vS;void main(){vA=.55+.45*sin(uT*(.6+a.z*1.7)+a.y);vC=a.z;vS=a.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=a.x*uPR*1.5*(.8+.3*vA);}`,
   fragmentShader:`varying float vA,vC,vS;void main(){vec2 q=abs(gl_PointCoord*2.-1.);float d=vS>3.6?pow(q.x,.6)+pow(q.y,.6)-1.:length(q)-.8;float m=1.-smoothstep(-.12,.12,d);if(m<.02)discard;gl_FragColor=vec4(mix(vec3(1.,.95,.82),vec3(.82,.86,1.),vC),m*vA);
   #include <colorspace_fragment>
   }`}))
  st.frustumCulled=false;g.add(st)}
  // solid: by day the glow must leave the picture opaque; at night the page behind belongs to the look
  const halo=(rgb,a,solid)=>{const h=face(R*4.4,`void main(){float d=length(q);float g=1.-smoothstep(.43,.80,d);gl_FragColor=vec4(${rgb},g*g*${a});`,V());g.remove(h);Object.assign(h.material,{transparent:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:solid?THREE.ZeroFactor:null,blendDstAlpha:solid?THREE.OneFactor:null,depthTest:false});h.renderOrder=-10;g.userData.halo=h}
  return{g,face,stars,halo}}
// ------------------------------------------------ prints, shadows and pools of light: all in one draw, laid on the sphere
export class Decals{constructor(n=260){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2,5,5).rotateX(-Math.PI/2);g.index=q.index;g.setAttribute('position',q.attributes.position)
   this.m=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(35048);this.c=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(35048);this.k=new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(35048)
   g.setAttribute('iM',this.m);g.setAttribute('iC',this.c);g.setAttribute('iK',this.k);this.n=n;this.next=0
   this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:`attribute mat4 iM;attribute vec4 iC;attribute float iK;varying vec2 q;varying vec4 vC;varying float vK;void main(){q=position.xz;vC=iC;vK=iK;vec3 p=normalize((iM*vec4(position,1.)).xyz)*${(R+.006).toFixed(3)};gl_Position=iC.a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,
    fragmentShader:`varying vec2 q;varying vec4 vC;varying float vK;void main(){float a;if(vK<.5){a=1.-smoothstep(.25,1.,length(q));}else if(vK<1.5){a=.55*(1.-smoothstep(.94,1.,length(q)))+.45*(1.-smoothstep(.56,.62,length(q)));}
     else{vec2 p=vec2(abs(q.x),-q.y);float d=length((q-vec2(0.,.30))*vec2(1.,1.25))-.44;d=min(d,length((p-vec2(.22,.52))*vec2(1.25,1.))-.21);d=min(d,length((p-vec2(.60,.18))*vec2(1.25,1.))-.20);a=1.-smoothstep(-.04,.04,d);}
     if(a*vC.a<.004)discard;gl_FragColor=vec4(vC.rgb,a*vC.a);
     #include <colorspace_fragment>
     }`}));this.mesh.frustumCulled=false;this.mesh.renderOrder=1;this.C=new THREE.Color()}
  slot(){return this.next++}
  set(i,n,f,rx,rz,color,alpha,kind){const m=basis(n,f);m.scale(V(rx,1,rz));m.toArray(this.m.array,i*16);this.C.set(color);this.c.setXYZW(i,this.C.r,this.C.g,this.C.b,alpha);this.k.array[i]=kind;this.m.needsUpdate=this.c.needsUpdate=this.k.needsUpdate=true}
  alpha(i,a){this.c.array[i*4+3]=a;this.c.needsUpdate=true}}
// ------------------------------------------------ bits that fly: snow puff 0, heart 1, star 2, smoke 3, glow 4 (glow stays)
export class Bits{constructor(n=190){this.n=n;this.i=0;this.l=[];const g=new THREE.BufferGeometry();this.p=new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(35048);this.a=new THREE.BufferAttribute(new Float32Array(n*4),4).setUsage(35048);this.c=new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(35048)
   g.setAttribute('position',this.p);g.setAttribute('a',this.a);g.setAttribute('c',this.c);this.u={uPx:{value:800}}
   this.mesh=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.u,vertexShader:`attribute vec4 a;attribute vec3 c;uniform float uPx;varying vec4 vA;varying vec3 vC;void main(){vA=a;vC=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=a.y>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=a.x*uPx/-m.z;}`,
    fragmentShader:`varying vec4 vA;varying vec3 vC;float ht(vec2 p){p.x=abs(p.x);p.y=p.y*1.05+.55;if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.3536;return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
     void main(){vec2 q=gl_PointCoord*2.-1.;float s=sin(vA.w),k=cos(vA.w);q=mat2(k,s,-s,k)*q;float d;if(vA.z<.5)d=length(q)-.72;else if(vA.z<1.5)d=ht(vec2(q.x,-q.y)*.82)*1.1;else if(vA.z<2.5){vec2 r=abs(q);d=pow(r.x,.62)+pow(r.y,.62)-.92;}else if(vA.z<3.5)d=length(q)-.8;else if(vA.z>5.5){q.x*=1.5;d=length(q-vec2(0.,.22*q.x*q.x))-.70;}
     else{float g=1.-smoothstep(.0,1.,length(q));gl_FragColor=vec4(vC,g*g*vA.y);
     #include <colorspace_fragment>
     return;}
     float m=1.-smoothstep(-.03,.03,d);if(m<.02)discard;float ln=vA.z>.5&&vA.z<2.5?smoothstep(-.17,-.13,d):0.;gl_FragColor=vec4(mix(vC,vec3(.012,.008,.02),ln),m*vA.y);
     #include <colorspace_fragment>
     }`}));this.mesh.frustumCulled=false;this.mesh.renderOrder=3;this.keep=0;this.C=new THREE.Color()}
  put(i,p,size,alpha,kind,rot,color){p.toArray(this.p.array,i*3);this.a.setXYZW(i,size,alpha,kind,rot);if(color){this.C.set(color);this.c.setXYZ(i,this.C.r,this.C.g,this.C.b);this.c.needsUpdate=true}}
  glow(p,size,color,alpha=.5){const i=this.keep++;this.put(i,p,size,alpha,4,0,color);return i}
  alpha(i,a){this.a.array[i*4+1]=a}
  add(p,o){const m=this.n-this.keep,i=this.keep+this.i++%m;this.l[i]={p:p.clone(),v:V(),g:0,drag:1,life:1,t:0,size:.1,kind:0,rot:0,spin:0,up:p.clone().normalize(),fade:.4,grow:0,...o};this.put(i,p,0,1,o.kind||0,0,o.color||'#FFFFFF')}
  burst(p,n,o){for(let i=0;i<n;i++){const v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1);v.normalize().multiplyScalar((o.speed||1)*(.5+rnd()*.7)).addScaledVector(p.clone().normalize(),o.lift||0);this.add(p,{...o,v,size:(o.size||.1)*(.7+.6*rnd()),life:(o.life||1)*(.8+.5*rnd()),rot:(rnd()-.5)*.8,spin:(rnd()-.5)*(o.kind===1?1.2:3)})}}
  step(dt){for(let i=this.keep;i<this.n;i++){const b=this.l[i];if(!b)continue;b.t+=dt;if(b.t>=b.life){this.a.array[i*4+1]=0;this.l[i]=null;continue}
     b.v.addScaledVector(b.up,-b.g*dt).multiplyScalar(Math.max(0,1-b.drag*dt));b.p.addScaledVector(b.v,dt);if(b.floor&&b.p.length()<R+.02){b.p.setLength(R+.02);b.v.multiplyScalar(.2)}
     const u=b.t/b.life,s=Math.min(1,b.t/.12);this.put(i,b.p,b.size*(s*(1.25-.25*s)+b.grow*u),(b.a||1)*Math.min(1,(1-u)/b.fade),b.kind,b.rot+b.spin*b.t)}
    this.p.needsUpdate=this.a.needsUpdate=true}}
// ------------------------------------------------ what falls (snow, petals): a box of flakes that wraps round the viewer's dog. leaf: a turning petal and no ball
export function falling(n,o={}){const p=[],a=[];for(let i=0;i<n;i++){p.push(rnd(),rnd(),rnd());a.push(rnd(),rnd())}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,2))
  const u={...T,uC:{value:V()},uOff:{value:V()},uPx:{value:800}};const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:`attribute vec2 a;uniform vec3 uC,uOff;uniform float uT,uPx;varying float v,vR;const float L=9.;void main(){vec3 p=position*L+uOff*(.7+.6*a.x)+.25*vec3(sin(uT*.7+a.y*30.),cos(uT*.6+a.x*30.),sin(uT*.5+a.y*50.));p=mod(p-uC+L*.5,L)-L*.5;v=1.-smoothstep(3.2,4.5,length(p));p+=uC;vR=uT*(.5+a.x)+a.y*30.;vec4 m=modelViewMatrix*vec4(p,1.);v*=smoothstep(.5,1.4,-m.z)*step(${R.toFixed(1)},length(p));gl_Position=projectionMatrix*m;gl_PointSize=(${(o.size||.022).toFixed(3)}+${(o.vary||.030).toFixed(3)}*a.y)*uPx/-m.z;}`,
   fragmentShader:`varying float v,vR;void main(){vec2 q=gl_PointCoord*2.-1.;${o.leaf?'float s=sin(vR),k=cos(vR);q=mat2(k,s,-s,k)*q;q.x*=1.25+.9*abs(sin(vR*.7));':''}float d=length(q);float a=(1.-smoothstep(.6,.95,d))*v*.92;if(a<.02)discard;gl_FragColor=vec4(${o.rgb||'.97,.97,1.'},a);
   #include <colorspace_fragment>
   }`}));m.frustumCulled=false;m.renderOrder=4;m.userData=u;return m}
export const tick=t=>{T.uT.value=t}
// ------------------------------------------------ geometry from world.glb, as floats, with a second set of round normals for the line
export function pieces(root){root.updateMatrixWorld(true);const out={};root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,F=(a,k)=>{const f=new Float32Array(a.count*k);for(let i=0;i<a.count;i++)for(let j=0;j<k;j++)f[i*k+j]=a.getComponent(i,j);return new THREE.BufferAttribute(f,k)}
   const b=new THREE.BufferGeometry();b.setAttribute('position',F(g.attributes.position,3));b.setAttribute('normal',F(g.attributes.normal,3));b.setAttribute('color',F(g.attributes.color,4));b.setIndex(g.index);b.applyMatrix4(o.matrixWorld)
   const p=b.attributes.position,n=b.attributes.normal,h=new Map(),key=i=>Math.round(p.getX(i)*2500)+'_'+Math.round(p.getY(i)*2500)+'_'+Math.round(p.getZ(i)*2500)
   for(let i=0;i<p.count;i++){const k=key(i),v=h.get(k)||h.set(k,V()).get(k);v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i)}
   const s=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const v=h.get(key(i));const l=v.length();if(l<1e-4)v.set(n.getX(i),n.getY(i),n.getZ(i));v.normalize().toArray(s,i*3)}
   const l=new THREE.BufferGeometry();l.setAttribute('position',p);l.setAttribute('normal',new THREE.BufferAttribute(s,3));l.setIndex(b.index);out[o.name.replace(/_\d+$/,'')]={fill:b,line:l}});return out}
let line,fill;export const setLook=o=>{line=lineMaterial('#050304',undefined,true);fill=toonMaterial({lit:true,rim:.015,...o})}
export function solo(piece){const g=new THREE.Group(),f=piece.fill;const n=f.attributes.position.count;f.setAttribute('aLit',new THREE.BufferAttribute(new Float32Array(n*2).fill(1),2));piece.line.setAttribute('aLit',f.attributes.aLit);g.add(new THREE.Mesh(f,fill),new THREE.Mesh(piece.line,line));return g}
// a kind of thing, many times: one draw for the colour, one for the line. Each copy has a spring, so it can answer.
const TR=new THREE.Matrix4();export class Kind{constructor(piece,list,scene){piece.fill.computeBoundingBox();const bb=piece.fill.boundingBox,tall=bb.max.y,wide=Math.max(bb.max.x,bb.max.z);this.list=list;const n=list.length;this.tall=tall;this.wide=wide;this.lit=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(35048);this.lit2=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(35048);piece.fill.setAttribute('aLit',this.lit);piece.line.setAttribute('aLit',this.lit2)
   this.f=new THREE.InstancedMesh(piece.fill,fill,n);this.l=new THREE.InstancedMesh(piece.line,line,n);this.f.instanceMatrix.setUsage(35048);this.l.instanceMatrix.setUsage(35048);this.f.frustumCulled=this.l.frustumCulled=false;scene.add(this.f,this.l)
   list.forEach((p,i)=>{Object.assign(p,{kind:this,i,x:0,v:0,hop:0,hv:0,w:0,wv:0,shrink:p.shrink??1,live:true,fade:1});if(p.lit===undefined)p.lit=1;p.high=tall*(p.scale||1)*(p.tall||1);p.m=new THREE.Matrix4();const H=tall*(p.scale||1)*(p.tall||1);p.past=Math.acos(R/(R+H))+wide*(p.scale||1)/R+.03;p.mid=p.n.clone().multiplyScalar(R+H/2);p.ball=H/2+wide*(p.scale||1)+.35;p.top=p.n.clone().multiplyScalar(R+(p.h||.5));this.place(p)})}
  place(p){const m=basis(p.n,p.f,p.hop-(p.sink||0),p.m);if(p.w){const a=p.pivot||0;if(a)m.multiply(TR.makeTranslation(0,a,0));m.multiply(TR.makeRotationZ(p.w));if(a)m.multiply(TR.makeTranslation(0,-a,0))}if(p.roll){const a=p.ball0;m.multiply(TR.makeTranslation(0,a,0)).multiply(TR.makeRotationX(p.roll)).multiply(TR.makeTranslation(0,-a,0))}const s=p.scale||1;m.scale(V(s*p.shrink*(1-p.x*.45),s*p.shrink*(1+p.x)*(p.tall||1),s*p.shrink*(1-p.x*.45)))}
  // only what the camera can see is sent to the screen: not past the horizon, not outside the picture; lines only as far as lines are drawn
  cull(eye,rim,frus,far,small){if(this.tall<.75&&small)far=Math.min(far,small);let i=0,j=0;const S=this.S||=new THREE.Sphere();for(const p of this.list){if(p.shrink<=.001)continue;const c=p.n.dot(eye.dir);if(Math.acos(Math.min(1,Math.max(-1,c)))>rim+p.past)continue;S.set(p.mid,p.ball);if(!frus.intersectsSphere(S))continue;p.m.toArray(this.f.instanceMatrix.array,i*16);this.lit.array[i*2]=p.lit;this.lit.array[i*2+1]=p.fade;i++;if(p.mid.distanceTo(eye.pos)-p.ball<far){p.m.toArray(this.l.instanceMatrix.array,j*16);this.lit2.array[j*2+1]=p.fade;j++}}
   this.f.count=i;this.l.count=j;this.f.visible=i>0;this.l.visible=j>0;this.f.instanceMatrix.needsUpdate=this.l.instanceMatrix.needsUpdate=this.lit.needsUpdate=this.lit2.needsUpdate=true}
  step(dt){for(const p of this.list){if(!p.live)continue;p.v+=(-190*p.x-9*p.v)*dt;p.x+=p.v*dt;p.wv+=(-120*p.w-6*p.wv)*dt;p.w+=p.wv*dt
     if(p.hop>0||p.hv>0){p.hv-=9*dt;p.hop+=p.hv*dt;if(p.hop<=0){p.hop=0;p.v-=Math.min(3,-p.hv*1.2);p.hv=0}}
     if(p.grow){p.shrink=Math.min(1,p.shrink+dt*p.grow);if(p.shrink>=1)p.grow=0}
     this.place(p);if(!p.grow&&p.hop===0&&Math.abs(p.x)+Math.abs(p.v)*.02+Math.abs(p.w)+Math.abs(p.wv)*.02<.002){p.x=p.v=p.w=p.wv=0;p.live=false;this.place(p)}}}}
export const kick=(p,a=2.6,w=0)=>{p.v-=a;p.wv+=w;p.live=true}
// ------------------------------------------------ layout: the theme says where things stand (t along the path, s to its left, in radians)
// marks: r room it needs (radius), h height a finger aims at, tap how wide a finger may miss, auto how near a dog must pass to set it off,
// lift how much the camera rises when it stands in the way, shade [size, strength] of its shadow, sink how far its origin lies in the ground
export function layout(P,scene,theme){const K={},solid=[],back=t=>along(t).negate(),mk=(t,s,o={})=>{const n=at(t,s),f=flat(o.f||back(t),n);return{n,f:o.yaw?turn(f,n,o.yaw):f,...o,t,s}}
  const {L,things:all}=theme.place({mk,rnd,at,gap}),missing=[]
  for(const k in L)if(P[k+'Top']||P[k+'On'])L[P[k+'Top']?k+'Top':k+'On']=L[k].map(p=>({...p}))
  const upper=k=>/(Top|On)$/.test(k)
  for(const k in L){if(!P[k]){missing.push(k);continue}K[k]=new Kind(P[k],L[k],scene);if(!upper(k))for(const p of L[k]){p.type=k;if(p.r)solid.push(p)}}
  for(const k in L){const q=K[k+'Top']||K[k+'On'];if(q&&K[k])L[k].forEach((p,i)=>p.cap=q.list[i])}
  return{K,solid,missing,things:all.filter(p=>p.type&&p.kind)}}

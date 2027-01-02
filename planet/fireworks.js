// New Year's fireworks: the day is dimmed by one sheet over the finished picture, then all sparks and stars in one draw. A spark is worked out on the graphics chip from where and when it began, so a burst costs one small upload.
// Soft on eyes and ears: nothing jumps in brightness, and the light on the pets changes slowly, about once a second at most.
import * as THREE from 'three'
import {glowU} from './toon.js'
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=Math.random,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const N=2400,STARS=140,LAMPS=12,HUES=['#FFC24A','#FF7A4D','#6FD8C6','#B79BFF','#FF9CC2','#FFF0C8']
// where the dots of a word lie, from the page's own font: evenly spread, the next one is always far from those already there
function dots(word,n){const c=document.createElement('canvas');c.width=420;c.height=150;const g=c.getContext('2d',{willReadFrequently:true});g.font='700 150px PlanetSansThai,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeText(word,210,80);const d=g.getImageData(0,0,420,150).data,l=[],o=[];for(let y=0;y<150;y++)for(let x=0;x<420;x++)if(d[(y*420+x)*4+3]>140)l.push([(x-210)/210,(80-y)/210])
  for(let i=0;i<n&&l.length;i++){let b=null,bd=-1;for(let k=0;k<26;k++){const q=l[R()*l.length|0];let m=9;for(const p of o){const e=(p[0]-q[0])**2+(p[1]-q[1])**2;if(e<m)m=e}if(m>bd){bd=m;b=q}}o.push(b)}return o}
export function fireworks({scene,snd,calm}){const g=new THREE.BufferGeometry(),B=(n,k)=>{const a=new THREE.BufferAttribute(new Float32Array(N*k),k);g.setAttribute(n,a);return a},P=B('position',3),W=B('v',3),A=B('a',4),C=B('c',4),u={uT:{value:0},uPx:{value:800},uN:{value:0},uUp:{value:V(0,1,0)}},col=new THREE.Color()
 // a: born, life, size, drag (below 0: a star). c: colour and weight, for a star its own twinkle
 const pts=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:u,vertexShader:`attribute vec3 v;attribute vec4 a,c;uniform float uT,uPx,uN;uniform vec3 uUp;varying vec4 vC;void main(){float t=uT-a.x,l=t/a.y,al;vec3 p=position;if(a.w<0.){al=uN*(.6+.4*sin(uT*(.5+c.a)+a.x*40.));l=0.;}else{p+=v*(1.-exp(-a.w*t))/a.w-uUp*c.a*t*t*.5;al=(1.-smoothstep(.5,1.,l))*smoothstep(0.,.16,t)*uN;}
   vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=a.w>0.&&(t<0.||l>1.)?vec4(2.,2.,2.,1.):projectionMatrix*m;gl_PointSize=max(1.6,a.z*uPx/-m.z*(a.w<0.?1.:1.-.45*l));vC=vec4(c.rgb,al);}`,
  fragmentShader:`varying vec4 vC;void main(){float d=length(gl_PointCoord*2.-1.),m=1.-smoothstep(.42,.52,d),h=(1.-smoothstep(.30,1.,d))*.42;vec3 c=mix(vC.rgb,vec3(1.,.97,.9),(1.-smoothstep(0.,.24,d))*.35);gl_FragColor=vec4(c,(m+h*(1.-m))*vC.a);
  #include <colorspace_fragment>
  }`}))
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:u,vertexShader:'varying float y;void main(){y=position.y;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying float y;uniform float uN;void main(){vec3 n=mix(vec3(.58,.54,.74),vec3(.20,.23,.44),smoothstep(-.7,.5,y));gl_FragColor=vec4(mix(vec3(1.),n,uN),1.);}'}))
 for(const[m,o]of[[quad,20],[pts,21]]){m.frustumCulled=false;m.renderOrder=o;m.visible=false;scene.add(m)}
 let i=0,K=null,word=null;const glow=new THREE.Color(0,0,0),want=new THREE.Color(0,0,0),X={on:false,k:0,t:0,look:0,log:[],u}
 const spark=(p,v,o)=>{const q=STARS+i++%(N-STARS);P.setXYZ(q,p.x,p.y,p.z);W.setXYZ(q,v.x,v.y,v.z);A.setXYZW(q,o.at,o.life,o.size,o.drag);col.set(o.color);C.setXYZW(q,col.r,col.g,col.b,o.g)},sent=()=>{for(const a of[P,W,A,C])a.needsUpdate=true}
 const place=(x,y,z=0)=>K.o.clone().addScaledVector(K.up,y).addScaledVector(K.side,x*K.w).addScaledVector(K.fwd,z),lit=(c,k,x)=>{want.set(c).multiplyScalar(k);X.look=x;X.log.push(+X.t.toFixed(2))}
 // a round one: two shells, the inner in a second colour. x across (-1..1 is what is seen), y up, z away
 X.burst=(x,y,z=0,k=1,h=R()*HUES.length|0)=>X.burstAt(place(x,y,z),k,h,x)
 X.burstAt=(p,k,h,x,thin=1)=>{const n=calm?40:Math.round(78*k);for(let q=0;q<n;q++){const e=1-2*(q+.5)/n,f=q*2.39996,r=Math.sqrt(1-e*e),inner=q%3===0;const v=V(Math.cos(f)*r,e,Math.sin(f)*r).multiplyScalar((inner?1.7:2.9)*k*(.94+.12*R())),life=1.7+.6*R(),color=HUES[(h+(inner?2:0))%HUES.length];
  // the spark, and two smaller ones that run after it: its tail
  for(let w=0;w<(calm||inner?1:3);w++)spark(p,v,{at:u.uT.value+.075*w,life:life-.12*w,size:(inner?.15:.19)*(1-.27*w)*thin,drag:2.3,color,g:.42})}sent();lit(HUES[h%HUES.length],3.2,x);snd.boom(.8+.4*R())}
 // first a thin line that climbs, without a sound
 X.rocket=(x,y,z=0,k=1,h)=>{if(calm){X.burst(x,y,z,k,h);return}const a=place(x*.7,.6,z+.6),b=place(x,y,z);for(let q=0;q<16;q++){const s=q/16;spark(a.clone().lerp(b,1-(1-s)**1.7),V(),{at:u.uT.value+.85*s,life:.42,size:.10,drag:1,color:'#FFD98A',g:.5})}sent();X.wait.push([u.uT.value+.85,()=>X.burst(x,y,z,k,h)])}
 X.word=(text,x,y,z,w)=>{word||=dots(text,220);const p=place(x,y,z),dr=3.4,s=w*K.w;for(const q of word)spark(p,K.side.clone().multiplyScalar(q[0]*s*dr).addScaledVector(K.up,q[1]*s*dr),{at:u.uT.value,life:4.6+.5*R(),size:.155,drag:dr,color:R()<.8?'#FFC24A':'#FFF0C8',g:.012});sent();lit('#FFC24A',2.6,x);snd.boom(.7);snd.harp()}
 // k: o a point on the ground, up, fwd away from the viewer, side to his right, w half the width seen up there. show: [second, what]
 X.start=(k,show)=>{K=k;X.on=true;X.off=X.hold=false;X.t=0;X.wait=[];X.log=[];X.show=[...show];X.next=0;quad.visible=pts.visible=true;u.uUp.value.copy(K.up);for(let q=0;q<STARS;q++){const a=(R()*2-1)*1.5,e=.05+R()*1.4;P.setXYZ(q,...K.o.clone().addScaledVector(K.fwd,34*Math.cos(a)*Math.cos(e)).addScaledVector(K.side,34*Math.sin(a)*Math.cos(e)).addScaledVector(K.up,34*Math.sin(e)).toArray());A.setXYZW(q,R(),1,.16+.26*R()**3,-1);C.setXYZW(q,1,.96,.86,R()*2)}
  // the lamps by the way and at the house glow warm
  (k.lamps||[]).slice(0,LAMPS).forEach((p,q)=>{P.setXYZ(q,p.x,p.y,p.z);A.setXYZW(q,0,1,.95,-1);C.setXYZW(q,.62,.36,.10,.1)});for(let q=STARS;q<N;q++)A.setXYZW(q,-99,1,0,1);sent()}
 X.end=()=>{if(X.on)X.off=true}
 X.step=(dt,T)=>{if(!X.on)return;u.uT.value=T;X.t+=dt;X.k=clamp(X.k+(X.off?-dt/1.2:dt/1.5),0,1);u.uN.value=sm(0,1,X.k);const due=X.wait.filter(w=>w[0]<=T);X.wait=X.wait.filter(w=>w[0]>T);if(!X.off){due.forEach(w=>w[1]());while(X.show.length&&X.show[0][0]<=X.t)X.show.shift()[1]();if(X.hold&&!X.show.length&&(X.next-=dt)<0){X.next=1.6;X.rocket(R()*1.2-.6,3.4+R()*.8,2.2,.8)}}
  glow.lerp(want,1-Math.exp(-2.6*dt));want.multiplyScalar(Math.exp(-1.1*dt));glowU.value.copy(glow).multiplyScalar(u.uN.value);if(X.off&&X.k===0){X.on=false;quad.visible=pts.visible=false;for(const c of[glowU.value,want,glow])c.setRGB(0,0,0)}}
 return X}

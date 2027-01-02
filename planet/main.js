// The story (BEATS.md), told on the planet of world.js by the dogs of cast.js.
import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {dress,lineU} from './toon.js'
import * as W from './world.js'
import {alive,wear,look,LOOKS,turn as twist} from './face.js'
import {begin,tricks,skin,low} from './tricks.js'
import {fireworks} from './fireworks.js'
import {bonePiece,hats as hatting,fit} from './party.js'
import {R,V,at,along,flat,gap,basis,kick,MARK,rnd} from './world.js'
import {load as fetchAll,step as loaded,melt} from './load.js'
import {sound} from './sound.js'
import {talk,paper} from './talk.js'
import {guide} from './guide.js'
import {plan,follow as along2,wild,rubWay} from './play.js'
import {photo} from './photo.js'
import {stick,REACH,SLACK} from './stick.js'
import letter from 'letter'
import {CAST,GLB} from 'cast'
import theme from 'theme'
import shared from './themes/shared/world.glb'
const $=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=$('#scene'),body=document.body
const fail=e=>{const s=$('#still');if(s.dataset.src)s.src=s.dataset.src;body.classList.add('still');window.failed=String(e&&e.message||e);melt()
  // no 3D: the letter can still be read, on its paper over the still picture
  const old=window.planet&&planet.sheet;if(old&&old.open)return;const pp=old||paper(letter,{onRead(){},onClose(){}}),b=$('#reread');$('#again').hidden=true;b.hidden=false;b.onclick=()=>pp.show();setTimeout(()=>pp.show(),1600)}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,ease=(r,dt)=>1-Math.exp(-r*dt)
// a quiet card: a little lower, slower, half as loud, with less bend and wobble in it
const softer=(v,own)=>{const s=v.syl,near=l=>l.map(b=>1+(b-1)*.45),q=e=>({...e,bend:near(e.bend),wob:[e.wob[0]*.7,e.wob[1]*.4]});return own?{...v,loud:(v.loud||1)*.7}:{...v,f:v.f*.9,speed:v.speed*.78,loud:(v.loud||1)*.55,...(s?{syl:{...q(s),long:s.long*1.2,tail:{...q({...s,...s.tail}),long:s.tail.long*1.1}}}:{})}}
const HEART='#FF6B57',STAR='#FFD978',nap=()=>new Promise(f=>setTimeout(f,0))
async function start(){
// a quiet card ("quiet": true): a comfort for somebody whose pet has died. The same place and the same dogs, told softly: no bones, hats, fireworks, tricks or confetti, a calm meeting before the house, lower voices.
// Everything that is only for it hangs on SOFT; without it nothing here changes. BACK: they all sit this much nearer to who comes, so that the one who waits has a few steps to walk
const SOFT=!!letter.quiet,BACK=SOFT?-.15:0;if(SOFT){theme.hush?.();for(const d of CAST)d.voice=softer(d.voice,d.role==='host')}
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.15,60);scene.background=new THREE.Color(theme.bg);W.setLook(theme.look)
const cast=CAST,ld=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
// one model after the other, with a breath between, so the loader keeps running
// (two roles may share a model: it is fetched once and unpacked twice)
const kinds=[...new Set(cast.map(d=>d.model))],got=await fetchAll([theme.pieces,shared,...kinds.map(k=>GLB[k])]),files=[got[0],got[1],...cast.map(d=>got[2+kinds.indexOf(d.model)])],made=[];for(const f of files){made.push(await ld.parseAsync(await f,''));loaded();await nap()}
const[gw,gs,...gd]=made
const P={...W.pieces(gw.scene),...W.pieces(gs.scene)},ground=W.ground(theme.ground),kit=W.skyKit(),sky=kit.g;theme.sky(kit);const dec=new W.Decals(theme.decals||300),bits=new W.Bits(theme.bits||190),flakes=W.falling(calm?theme.fall.calm:theme.fall.n,theme.fall)
scene.add(sky,sky.userData.halo,ground,dec.mesh,bits.mesh,flakes);await nap();const{K,solid,things,missing}=W.layout(P,scene,theme),snd=sound();if(SOFT)Object.assign(snd,{harp(){snd.tone(523.3,{v:.07,d:1.2,a:.03});snd.tone(784,{v:.05,d:1.3,a:.03,at:.18})},ping(){snd.tone(523.3,{v:.08,d:.4,a:.03})}});
// the hidden bones: they come out of the ground once the letter is closed
const BONES=(SOFT?[]:theme.bones||[]).map(([t,s,yaw])=>{const n=at(t,s);return{n,f:W.turn(flat(along(t),n),n,yaw),h:.25,shrink:.001,type:'bone'}});if(BONES.length)K.bone=new W.Kind(bonePiece(),BONES,scene);await nap()
const over=(n,h)=>n.clone().multiplyScalar(R+h),back=t=>along(t).negate()
// ---------------------------------------------------------------- dogs: walk on the sphere by angle, feet matched to the ground
// where in its clip a gait sets the left front paw down: one gait goes over into the next in step
const STRIDE={run:0,walk:.24,dash:0,zoom:0};const LEAN=new THREE.Matrix4();// (pets.js: eyes) in every clip alike, so it holds near and far, in talk, play and pictures
function openEyes(g,q){const pick=/^(eye|arc)([LR])$/,shift=(n,a,i)=>{a[i]+=q.lift[0]*(n==='L'?1:-1);a[i+1]+=q.lift[1];a[i+2]+=q.lift[2]};for(const c of g.animations)for(const t of c.tracks){const m=/^(eye|arc)([LR])\.position$/.exec(t.name);if(m){t.values=t.values.slice();for(let i=0;i<t.values.length;i+=3)shift(m[2],t.values,i)}}
  const done=new Set();g.scene.traverse(o=>{const m=pick.exec(o.name);if(m){const p=o.position.toArray();shift(m[2],p,0);o.position.fromArray(p)}if(o.isSkinnedMesh&&!done.has(o.skeleton)){done.add(o.skeleton);o.skeleton.bones.forEach((b,i)=>{if(/^eye[LR]$/.test(b.name))o.skeleton.boneInverses[i].premultiply(new THREE.Matrix4().makeScale(q.round,1.03,1))})}})}
class Dog{constructor(o,g){Object.assign(this,o);this.does=o.trick;this.trick=null;if(o.eyes)openEyes(g,o.eyes);this.g=g.scene;this.g.matrixAutoUpdate=false;scene.add(this.g);this.bend=dress(this.g,o.tint,o.cloth);this.mx=new THREE.AnimationMixer(this.g);this.act={};g.animations.forEach(a=>this.act[a.name]=this.mx.clipAction(a))
   this.n=at(...o.at);this.f=W.turn(flat(back(o.at[0]),this.n),this.n,o.yaw);this.v=0;this.now=null;this.shade=dec.slot();this.steps=0;this.side=1;this.solid={n:this.n,r:this.rad};this.pace=(this.act.run?this.measure('run'):1)*this.k;this.zoom=this.act.zoom?(this.fits||this.measure('zoom'))*this.k:0;this.stroll=this.act.walk?this.measure('walk')*this.k:0;this.sprint=this.act.dash?this.measure('dash')*this.k:0;this.shakes=this.act.shake?this.act.shake.getClip().duration/2:.92;this.size=1;this.wet=this.soles=this.up=this.hv=this.shake=0;this.undo=[];this.lean=0;this.lid=0;this.gz=0}
  // ground speed at which the run clip's paw stands still: how fast it moves back while it is down
  measure(c){const a=this.act[c],p=this.g.getObjectByName(this.person?'h_pawL':'f_pawL')||this.g,D=a.getClip().duration,N=48,z=[],y=[],v=V();this.g.matrix.identity();a.play();for(let i=0;i<N;i++){a.time=D*i/N;this.mx.update(0);this.g.updateMatrixWorld(true);p.getWorldPosition(v);z.push(v.z);y.push(v.y)}a.stop()
    const lo=Math.min(...y),hi=Math.max(...y),s=[];for(let i=0;i<N;i++){const j=(i+1)%N;if(y[i]<lo+(hi-lo)*.12&&y[j]<lo+(hi-lo)*.12)s.push((z[i]-z[j])/(D/N))}s.sort((a,b)=>a-b);return Math.max(.3,s[s.length>>1]||1)}
  // a long tail would sweep the ground between running and sitting: such a pet passes through standing (pets.js: through)
  // (while it does its trick, nothing else moves it)
  play(c,fade=.28,sp=1,own=false){if(this.trick&&!own)return;if(!this.act[c])c='happy';if(this.now!==c){const far=(a,b)=>(a==='zoom'||a==='dash'||this.through&&a==='run')&&(b==='sit'||b==='wave'),bad=(a,b)=>far(a,b)||far(b,a);if(bad(this.now,c)){this.mid=T;this.was=this.now;c='idle';fade=.22;sp=1}else if(this.now==='idle'&&this.was&&T-this.mid<.26&&bad(this.was,c))return}const a=this.act[c];a.timeScale=sp;if(this.now===c)return;const o=this.act[this.now];a.reset().setEffectiveWeight(1).play();if(o&&c in STRIDE&&this.now in STRIDE)a.time=((o.time/o.getClip().duration-STRIDE[this.now]+STRIDE[c]+1)%1)*a.getClip().duration;if(o)o.crossFadeTo(a,fade,false);this.now=c}
  move(ds){if(!ds||this.trick)return;const ax=V().crossVectors(this.n,this.f),a=ds/R;this.n.applyAxisAngle(ax,a).normalize();flat(this.f.applyAxisAngle(ax,a),this.n)}
  angle(dir){const d=flat(dir.clone(),this.n);return Math.atan2(V().crossVectors(this.f,d).dot(this.n),this.f.dot(d))}
  face(dir,k){if(this.trick)return 0;const a=this.angle(dir),q=clamp(a,-k,k);this.f.applyAxisAngle(this.n,q);flat(this.f,this.n);return Math.abs(a-q)}
  out(n,m){const away=flat(this.n.clone().sub(n),n);this.n.copy(n).multiplyScalar(Math.cos(m/R)).addScaledVector(away,Math.sin(m/R)).normalize();flat(this.f,this.n)}
  push(list){for(const p of list){const d=gap(p.n,this.n),m=p.r+this.rad;if(d<m&&d>1e-4)this.out(p.n,m)}}
  put(n,f){this.n.copy(n);this.f.copy(flat(f.clone(),this.n))}
  step(dt){while(this.undo.length)this.undo.pop()();this.mx.update(dt);if(!this.air&&(this.up>0||this.hv>0)){this.hv-=9*dt;this.up+=this.hv*dt;if(this.up<=0)this.up=this.hv=0}const small=(1-.3*Math.min(1,this.up))*this.size;basis(this.n,this.f,this.up,this.g.matrix);if(this.lean)this.g.matrix.multiply(LEAN.makeRotationZ(this.lean));const k=this.k*this.size;if(k!==1)this.g.matrix.scale(V(k,k,k));this.g.matrixWorldNeedsUpdate=true;this.g.visible=this.person?this.n.dot(cam.position)>cam.position.length()*Math.cos(Math.acos(R/Math.max(R+.01,cam.position.length()))+Math.acos(R/(R+this.tall))):seen(this.n);dec.set(this.shade,this.n,this.f,this.shadow*small,this.shadow*(this.person?1.15:1.75)*small,...theme.shadow.dog,0)}
  look(){const u=this.bend;u.uO.value.copy(this.n).multiplyScalar(R).applyMatrix4(cam.matrixWorldInverse);const up=this.n.clone().transformDirection(cam.matrixWorldInverse);u.uBend.value.set(up.x,up.y,up.z,1/(2*R))}}
const seen=n=>n.dot(cam.position)>R*.72          // things a little past the horizon still show their tops
// room for every size: the four stand side by side at the house, further apart when somebody is broader than the first cast was; nothing moves for the first cast
// who has which role may change (pick, below): everything that depends on it is worked out here and nowhere else
const FAT={hero:.22,host:.24,pal:.30,keeper:.27},MS={},MT={with:3.045,host:3.05+BACK,hero:3.03+BACK,pal:3.06+BACK,keeper:3.05+BACK};let fat,BIG,SPAN,HK,HIGH,MOOD,STEPS,MID,hero,host,pal,porter
function recast(l){const g=q=>l.find(d=>d.role===q);hero=g('hero');host=g('host');pal=g('pal');porter=g('keeper');fat=q=>g(q).rad-FAT[q];BIG=q=>g(q).tall-.72
  Object.assign(MS,{host:.045+fat('host')/R,hero:-.075-fat('hero')/R,pal:.20+(2*fat('host')+fat('pal'))/R,keeper:-.215-(2*fat('hero')+fat('keeper'))/R});if(SOFT){MS.host=MS.hero+(hero.rad+host.rad+.015)/R;MS.pal=MS.host+(host.rad+pal.rad+.14)/R}   /* close beside each other */ const kid=g('with');if(kid){MS.with=MS.host+(host.rad+kid.rad+.03)/R;MS.pal=Math.max(MS.pal,MS.with+(kid.rad+pal.rad+.14)/R)}   /* he stands at her side, the friend a little further out */
  for(const q in MS)(MARK[q]||=V()).copy(at(MT[q],MS[q]))
  // a tall pet is looked at from a little further and higher, a small one from nearer, so all cover about as much of the way
  SPAN=(MS.pal-MS.keeper)/.415;MID=(MS.pal+MS.keeper)/2+.0075;HK=1+(BIG('hero')>0?.5:.35)*BIG('hero');HIGH=1.40+.7*Math.max(0,BIG('hero'),g('host').person?.62:BIG('host'))   /* a person sits when the letter comes */;MOOD=host.mood||'wave';STEPS=.17*Math.sqrt(hero.tall/.72)}
recast(cast);cast.find(d=>d.role==='host').at=[3.05,MS.host];for(const d of cast)if(d.role==='with')d.at=[3.045,MS.with]
const dogs=cast.map((d,i)=>new Dog(d,gd[i])),first=dogs.find(d=>d.role==='hero');recast(dogs)
const dear=SOFT?host:null        // the one a quiet card is about: he is always the one who waits
const MAN=dogs.find(d=>d.person&&d.role==='host')||null,KID=dogs.find(d=>d.role==='with')||null,folk=KID?dogs.filter(d=>!d.person):dogs,by=()=>KID?[hero,host,KID]:[hero,host],smooch=()=>!!antic&&antic.kind==='kiss';if(MAN&&MAN.act.kneel){MAN.act.kneel.setLoop(THREE.LoopOnce);MAN.act.kneel.clampWhenFinished=true}   // a person at the house (pets.js), see "a person" below
const leader=pal                 // the friend of this card: he explains what there is to do, whoever is played later
for(const p of things)if(p.r){const[k,a]=p.shade||[1.55,theme.shadow.thing[1]];dec.set(dec.slot(),p.n,p.f,p.r*k,p.r*k,theme.shadow.thing[0],a,0)}
const lamps=K.light.list
// ---------------------------------------------------------------- the envelope and its note
const env=new THREE.Group(),ebody=W.solo(P.envBody),flap=W.solo(P.envFlap),note=W.solo(P.note);env.add(note,ebody,flap);env.matrixAutoUpdate=false;scene.add(env)
flap.position.set(0,.146,0);note.visible=false
const M=(p,q,s=1)=>new THREE.Matrix4().compose(p,q||new THREE.Quaternion(),V(s,s,s)),E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z))
const box=K.mailbox.list[0],IN=M(V(0,.575,.30),E(-.95,0,0).multiply(E(0,0,Math.PI/2)),1),wig={x:0,v:0}
const inBox=()=>basis(box.n,box.f).multiply(M(V(0,0,.055*Math.abs(wig.x)),E(0,wig.x*.22,0))).multiply(IN)
// in the mouth: crosswise like a stick, bitten at its top edge
// (every pet can be the one who carries it, and the ball)
const HOLD=M(V(0,-.158,.012),E(-.16,0,.04),1.12)
for(const d of dogs){const c=d.now;if(c)d.act[c].stop();d.act.idle.play();d.mx.setTime(0);d.g.matrix.identity();d.g.updateMatrixWorld(true);const b=q=>d.g.getObjectByName(q),p=b('tongue2').getWorldPosition(V()),i=b('head').matrixWorld.clone().invert();d.bone={head:b('head'),jaw:b('jaw'),t1:b('tongue1'),rel:i.clone().multiply(M(p.clone().add(V(0,.012,.028)))).multiply(HOLD),ball:i.multiply(M(p.add(V(0,-.005,.075))))};d.hat=BONES.length?fit(d.g):null;d.act.idle.stop();d.now=null;d.play('sit');d.act.sit.time=dogs.indexOf(d)*1.1%4}
const mouthM=()=>{return held(hero,hero.bone.rel)},held=(d,rel)=>{d.g.updateMatrixWorld(true);const m=d.bone.head.matrixWorld.clone().multiply(rel),q=over(d.n,0),p=V().setFromMatrixPosition(m).sub(q),h=p.addScaledVector(d.n,-p.dot(d.n)).lengthSq()/(2*R);m.elements[12]-=d.n.x*h;m.elements[13]-=d.n.y*h;m.elements[14]-=d.n.z*h;return m}
const PA=V(),PB=V(),QA=new THREE.Quaternion(),QB=new THREE.Quaternion(),SA=V(),SB=V()
const between=(a,b,k,lift,up)=>{a.decompose(PA,QA,SA);b.decompose(PB,QB,SB);PA.lerp(PB,k).addScaledVector(up,lift*4*k*(1-k));QA.slerp(QB,k);SA.lerp(SB,k);return new THREE.Matrix4().compose(PA,QA,SA)}
const shown=t=>basis(at(2.86+BACK),back(2.86+BACK),HIGH+.035*Math.sin(t*1.7)).multiply(M(V(),E(-.10+.03*Math.sin(t*1.1),.06*Math.sin(t*.9),.03*Math.sin(t*1.3)),2.05))
const given=()=>MAN?basis(host.n,back(3.05),MAN.tall+.03*Math.sin(T*2)+(smooch()&&antic.p<3?0:.40*sm(0,.5,T-((MAN.up2||0)-.74)))).multiply(M(V(-.10,0,.10),E(-.1,0,.06*Math.sin(T*3)),1.15)):basis(host.n,back(3.05),host.tall+.28).multiply(M(V(0,0,.12),E(-.1,0,.05*Math.sin(T*5)),1.15))
const kept=()=>{const n=at(3.215,.115);return basis(n,flat(back(3.215),n),.20).multiply(M(V(),E(-.22,.3,0),.9))}
// ---------------------------------------------------------------- camera: numbers around an anchor on the ground, each one eased
const C={n:at(calm?0:-1.25,calm?0:.35),f:along(calm?0:-1.25),d:calm?4.6:17,h:calm?1.2:10.5,ly:calm?.55:-4.6,lf:0},G={n:at(0,.004),f:along(0),d:4.6,h:1.2,ly:.55,lf:.1,k:1.5};const close=()=>{G.d=4.6*HK;G.h=1.2*HK;G.ly=.55*HK;G.lf=.1};close()
flat(C.f,C.n);let wide=1,T=0;const stats=window.stats={cpu:[],gap:[],calls:0,tris:0,beats:[]}
const shot=(d,h,ly,lf,k)=>{G.d=d;G.h=h;G.ly=ly;G.lf=lf;if(k)G.k=k},row=()=>shot(6*Math.max(1,SPAN),2,.9,.2)
function camera(dt){const k=ease(G.k,dt),a=Math.acos(clamp(C.n.dot(G.n),-1,1));if(a>1e-5){const ax=V().crossVectors(C.n,G.n).normalize();C.n.applyAxisAngle(ax,a*k);C.f.applyAxisAngle(ax,a*k)}C.n.normalize();flat(C.f,C.n)
  const g=flat(G.f.clone(),C.n);C.f.applyAxisAngle(C.n,Math.atan2(V().crossVectors(C.f,g).dot(C.n),C.f.dot(g))*k);flat(C.f,C.n);for(const q of['d','h','ly','lf'])C[q]=mix(C[q],G[q],k)
  const o=over(C.n,0);cam.position.copy(o).addScaledVector(C.f,-C.d*wide).addScaledVector(C.n,C.h*(1+(wide-1)*.5)+(calm?0:.035)*Math.sin(T*.55));cam.up.copy(C.n);cam.lookAt(o.addScaledVector(C.n,C.ly).addScaledVector(C.f,C.lf));cam.updateMatrixWorld()}
// ---------------------------------------------------------------- touch, mouse, keys
window.planet={};const S={beat:'intro',t:0,idle:0,step:0,lit:lamps.filter(p=>p.lit).length},pt={on:false},keys={}
const A={get hero(){return hero},K,S,dec,bits,over,snd,cam,calm,seen,dogs,things,get T(){return T},dt:0,c:null};theme.setup(A)
const caption=$('#say');let said='';const say=t=>{if(t===said)return;said=t;if(t)caption.textContent=t;caption.classList.toggle('on',!!t)}
const go=b=>{stats.beats.push(b+' '+T.toFixed(1));S.beat=b;S.t=0;S.idle=0;S.step=0;say('')},running=()=>S.beat==='go'||S.beat==='free'
const joy=stick(calm),clock=()=>performance.now()
cv.addEventListener('pointerdown',e=>{if(pt.on)return;pt.on=true;pt.id=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch(_){}pt.x0=pt.x=pt.x1=e.clientX;pt.y0=pt.y=pt.y1=e.clientY;pt.t=clock();pt.t0=e.timeStamp;pt.far=0;pt.ball=false;if(throwable()){const s=ballScr();if(s[2]&&Math.hypot(s[0]-pt.x,s[1]-pt.y)<Math.max(34,s[3]*1.25)){pt.ball=B.held=true;pt.path=[[pt.x,pt.y,e.timeStamp]]}}snd.wake()})
cv.addEventListener('pointermove',e=>{if(!pt.on||e.pointerId!==pt.id)return;pt.x=e.clientX;pt.y=e.clientY;if(pt.ball){pt.path.push([pt.x,pt.y,e.timeStamp]);return}pt.far=Math.max(pt.far,Math.hypot(pt.x-pt.x1,pt.y-pt.y1));const dx=pt.x-pt.x0,dy=pt.y-pt.y0,l=Math.hypot(dx,dy),m=REACH+18;if(l>m){const k=1-m/l;pt.x0+=dx*k;pt.y0+=dy*k;joy.shift(dx*k,dy*k)}})
const up=e=>{if(!pt.on||e.pointerId!==pt.id)return;pt.on=false;joy.hide();snd.wake();if(pt.ball){pt.ball=B.held=false;if(e.type==='pointerup'&&throwable()){const l=pt.path,q=l.find(p=>e.timeStamp-p[2]<160)||l[0],w=[e.clientX-q[0],e.clientY-q[1]];   /* the last .16 s count, so one can aim first */ throwBall(...(Math.hypot(...w)>=14?swipe(...w,e.timeStamp-q[2]):swipe(e.clientX-l[0][0],e.clientY-l[0][1],e.timeStamp-l[0][2])))}return}if(e.type!=='pointerup')return;if(running()&&!busy()?pt.far<10&&e.timeStamp-pt.t0<320:pt.far<26)tap(e.clientX,e.clientY);else if(S.beat==='wait'||S.beat==='open'&&!S.opened){miss();S.idle=0}else if(S.beat==='go')S.idle=Math.min(S.idle,8)};for(const q of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(q,up)
for(const q of['touchstart','touchmove','gesturestart','dblclick','contextmenu'])document.addEventListener(q,e=>{if(!e.target.closest||!e.target.closest('button,#talk,#sheet,#album,#big'))e.preventDefault()},{passive:false})
const KEY={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
addEventListener('keydown',e=>{if(KEY[e.key]){keys[e.key]=1;e.preventDefault();snd.wake()}else if((e.key===' '||e.key==='Enter')&&e.target===body){snd.wake();if(busy())read.next();else if(S.beat==='intro'||S.beat==='wait')take();else if(S.beat==='open'&&!S.opened)S.open=true;else if(S.beat==='fire')night.end();else if(S.beat!=='guide'&&S.beat!=='photo')trick(hero)}else if(e.key==='Escape'){if(S.beat==='guide')leaveGuide();else if(S.beat==='fire')night.end()}});addEventListener('keyup',e=>delete keys[e.key]);addEventListener('blur',()=>{for(const k in keys)delete keys[k];pt.on=pt.ball=B.held=false})
$('#mute').onclick=()=>{const m=snd.mute();$('#mute').setAttribute('aria-pressed',m);$('#mute').setAttribute('aria-label',m?'เปิดเสียง':'ปิดเสียง')}
const scr=p=>{const q=p.clone().project(cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight,q.z<1&&p.clone().normalize().dot(cam.position)>R*.9]}
// how far the knob is pushed (0 to 1) as a speed: a flat stretch for the walk, one for the trot, one for the full run, soft slopes between them
const speed=u=>.32+.16*Math.min(1,u/.34)+.50*sm(.34,.50,u)+.12*clamp((u-.46)/.28,0,1)+1.05*sm(.72,.94,u),STROLL=.46
// what the finger wants: direction from the knob; [turn from straight ahead, speed]
function wish(){if(busy()||pt.ball||S.beat==='photo'||S.beat==='fire')return null;if(planet.push!==undefined)return planet.push?[planet.turn||0,speed(planet.push)]:null;let x=0,y=0;for(const k in keys){x+=KEY[k][0];y+=KEY[k][1]}if(x||y)return[Math.atan2(-x,y),speed(1)]
  if(!pt.on||pt.far<10&&clock()-pt.t<220)return null;const dx=pt.x-pt.x0,dy=pt.y-pt.y0,l=Math.hypot(dx,dy);if(running()){joy.show(pt.x1,pt.y1);joy.move(dx,dy)}return l<SLACK?null:[Math.atan2(-dx,-dy),speed(clamp((l-SLACK)/(REACH-SLACK-4),0,1))]}
function tap(x,y){if(S.beat==='photo')return;if(S.beat==='kiss'){if(S.t>.8)enough();return}if(S.beat==='fire'){if(S.t>1)night.end();return}if(S.beat==='guide'){if(read.open)read.next();return}if(S.beat==='intro'){go('wait');return}if(busy()){read.next();return}if(choosing()){choose(false);return}
  let best=null,bd=1e9;const tryIt=(p,size,fn,bonus=0)=>{const s=scr(p);if(!s[2])return;const far=p.distanceTo(cam.position),px=size*innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*far),d=Math.hypot(s[0]-x,s[1]-y),lim=Math.max(30,px),q=d/lim-bonus+far*.03;if(d<lim&&q<bd){bd=q;best=fn}}
  const ep=V().setFromMatrixPosition(env.matrix);if(S.beat==='wait')tryIt(ep,.34,take,.6);if(S.beat==='open'&&!S.opened)tryIt(ep,.55,()=>{S.open=true},.6)
  for(const p of things)tryIt(p.top,p.tap||.36,()=>p===box&&S.beat==='wait'?take():touch(p,true));for(const d of dogs)if(d.g.visible)for(const hh of d===KID?[.2,.5,.8]:d.person?[.25,.55,.85]:[.5])tryIt(over(d.n,d.tall*hh),.42,()=>S.beat==='wait'&&d!==hero?pick(d):d===teller()&&asks()&&!ask.back?openGuide():trick(d),d===KID&&cam.position.distanceTo(d.n.clone().multiplyScalar(R))<cam.position.distanceTo(MAN.n.clone().multiplyScalar(R))?.32:.12)
  if(best)best();else if(S.beat==='wait'||S.beat==='open'&&!S.opened)miss()
  else{const o=cam.position.clone(),v=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(o).normalize(),b=o.dot(v),q=b*b-(o.lengthSq()-R*R);if(q>0)theme.poke(o.addScaledVector(v,-b-Math.sqrt(q)),A)}}
// ---------------------------------------------------------------- things answer
function lamp(p,on=true){if(on===!!p.lit)return;p.lit=on?1:0;S.lit+=on?1:-1;if(!on)p.last=T;theme.light(p,on,A)}
function touch(p,tapped){A.c=over(p.n,p.h||.4);if(!tapped&&T-(p.last??-9)<2.4)return;p.last=T
  if(p.type==='light'){if(tapped&&p.lit&&S.beat!=='free')kick(p,1.4);else lamp(p,tapped?!p.lit:true);return}
  (theme.touch[p.type]||theme.touch[theme.same[p.type]]||theme.touch.other)(p,tapped,A)}
const hearts=(d,n=4)=>bits.burst(over(d.n,d.tall),SOFT?Math.ceil(n/3):n,{kind:1,color:HEART,size:.18,speed:.45,lift:.85,life:1.3})
function hello(d){if(d.joy>T)return;if(d===leader&&ask.done&&S.beat==='free')ask.back=T+6;d.joy=T+1.5;snd.hello(d.voice);hearts(d,3);if(d===hero&&S.beat==='wait')wiggle(1);if(d!==hero&&(d===host||d.end)&&!d.race&&S.beat==='free'&&!antic&&!busy()&&S.t>1)own(d,d.end&&!(d===host&&MOOD==='zoomies'))}
// a tap in free play: everybody does something of its own. The next tap counts when it is over; the stick makes it hurry
function trick(d){if(S.beat!=='free'||busy()){hello(d);return}if(d.trick||antic&&(antic.d===d||antic.w===d))return;if(d===MAN){greet();return}if(d===KID){tickle();return}if(calm||swap||wilds()||d.race||B.by===d||d.up>0){hello(d);return}
  if(d===leader&&ask.done)ask.back=T+8
  // quiet: a paw, and nothing else; the one it is about comes near first
  if(SOFT){d.joy=0;d.gaze=null;d.lid=0;d.blinkAt=undefined;if(d.shake)dried(d);if(antic)stopAntic();snd.hello(d.voice);S.tricks=(S.tricks||0)+1;if(d===dear&&d!==hero){antic={kind:'come',d,t:0,p:0};return}begin(d,d.act.wave?'hand':'bow');hearts(d,1);return}
  // zoomies of its own: rounds round everybody, unless the finger steers it
  if(d!==hero&&!antic&&(d.end||d===host&&MOOD==='zoomies')){d.joy=0;own(d,d.end);return}
  if(d===pal)stopFun();if(d.shake)dried(d);d.joy=0;d.gaze=null;d.lid=0;d.blinkAt=undefined
  // who lies down needs a free place as long as he is: where he stands, or a step to any side, else he hops. The others turn to the side with more room
  const k=d.does,flatOut=k==='roll',x=V().crossVectors(d.n,d.f),stand=[...others(d).map(o=>[o.n,o.rad]),...solid.filter(p=>p.h>.1).map(p=>[p.n,p.r]),...things.filter(p=>p.r).map(p=>[p.n,p.r*.8])],spot=(a,b)=>d.n.clone().addScaledVector(d.f,a/R).addScaledVector(x,b/R).normalize(),free=(n,s)=>{const w=d.f.clone().multiplyScalar(Math.cos(s*1.48)).addScaledVector(x,Math.sin(s*1.48));return Math.min(9,...[-.42,0,.42].flatMap(u=>{const p=n.clone().addScaledVector(w,u*d.tall/R).normalize();return stand.map(([m,r])=>gap(p,m)-r)}))-.2*d.tall}
  // (steps towards the viewer and into the middle of the picture, so that he is seen well)
  let best=null;if(flatOut){const c=flat(C.f.clone().negate(),d.n),q=V().crossVectors(d.n,c);for(const a of[0,.35,.7,1.05,1.4])for(const b of[0,.35,-.35,.7,-.7,1.05,-1.05])for(const s of[1,-1]){const n=d.n.clone().addScaledVector(c,a/R).addScaledVector(q,b/R).normalize(),z=scr(over(n,.2));if(!z[2]||z[0]<innerWidth*.24||z[0]>innerWidth*.76||z[1]>innerHeight-130)continue;const w=free(n,s);if(w<-.01)continue;const v=Math.min(.12,w)-Math.hypot(a,b)*.10-Math.abs(z[0]/innerWidth-.5)*.3;if(!best||v>best.v+.01)best={v,n,s,go:a||b}}}
  if(best)begin(d,k,best.s,best.go?best.n:null);else{const a=free(spot(0,.3),1),b=free(spot(0,-.3),1);begin(d,flatOut?'hop':k,a>b?1:-1)}snd.hello(d.voice);hearts(d,2);S.tricks=(S.tricks||0)+1}
const hurry=()=>{for(const d of dogs)if(d.trick)d.trick.fast=5}
function wiggle(a=1){wig.v+=11*a;kick(box,.7*a);snd.rustle()}
const miss=()=>{S.miss=(S.miss||0)+1;if(S.miss>2){S.miss=0;if(S.beat==='wait')take();else S.open=true}else wiggle(1.4)}
function take(){if(S.beat!=='wait'&&S.beat!=='intro'||swap)return;choose(false);go('take');bits.burst(V().setFromMatrixPosition(env.matrix),calm||SOFT?3:7,{kind:2,color:STAR,size:.13,speed:.8,lift:.4,life:.8});snd.rustle();snd.bell(2)}
// ---------------------------------------------------------------- reading: the dog's face is drawn once with the mouth shut and once open, from its own model
const read=talk({snd,calm,onEnd:()=>sheet.show()}),sheet=paper(letter,{onRead:()=>recite(),onClose(){S.leave=true;snd.pop(.8)}}),reader=dogs.find(d=>[d.name.toLowerCase(),d.model,d.role].includes((letter.reader||'').toLowerCase()))||first
// whoever talks moves the mouth with the words; the friend, seen close, has a whole living face (face.js)
const mien=alive(calm,SOFT)
function speak(dt){const d=GD?GD.who:read.open?read.dog:null;if(!d)return;if(GD)mien.step(d,dt,read.mouth*(SOFT?.6:1));else wear(d,null,read.mouth)}
// the head with its ears, from the skin itself: middle, half size, how far it comes forward
const headBox=d=>{const L=V().crossVectors(d.n,d.f),lo=[9,9,9],hi=[-9,-9,-9],o=over(d.n,0),v=V();d.g.traverse(m=>{if(!m.isSkinnedMesh||m.material.side===THREE.BackSide)return;const B=m.skeleton.bones.map(b=>/^(head|ear|jaw)/.test(b.name)),a=m.geometry.attributes;for(let i=0;i<a.position.count;i+=2){let k=0,w=-1;for(let j=0;j<4;j++)if(a.skinWeight.getComponent(i,j)>w){w=a.skinWeight.getComponent(i,j);k=a.skinIndex.getComponent(i,j)}if(!B[k])continue;m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).sub(o);[L,d.n,d.f].forEach((x,q)=>{const z=v.dot(x);lo[q]=Math.min(lo[q],z);hi[q]=Math.max(hi[q],z)})}})
  const c=[0,1,2].map(q=>(lo[q]+hi[q])/2);return{c:o.addScaledVector(L,c[0]).addScaledVector(d.n,c[1]-.02).addScaledVector(d.f,c[2]),r:Math.max(hi[0]-lo[0],hi[1]-lo[1])/2*1.24,deep:(hi[2]-lo[2])/4}}
function faces(d,both=true){const W0=innerWidth,H0=innerHeight,z=92,out=[],pc=new THREE.PerspectiveCamera(24,1,.1,20),hid=scene.children.filter(c=>c!==d.g&&c.visible),bg=scene.background,m0=cam.matrixWorldInverse.clone();hid.forEach(c=>c.visible=false);scene.background=new THREE.Color(theme.css['--name']);d.g.visible=true
  const u=d.bend,b0=u.uBend.value.clone(),f0=u.uFade.value;u.uFade.value=1;u.uBend.value.set(0,1,0,0);lineU.uRes.value.set(z,z)
  for(const m of both?[0,1]:[0]){d.mx.update(0);speak(d,m,0);if(SOFT)wear(d,look('rest'),m?.6:0,1,false);d.g.updateMatrixWorld(true);const h=d.g.getObjectByName('head').getWorldPosition(V()),s=d.tall/.72;pc.up.copy(d.n);if(d.fit){const q=headBox(d);h.copy(q.c);pc.position.copy(h).addScaledVector(d.f,q.r/Math.tan(12*Math.PI/180)+q.deep).addScaledVector(d.n,.05*s);pc.lookAt(h)}else{pc.position.copy(h).addScaledVector(d.f,1.62*s).addScaledVector(d.n,.10*s);pc.lookAt(h.addScaledVector(d.f,.1))}pc.updateMatrixWorld()
    r.setViewport(0,0,z,z);r.setScissor(0,0,z,z);r.setScissorTest(true);r.render(scene,pc);const c=document.createElement('canvas'),k=z*Q.pr;c.width=c.height=184;c.getContext('2d').drawImage(cv,0,cv.height-k,k,k,0,0,184,184);out.push(c)}
  r.setScissorTest(false);r.setViewport(0,0,W0,H0);lineU.uRes.value.set(W0,H0);scene.background=bg;hid.forEach(c=>c.visible=true);u.uBend.value.copy(b0);u.uFade.value=f0;return out}
const busy=()=>read.open||sheet.open;function recite(){S.leave=false;read.start(letter,reader,reader.pic);snd.wake()}
$('#reread').onclick=()=>{snd.wake();if(S.beat==='fire'){night.after=()=>sheet.show();night.end();return}if(S.beat==='guide'){leaveGuide(()=>sheet.show());return}if(!busy()&&S.beat!=='photo')sheet.show()}
// ---------------------------------------------------------------- moving about
// walk, trot (the run clip) and full run: whichever clip fits the speed best, with some room so it does not flip to and fro. A pet without them runs slower or faster
function gait(d,rest='idle'){if(d.trick){d.v=0;return}const v=d.v,now=d.now;if(v>(d.stroll?.06:.16)){const w=d.stroll&&v<Math.sqrt(d.stroll*d.pace)*(now==='walk'?1.04:.92),q=!w&&d.sprint&&v>Math.sqrt(d.sprint*d.pace)*(now==='dash'||now==='zoom'?.98:1.05),z=q&&d.act.zoom&&v>Math.sqrt(d.sprint*d.zoom)*(now==='zoom'?.94:1.06);dried(d);d.play(w?'walk':z?'zoom':q?'dash':'run',.18,clamp(v/(w?d.stroll:z?d.zoom:q?d.sprint:d.pace),.35,2.4))}
  else if(drying(d));else if(d.joy>T)d.play('happy',.2);else d.play(rest,rest==='sit'?.4:.26)}
// turning on the spot
const pivot=(d,sp)=>d.play(d.stroll?'walk':'run',.2,d.stroll?sp*2.4:sp)
// a wet dog that stands shakes itself once: true while it does. Walking on always comes first
const dried=d=>{if(d.shake){d.shake=0;if(!d.act.shake)d.lean=0}}
function drying(d){if(SOFT||d.person){d.wet=0;return false}if(!d.shake){if(d.wet<.5||W.wet(d.n)>-.05||d.up>0)return false;d.wet=0;if(calm)return false;d.shake=T+d.shakes;d.drip=0;snd.shake()}
  if(T>=d.shake){dried(d);return false}const u=1-(d.shake-T)/d.shakes,e=sm(0,.25,u)*(1-sm(.7,1,u));if(d.act.shake)d.play('shake',.12,2);else{d.play('idle',.12);d.lean=.24*e*Math.sin(T*42)}
  if((d.drip-=A.dt||.016)<0&&e>.3){d.drip=.05;for(let i=0;i<3;i++){const a=rnd()*6.28,o=flat(V(rnd()-.5,rnd()-.5,rnd()-.5),d.n);bits.add(over(d.n,d.tall*(.35+.35*rnd())).addScaledVector(d.f,(rnd()-.5)*.3),{v:o.multiplyScalar(1.1+rnd()*.7).addScaledVector(d.n,.6+rnd()*.8),g:4.5,life:.6,size:.05+rnd()*.03,floor:1,color:DROPS[i%2],fade:.3})}}return true}
function walk(d,n,v,dt,stop=.05){const l=gap(d.n,n);if(l<stop){d.v=mix(d.v,0,ease(12,dt));gait(d);return true}const o=d.face(round(d,flat(n.clone().sub(d.n),d.n),l<.5?[]:solid,.6,1.35),dt*(l<.5?9:6));d.v=mix(d.v,Math.min(v,l*3.2+.25)*(o>1.2?.12:o>.5?.5:1),ease(9,dt));d.move(Math.min(l,d.v*dt));if(l>.5)d.push(solid);gait(d);return false}
const NP=70,prints=Array.from({length:NP},()=>dec.slot()),pa=new Float32Array(NP);let pi=0
const DROPS=theme.drops||['#FFFFFF','#FFFFFF']
// a paw sets down in the water: drops, a ring, a soft sound; k: 0 walk, 1 trot, 2 full run
function paddle(d,n,deep,k){W.ripple(n);const m=(d===hero?1:.45)*(.35+.65*sm(0,.22,deep));snd.paddle(k,m);d.wet=Math.min(1,d.wet+[.17,.22,.28][k]);d.soles=9
  for(let i=0;i<(calm?1:[2,4,6][k]);i++)bits.add(over(n,.03),{v:flat(V(rnd()-.5,rnd()-.5,rnd()-.5),n).multiplyScalar(.35+.25*k*rnd()).addScaledVector(d.f,d.v*(.15+.25*rnd())).addScaledVector(n,[.7,1.1,1.5][k]*(.6+.6*rnd())),g:4.4,life:.55+.1*k,size:.05+.02*k+rnd()*.03,floor:1,color:DROPS[i%2],fade:.3})}
function splash(d,n=18){const c=d.n;for(let i=0;i<3;i++)W.ripple(c.clone().addScaledVector(flat(V(rnd()-.5,rnd()-.5,rnd()-.5),c),.02*i).normalize());snd.splash(.9);d.wet=1;d.soles=10;for(let i=0;i<(calm?4:n);i++){const a=i/n*6.283,x=V().crossVectors(c,d.f),o=d.f.clone().multiplyScalar(Math.cos(a)).addScaledVector(x,Math.sin(a));bits.add(over(c,.05).addScaledVector(o,.15),{v:o.multiplyScalar(.9+rnd()*.9).addScaledVector(c,1.5+rnd()*1.3),g:4.6,life:.85,size:.07+rnd()*.06,floor:1,color:DROPS[i%2],fade:.3})}}
function track(d,dt){if(d.person)return;d.steps+=d.v*dt;if(d.wet>0)d.wet=Math.max(0,d.wet-dt*.02);if(d.v<.14||d.up>.03)return;if(d.steps>(d.v<.7?.13:.17)){d.steps=0;d.side*=-1;const n=d.n.clone().addScaledVector(V().crossVectors(d.n,d.f),d.side*d.print*.3).addScaledVector(d.f,-.03).normalize(),deep=W.wet(n);if(deep>.02){paddle(d,n,deep,d.v<.7?0:d.v<1.35?1:2);return}
   const w=d.soles>0?.25+.05*d.soles--:0,i=pi++%NP;pa[i]=.55+.5*w;dec.set(prints[i],n,d.f,d.print,d.print,w?theme.wetPrint||theme.print:theme.print,pa[i],2)
   if(!w&&d.v>.6&&rnd()<.6)bits.add(over(n,.03),{v:d.f.clone().multiplyScalar(-.35).addScaledVector(d.n,.55),g:3,size:.09,life:.42,color:theme.dust,a:.9})}}
// the way to the one who waits from where n is: along the path while it still lies ahead, straight to her when she is near or somebody came round the back
let back2=false;const NYT=3.05,where=n=>Math.atan2(n.dot(W.E2),n.dot(W.E1)),round2=n=>{const t=where(n);back2=back2?t<-1.2||t>2.7:t<-1.7;return back2&&t<0},lead=n=>{const t=where(n);return flat((t>2.6||t<-1.2&&back2?MARK.host.clone():at(t+.42)).sub(n),n)}
const progress=()=>{const t=where(hero.n);return clamp(t<=2.6&&!(back2&&t<0)?t/NYT:1-gap(hero.n,MARK.host)/(NYT*R),0,1)}
// how far Niji still has to run, in his own paw prints: along the path, not through the planet
const steps=()=>{const n=hero.n,t=where(n);return(t>2.6||back2&&t<0?gap(n,MARK.hero):R*(3.03-t-.42+Math.hypot(.42,Math.asin(clamp(n.dot(W.AX),-1,1)))))/STEPS}
// glowing prints always lead from Niji along the way; they stand on the ground and he runs over them
const hints=Array.from({length:9},()=>dec.slot());let hintA=0,hintP=0
function hint(on,dt){hintA=mix(hintA,on,ease(3,dt));if(hintA<.01&&!on){for(const i of hints)dec.alpha(i,0);return}
  const STEP=.40;let f=lead(hero.n);hintP+=hero.v*dt*hero.f.dot(f);const c=Math.floor(hintP/STEP),n=hero.n.clone(),go=l=>{f=lead(n);n.multiplyScalar(Math.cos(l/R)).addScaledVector(f,Math.sin(l/R)).normalize()};go(.62+STEP-(hintP-c*STEP))
  hints.forEach((i,k)=>{if(k)go(STEP);f=lead(n);const near=gap(n,MARK.host)<.7,x=V().crossVectors(n,f),w=.5+.5*Math.sin(T*4.2-k*.75),u=(k+1-(hintP/STEP-c))/9,z=.155*(.88+.2*w);dec.set(i,n.clone().addScaledVector(x,((k+c)%2?1:-1)*.022).normalize(),f,z,z,theme.hint,near?0:hintA*(.55+.45*w)*sm(0,.12,u)*(1-sm(.72,1,u)),2)})}
// bend a wish round what stands ahead
function round(d,dir,list,far,k){for(const p of list){const l=gap(p.n,d.n),m=p.r+d.rad;if(l<m+far){const to=flat(p.n.clone().sub(d.n),d.n),c=to.dot(dir);if(c>.2)dir.applyAxisAngle(d.n,(V().crossVectors(dir,to).dot(d.n)>0?-1:1)*c*k*(1-sm(m,m+far,l)))}}return dir}
const bodies=()=>{const l=solid.slice();if(porter&&!porter.race)l.push(porter.solid);if(kState!=='run'&&!pal.race)l.push(pal.solid);if(S.beat==='free'&&!host.race)l.push(host.solid);if(KID&&S.beat==='free')l.push(KID.solid);return l}
// a light hand on the wheel: a drag that is roughly along the path is drawn to the path, any other drag is left alone
function help(want){const n=hero.n,tt=Math.atan2(n.dot(W.E2),n.dot(W.E1));if(want.dot(along(tt))<0)return
  const to=flat(at(tt+.42).sub(n),n),a=Math.atan2(V().crossVectors(want,to).dot(n),want.dot(to)),k=1-sm(.45,1.0,Math.abs(a));if(k>0)want.applyAxisAngle(n,a*k*.75)}
// A finger that pushes roughly along the way holds the way until it turns by itself: what bends the pet aside also turns the camera, and must not turn the wish
let lane=null;function hold(want,u){const n=hero.n,to=lead(n),a=Math.atan2(V().crossVectors(want,to).dot(n),want.dot(to));if(lane!==null&&Math.abs(u-lane)>.4)lane=null;if(lane===null&&Math.abs(a)<.6)lane=u;if(lane===null)return help(want);want.copy(to).applyAxisAngle(n,clamp(u,-.5,.5)*.2)}
// nobody runs past the house: beside it, or 2 s close by, the last steps go by themselves
let nearT=0;function door(dt){const l=gap(hero.n,host.n),t=where(hero.n);nearT=l<3.6&&S.steered?nearT+dt:0;if(l<3.3&&t>2.5||l<3.3&&t<-2.5||nearT>2)S.door=true}
let fast=0
let stuck=0,stuckG=999;function steer(dt){if(smooch()){if(wish())enough();return}if(antic&&antic.kind==='nuzzle'&&antic.d===hero){if(wish())stopAntic();else return}let w=wish();if(w&&hero.trick){hero.trick.fast=5;w=null}const B=bodies();if(S.beat==='go')door(dt);else S.door=false;if(!w)lane=null;if(S.door)w=null;S.auto=S.beat==='go'&&(S.door||!w&&!pt.on&&S.idle>12);
  if(S.auto){const d=lead(hero.n),l=steps();if(l<stuckG-1.5){stuckG=l;stuck=0}else stuck+=dt;if(stuck>1.6){for(let i=B.length;i--;)if((B[i].r||0)<.9)B.splice(i,1);if(stuck>3.4){stuck=0;stuckG=l}}round(hero,d,B,.75,1.35);const o=hero.face(d,dt*3);hero.v=mix(hero.v,(S.door?(SOFT?.7:1.3):l>92?1:STROLL)*(o>1.2?.5:1),ease(3,dt))   /* he walks; only from the far side of the planet he trots */}else{stuck=0;stuckG=999}
  if(S.auto);else if(kState==='run'&&pal.up<.1)B.push({n:pal.n,r:pal.rad});if(w){const want=flat(W.turn(C.f,C.n,w[0]),hero.n);if(S.beat==='go')hold(want,w[0]);round(hero,want,S.beat==='go'?B.filter(b=>b.n!==pal.n):B,.75,1.15);const o=hero.face(want,dt*(4.2+hero.v));hero.v=mix(hero.v,w[1]*(o>1.6?.35:1),ease(3.6,dt));S.idle=0}
  else if(!S.auto){hero.v=mix(hero.v,0,ease(4.2,dt));if(hero.v<.02)hero.v=0}
  const p=hero.n.clone();hero.move(hero.v*dt);hero.push(B);const real=gap(p,hero.n)/Math.max(dt,.001);if(real<hero.v*.35)hero.v=Math.max(real,hero.v*(1-3*dt));gait(hero);track(hero,dt)
  G.n.copy(hero.n);const s=clamp(hero.v/1.6,0,1),q=flat(C.f.clone(),hero.n),a=hero.angle(q)*-1;G.f.copy(q).applyAxisAngle(hero.n,Math.sin(a)*s*(calm?.35:.62));flat(G.f,G.n)
  let lift=0;for(const p of solid){if(!p.lift)continue;const e=p.n.clone().sub(hero.n),z=-e.dot(C.f)*R,x=Math.abs(e.dot(V().crossVectors(C.n,C.f)))*R;if(z>.1&&z<4.4&&x<p.r+.35)lift=Math.max(lift,(1-sm(p.r,p.r+.35,x))*p.lift)}
  fast=mix(fast,s,ease(1.5,dt));shot((3.75+.50*fast)*HK,2.15*HK+lift,.62*HK,.55,4.2);if(MAN&&S.beat==='go'){const k=1-sm(3.4,6.4,gap(hero.n,MAN.n));G.h+=1.15*k;G.d+=.7*k;G.ly+=.30*k}   /* over the back of who runs, so that he is seen waving */
  if(hero.v>.25)for(const p of things)if(p.auto&&!(p.type==='light'&&p.lit)&&gap(p.n,hero.n)<p.auto)touch(p)}
// Kumo runs where Niji has been, a little behind and to the side
const trail=[],aim=V();let kState='sit',kT=0,kSide=1
let turnF=null,turning=0;function follow(dt){if(turnF)turning=mix(turning,clamp(turnF.angleTo(hero.f)/dt/2.2,0,1),ease(turning<.5?6:2,dt));turnF=(turnF||V()).copy(hero.f);if(!trail.length||gap(trail[trail.length-1],hero.n)>.12){trail.push(hero.n.clone());if(trail.length>60)trail.shift()}
  if(kState==='sit'){pal.v=0;gait(pal,'sit');if(gap(pal.n,hero.n)<1.75){kState='up';kT=0;pal.joy=T+.95;snd.hello(pal.voice);hearts(pal)}return}
  kT+=dt;if(kState==='up'){pal.face(hero.n.clone().sub(pal.n),dt*3);gait(pal);if(kT>.95)kState='run';return}
  if(antic&&antic.d===pal||pal.race||pal.trick)return;if(fun||frolic(dt)){if(fun)play2(dt);return}
  const left=V().crossVectors(hero.n,C.f),off=pal.n.clone().sub(hero.n).dot(left)*R
  // stay on the side Kumo is already on, seen from the camera, and move out quickly when in front of Niji. Now ahead, now beside, now a little behind
  if((slotIn-=dt)<0){const q=SLOTS.filter(x=>x!==slot);slot=q[Math.random()*q.length|0];slotIn=slot[1]+Math.random()*slot[1]}
  if(off*kSide<-.25)kSide=-kSide;const z=pal.n.clone().sub(hero.n).dot(C.f)*R,past=z<0&&off*kSide<.62,ahead=past?z+.35:slot[0]*(1-.5*turning)*sm(.25,.6,off*kSide)-.1,goal=hero.n.clone().addScaledVector(C.f,ahead/R).addScaledVector(left,kSide*((past?1.05:.78)+fat('pal')+fat('hero')+.5*turning+.05*Math.sin(T*.8)+.5*(1-sm(.25,.7,off*kSide)))/R).normalize();aim.lengthSq()&&gap(aim,goal)<3?aim.lerp(goal,ease(5,dt)).normalize():aim.copy(goal);const l=gap(pal.n,aim);lag=gap(pal.n,hero.n)>2||!shown2()?lag+dt:0
  // left behind something: small things no longer hold him up, then nothing does
  const B=lag>2?[]:lag>.8?bodies().filter(b=>b.r>.9):bodies()
  if(l>.22||hero.v>.2){const d=aim.clone().sub(pal.n).multiplyScalar(R).addScaledVector(hero.f,.55*hero.v),e=round(pal,flat(d,pal.n),B,.7,1.2),o=pal.face(e,Math.min(dt*5,Math.abs(pal.angle(e))*ease(5.5,dt)));pal.v=mix(pal.v,clamp(l*1.8+hero.v*.9,.25,gap(pal.n,hero.n)>1.9?4.2:3.6)*(o>1.2?.3:1),ease(4,dt));kT=1}else pal.v=mix(pal.v,0,ease(5,dt))
  if(pal.v<.03)pal.v=0;pal.move(pal.v*dt);apart(pal,by());pal.push(B);if(pal.v<.06&&hero.v<.1&&kT<5&&kT>1.2)pal.face(hero.n.clone().sub(pal.n),dt*1.2);gait(pal,kT>6?'sit':'idle');track(pal,dt)
  // over the stream in one leap, or right through it
  if(!calm&&!SOFT&&pal.v>1&&pal.up===0&&(leapIn-=dt)<0&&W.wet(pal.n,'stream')<-.12&&W.wet(pal.n.clone().addScaledVector(pal.f,.55/R).normalize(),'stream')>0){leapIn=3;if(Math.random()<.6)spring(pal,2.3)}}
// what he does on the way. Chosen by place and mood, by chance, never the same twice in a row; short, always in sight, and never where Niji wants to go
const SLOTS=[[1.45,3],[.62,2.2],[.16,.8]];let lag=0,slot=SLOTS[0],slotIn=5,leapIn=0,fun=null,slotT=0,funIn=1.6,lost=0;const shown2=()=>{const s=scr(over(pal.n,.5));return s[2]&&s[0]>-10&&s[0]<innerWidth+10&&s[1]<innerHeight+20};const spring=(d,v)=>{d.hv=v;d.up=.001}
const funs=[]           // a log for the tests
function frolic(dt){if(calm||SOFT||busy()||kT>6)return false;funIn-=dt*(hero.v>.2?1:.55);if(!shown2()||funIn>1.5||funIn>0&&(slotT+=dt)<.15)return false;slotT=0;const early=funIn>0;if(!early)funIn=.4;const near=gap(hero.n,host.n);if(S.beat==='go'&&near<4.2||S.beat==='free'&&near<1.6||gap(pal.n,hero.n)>2.2||pal.up>0)return false
  const F=theme.fun,c=[],go=hero.v>.25,add=(k,w,o={})=>{if(!funs.slice(-3).includes(k)&&w>0)c.push([w,k,o])},ok=(n,l)=>{const d=n.clone().sub(hero.n),z=d.dot(hero.f)*R,q=scr(over(n,.2));return gap(pal.n,n)<l&&gap(hero.n,n)>.7&&(!go||z>.35+.45*hero.v+.5*Math.max(0,hero.v-1.2))&&q[2]&&q[0]>5&&q[0]<innerWidth-5}
  if(F){const j=F.jump(K),p=F.pool(),reach=2.4+.5*hero.v;if(j&&ok(j.n,reach))add('jump',7,{at:j});if(ok(p,reach))add('pounce',8,{n:p});const q=!early&&F.chase(K,pal.n);if(q&&ok(q.n,2.2))add('chase',2.4,{at:q})}
  if(early&&!c.length)return false;if(early);else{if(hero.v<1.4)add('bow',2.2);if(go)add('look',1.6);add('spin',1.3);if(go)add('cross',1.6)}
  let x=Math.random()*c.reduce((a,b)=>a+b[0],0);for(const[w,k,o]of c)if((x-=w)<0){fun={k,t:0,p:0,s:kSide,...o};funs.push(k);lost=0;return true}return false}
const stopFun=()=>{if(!fun)return;fun=null;pal.air=false;funIn=(hero.v>1.3?.9:1.6)+Math.random()*2;kT=1;aim.copy(pal.n);slot=SLOTS[0];slotIn=3},FRONT=(a,s)=>{const f=hero.v>.25?flat(hero.f.clone().addScaledVector(C.f,.6),hero.n):flat(C.f.clone(),hero.n);return hero.n.clone().addScaledVector(f,a/R).addScaledVector(V().crossVectors(hero.n,f),s/R).normalize()}
// run to n without slowing down; true when there
function rush(n,v,dt,stop,skip){const l=gap(pal.n,n);if(l<stop)return true;const B=bodies().filter(b=>b!==skip),o=pal.face(round(pal,flat(n.clone().sub(pal.n),pal.n),B,.5,1.1),dt*8);pal.v=mix(pal.v,v*(o>1.2?.35:1),ease(5,dt));pal.move(Math.min(l,pal.v*dt));apart(pal,[hero,host]);pal.push(B);gait(pal);track(pal,dt);return false}
function fly2(to,h,D,dt){const u0=fun.u||0,u=fun.u=Math.min(1,u0+dt/D);if(!u0){fun.a=pal.n.clone();pal.air=true;snd.puff()}pal.n.lerpVectors(fun.a,to,u).normalize();pal.f.lerp(flat(to.clone().sub(fun.a),pal.n),.3);flat(pal.f,pal.n);pal.up=4*h*u*(1-u);pal.play(pal.act.dash?'dash':'run',.12,.75);if(u<1)return false;pal.up=0;pal.air=false;fun.u=0;return true}
function play2(dt){const q=fun,far=gap(pal.n,hero.n);q.t+=dt;q.w=(q.w||0)+dt;const s=scr(over(pal.n,.5));lost=!s[2]||s[0]<-10||s[0]>innerWidth+10?lost+dt:0
  if(!pal.air&&(far>3.4||lost>.6||q.t>4.2||!running()||S.beat==='go'&&gap(hero.n,host.n)<3.2||q.p>0&&far<.72&&q.k!=='pounce'&&q.k!=='spin')){stopFun();return}
  const V0=Math.max(2.5,hero.v+1.35),next=()=>{q.p++;q.w=0}
  if(q.k==='jump'){const b=q.at,f=q.f||=(b.f.dot(hero.v>.25?hero.f:pal.f)>0?1:-1)*1,z=x=>b.n.clone().addScaledVector(b.f,f*x/R).normalize();if(q.p===0){if(rush(z(-.70),V0,dt,.24,b))next();else if(q.w>1.9)stopFun()}else if(q.p===1){if(fly2(z(.80),.62,.50,dt)){pal.v=V0;touch(b);bits.burst(over(pal.n,.05),6,{size:.12,speed:.7,lift:.4,g:1.4,life:.5,color:theme.dust});snd.puff();funs.push('jump!');next()}}else if(rush(z(1.4),V0,dt,.3,b)||q.w>.35)stopFun();return}
  if(q.k==='pounce'){if(q.p===0){const e=q.n.clone().addScaledVector(flat(pal.n.clone().sub(q.n),q.n),.98/R).normalize();if(gap(pal.n,q.n)<1.05||rush(e,V0,dt,.14))next();else if(q.w>1.8)stopFun()}else if(q.p===1){if(fly2(q.n,.55,.44,dt)){pal.v=0;splash(pal,22);hearts(pal,2);funs.push('pounce!');next()}}
    else{pal.v=0;pal.play('happy',.12,1.5);if((q.drop=(q.drop||.22)-dt)<0&&q.w<.75){q.drop=.22;paddle(pal,pal.n,.2,1)}if(q.w>.95)stopFun()}return}
  if(q.k==='chase'){const p=q.at;if(q.p===0){if(rush(p.n,V0,dt,.42,p)){spring(pal,2.5);if(p.home)p.up=1.4;else touch(p);snd.pop(1.2);next()}else if(q.w>1.5)stopFun()}else{pal.move(pal.v*dt);apart(pal,[hero,host]);pal.v=mix(pal.v,.8,ease(2,dt));gait(pal);if(pal.up===0)stopFun()}return}
  if(q.k==='spin'){if(!q.p){next();spring(pal,1.7);snd.hello(pal.voice)}const v=6.283/.62*dt;pal.v=mix(pal.v,Math.max(.2,hero.v),ease(6,dt));pal.n.addScaledVector(hero.f,hero.v*dt/R).normalize();pal.f.applyAxisAngle(pal.n,v*q.s);flat(pal.f,pal.n);apart(pal,[hero,host]);pal.push(bodies());pal.play('happy',.12,1.6);if(q.w>.62){hearts(pal,2);stopFun()}return}
  // run ahead first, then: change sides, look back and wait, or bow
  const side=.82+fat('pal')+fat('hero');if(q.p===0){const n=FRONT(q.k==='cross'?1.75:1.9,(q.k==='cross'?-q.s:q.s)*side);if(q.k==='cross'&&gap(pal.n,hero.n)<1.2&&hero.v>.3){if(rush(FRONT(2.0,q.s*.55),V0,dt,.3))next()}else if(rush(n,V0,dt,.3)){if(q.k==='cross'){kSide=-q.s;stopFun();return}next()}if(q.w>1.7)stopFun();return}
  if(q.k==='cross'){if(rush(FRONT(1.7,-q.s*side),V0,dt,.35)||q.w>1.2){kSide=pal.n.clone().sub(hero.n).dot(V().crossVectors(hero.n,C.f))>0?1:-1;stopFun()}return}
  pal.v=mix(pal.v,0,ease(10,dt));if(pal.v<.05)pal.v=0;pal.move(pal.v*dt);const o=pal.face(flat(hero.n.clone().sub(pal.n),pal.n),dt*9);if(o>.35){pivot(pal,.8);return}
  if(q.k==='bow'){if(!q.b){q.b=q.w;snd.hello(pal.voice)}pal.play(pal.act.bow?'bow':'happy',.14,1.25);if(q.w-q.b>1.38)stopFun()}else{gait(pal);if(far<1.35||q.w>1.7)stopFun()}}
// three circles per dog, front, middle and hind: whoever comes second gives way
function apart(d,others){for(const o of others)for(const a of[.24,0,-.20])for(const b of[.28,0,-.24]){const p=o.n.clone().addScaledVector(o.f,a/R).normalize(),q=d.n.clone().addScaledVector(d.f,b/R).normalize(),l=gap(p,q),m=d.rad+o.rad;if(l<m){d.n.addScaledVector(flat(q.sub(p),d.n),Math.min(m-l,.05)/R).normalize();flat(d.f,d.n)}}}
// Sunny: waves by the mailbox, sees them off, then comes round to the house while nobody looks
let sAt='post',sW=1.2
function keeper(dt){if(!porter||antic&&antic.d===porter||porter.race||S.beat==='photo'||S.beat==='guide'||S.beat==='fire')return;const b=S.beat
  if(sAt==='post'){porter.v=0;if(b==='go'&&!seen(porter.n)&&!seen(MARK.behind)||b==='arrive'||b==='zoom'||b==='meet'||b==='kiss'){porter.put(MARK.behind,back(3.3));sAt='house';porter.play('sit',.01)}
    else if(b==='take'){porter.play('happy',.2);if(!S.sh&&S.t>1){S.sh=1;hearts(porter);snd.hello(porter.voice)}}
    else{if(b==='go')porter.face(hero.n.clone().sub(porter.n),dt*1.6);sW-=dt;if(sW<-2.45)sW=b==='go'?.5:3.2;if(porter.joy>T)porter.play('happy',.2);else porter.play(sW<0?'wave':'sit',.3)}return}
  if(b==='go'||b==='zoom'||b==='meet'||b==='kiss'||MOOD==='slowBlink'&&(b==='arrive'||b==='rub')){porter.v=0;porter.play('sit');return}
  if(b==='free'){const m=homeOf(porter,'keeper');if(gap(porter.n,m)>.12){walk(porter,m,1.4,dt);apart(porter,by());return}porter.v=0;const l=gap(porter.n,hero.n);if(S.moved&&l<2.6)porter.face(hero.n.clone().sub(porter.n),dt*.9);if(porter.joy>T)porter.play('happy',.2);else porter.play('sit',.4);return}
  toRow(porter,'keeper',by(),dt)}
// ---------------------------------------------------------------- help on the screen, one thing at a time
const G2=guide(),EP=V();let near=0;function helpers(now,t){round2(hero.n);const e=now==='wait'&&t>1.4&&!shy()||now==='open'&&!S.opened&&t>.9;let h=null;if(e){const s=scr(EP.setFromMatrixPosition(env.matrix));h=[s[0]+8,s[1]+10]}else if(read.open&&read.quiet>4&&!read.acts){const b=$('#talk').getBoundingClientRect();h=[b.right-34,b.bottom-34]}if(shy()&&hail.loud&&T-hail.t>.7&&ask.at)h=[ask.at[0]+16,ask.at[1]+18];const bh=ballHint();if(bh){const s=ballScr();h=[s[0]+4,s[1]+6]}G2.hand(h,bh)
  const told=now==='guide'&&!hailing,may=mayPick()&&(now==='free'||t>1&&!shy());swapB.hidden=!may&&!swap&&!told;shotB.hidden=!(now==='free'&&may&&!race&&!choosing()||told||now==='fire'&&night.k===1&&!night.off);shotB.classList.toggle('solo',now==='fire');fireB.hidden=SOFT||!(now==='free'&&may&&!race&&!choosing()||told);boneB.hidden=!(BN.n&&now==='free');if(BN.cheer>0&&T>BN.cheer+20)shotB.classList.remove('call');asking(now);if(!may&&choosing())choose(false)
  const run=now==='go'&&(S.steered||S.auto||S.t>5);G2.way(run||now==='go'?progress():1,run);skip.hidden=!/^(go|zoom|kiss|arrive|rub|give|lights)$/.test(now)||!!S.cut||SOFT&&now!=='go'
  // the badge: at the edge of the picture while the one who waits is out of sight, above her head once she is there; the steps count down until he stands beside her
  const come=!SOFT&&(now==='arrive'||now==='give'&&t<1.5&&!MAN&&MOOD!=='slowBlink');let show=false,a=0,at2=null;if(run&&!joy.ghost||come){const s=scr(over(host.n,host.tall+.23)),out=!s[2]||s[0]<20||s[0]>innerWidth-20||s[1]<150||s[1]>innerHeight-20;show=!S.cut;if(out&&!come){const d=lead(hero.n);a=Math.atan2(-V().crossVectors(C.f,d).dot(hero.n),C.f.dot(d))}else at2=s}
  // the ball out of sight or far: the same arrow with the ball on it
  let bn=0;if(ball&&now==='free'&&!hush()&&S.moved&&!busy()&&!B.by&&B.s==='lie'&&!choosing()&&!(SOFT&&(antic||!B.throws))){const s=ballScr(),out=!s[2]||s[0]<-4||s[0]>innerWidth+4||s[1]<140||s[1]>innerHeight+4,l=gap(hero.n,B.n);if(out||l>2.6){show=true;bn=Math.max(1,l/STEPS);if(out){const d=flat(B.n.clone().sub(hero.n),hero.n);a=Math.atan2(-V().crossVectors(C.f,d).dot(hero.n),C.f.dot(d))}else at2=s}}G2.ball(bn>0)
  G2.arrow(a,show,at2);if(show)G2.steps(bn||(now==='give'?0:Math.max(1,steps())),A.dt||.016)}
// straight to the letter: a short veil, and everybody already stands at the house
const skip=$('#skip'),veil=$('#veil');skip.onclick=()=>{if(S.cut)return;S.cut=1;snd.wake();snd.bell(3);veil.classList.add('on');setTimeout(()=>{stopAntic();hero.lid=host.lid=0;const b=back(3.05);hero.put(MARK.hero,b);host.put(MARK.host,b);if(KID)KID.put(MARK.with,b);pal.put(MARK.pal,b);pal.row=true;pal.v=hero.v=0;kState='run';if(porter){porter.put(MARK.keeper,b);sAt='house';porter.row=true;porter.v=0}pt.on=false;joy.hide()
   envMode='show';for(const p of lamps)if(!p.lit){p.lit=1;S.lit++;theme.lit?.(p)}go('open');G.n.copy(at(2.98+BACK,MID));G.f.copy(along(2.98+BACK));row();G.k=1.6;C.n.copy(G.n);C.f.copy(G.f);for(const q of['d','h','ly','lf'])C[q]=G[q];C.d+=1.4;snd.harp();setTimeout(()=>veil.classList.remove('on'),60)},300)}
// ---------------------------------------------------------------- what the one who waits does of its own: cast.js says which. zoomies: runs wild round everybody; slowBlink: blinks slowly, then rubs along the hero
let antic=null;const others=d=>dogs.filter(x=>x!==d)
const bodyOf=(d,extra)=>[.42,.10,-.28].map(a=>({n:d.n.clone().addScaledVector(d.f,a*Math.sqrt(d.tall/.72)/R).normalize(),r:d.rad+extra}))
const flesh=(list,extra)=>list.flatMap(d=>bodyOf(d,extra)),walls=(x,least=0)=>solid.filter(p=>gap(p.n,MARK.host)<6&&p.r>least).map(p=>({n:p.n,r:p.r+x}))
// rings close round the hero (round everybody who sits near him in free play), an eight in the open place beside them, home. She starts on the side where nobody is
// end: the wild round once the letter is closed: longer, round everybody who is near, whoever runs it
function wildWay(d,end){const story=S.beat==='zoom',O=others(d),near=story?[hero,pal]:gap(hero.n,MARK.host)>3.2&&d!==pal?[]:O.filter(o=>gap(o.n,hero.n)<2.4),c=V();near.forEach(o=>c.add(o.n));if(!near.length)c.copy(at(2.84,0));c.normalize();const r=Math.max(1.06,...near.map(o=>gap(o.n,c)+o.rad+d.rad+.34))
  const po=(story?host:pal).n.dot(W.AX)-c.dot(W.AX),side=(po>0?-1:1)*(gap(pal.n,c)<2.4&&!story?.07:0),front=at(2.98,side),far=at(2.60,side),e=gap(front,c)>gap(far,c)?front:far,home=d===pal?pal.n.clone():MARK[d.role]
  const ring=wild({from:d.n,face:d.f,c,r,e:end&&near.length?null:e,ef:back(3.0),home,homeF:flat(back(3.05),home.clone()),calm,dir:po>0?-1:1,turns:story?1.75:end?2.3:1.2}),top=Math.min(5.4,(d.zoom||99)*1.9);return plan(ring,[...walls(d.rad+.04),...flesh(O,d.rad+.17)],calm?{top:2.1,grip:5,start:4,stop:4,longest:5}:{top,longest:end?6.4:4.5,least:end?5:4})}
function rubPlan(){const x=V().crossVectors(hero.n,hero.f),s=host.n.clone().sub(hero.n).dot(x)>0?-1:1,b=hero.rad*.72+host.rad*.72,w=plan(rubWay({from:host.n,d:hero,s,b,home:MARK.host}),walls(host.rad*.8),{top:.95,grip:3,start:2.5,stop:2.5,longest:4.2});w.side=s;w.at=hero.n.clone();return w}
const freeSide=w=>[pal,porter].every(d=>w.p.every(p=>gap(p,d.n)>(d.rad+host.rad)*.80))
// own(): start it. In the story it is a beat of its own; in free play a tap does it again
function own(d=host,end=false){if(d.end||MOOD==='zoomies'){if(d===pal)stopFun();antic={kind:'wild',d,end,way:wildWay(d,end),puff:0,leaf:0};d.joy=0;d.wet=0;dried(d);snd.hello(d.voice);snd.noise(700,.10,.30)}
  else if(MOOD==='slowBlink'){blink(host);let w=null;if(gap(hero.n,host.n)<1.5&&hero.v<.1){w=rubPlan();if(S.beat==='free'&&!freeSide(w))w=null}if(w)antic={kind:'rub',d:host,way:w,wait:1.35}}}
const wilds=()=>!!(S.ends&&S.ends.length||antic&&antic.end);function stopAntic(){if(smooch())apartAgain();if(antic){antic.d.row=false;antic.d.lean=hero.lean=0;antic.d.v=0}antic=null}
function antics(dt){const WAITS=host;return antics2(dt,WAITS)}function antics2(dt,WAITS){for(const d of dogs)if(d.gaze)d.gz=mix(d.gz,clamp(d.angle(d.gaze.clone().sub(d.n)),d.fond?-.5:-1,d.fond?.5:1),ease(d.fond?2:7,dt));else d.gz=Math.abs(d.gz)<.01?0:mix(d.gz,0,ease(5,dt))
  for(const d of dogs)d.gaze=antic&&antic.kind==='wild'&&d!==antic.d&&d.v<.3?antic.d.n:d.fond||null
  for(const d of[hero,WAITS])if(d.blinkAt!==undefined){const u=T-d.blinkAt;d.lid=sm(0,.55,u)*(1-sm(.95,1.55,u));if(u>1.6){d.lid=0;d.blinkAt=undefined}}
  if(!antic){if(MOOD!=='wave'&&/^(give|lights|open)$/.test(S.beat))WAITS.face(back(3.05),dt*3.5);return}if(antic.kind==='come'){coming(dt);return}if(antic.kind==='kiss'){kissing(dt);return}if(antic.kind==='nuzzle'){nuzzling(dt);return}const host=antic.d            // whoever runs
 
  const w=antic.way;if(antic.kind==='wild'){
    const end=along2(w,host,dt,flesh(others(host),host.rad*(.55+.45*sm(.3,1.1,w.rest??9))+.15*sm(.3,1.1,w.rest??9)))||w.t>3&&gap(host.n,w.p[w.p.length-1])<.10&&w.rest<1||w.t>9,v=host.v,slide=!calm&&w.rest<.85;host.lean=mix(host.lean,calm?0:clamp(-w.bend*v*v*.028,-.36,.36),ease(12,dt))
    const fast=host.act.zoom&&!calm&&(v>1.6||host.now==='zoom'&&v>1.1);host.play(slide&&v<1.1?'idle':fast?'zoom':'run',.14,slide&&v<1.1?1:clamp(v/(fast?host.zoom:host.pace),.3,3.2));track(host,dt)
    if(!calm){if((antic.puff-=dt)<0&&v>1.2){antic.puff=slide?.035:.075;bits.add(over(host.n.clone().addScaledVector(host.f,-.045).normalize(),.05),{v:host.f.clone().multiplyScalar(slide?.9:-.5).addScaledVector(host.n,.5+rnd()*.4).addScaledVector(V().crossVectors(host.n,host.f),(rnd()-.5)*.9),g:1.6,size:slide?.20:.15,life:.55,color:theme.dust,a:.9,grow:.6})}
      if((antic.leaf-=dt)<0&&v>2){antic.leaf=.10;bits.add(over(host.n,.12+rnd()*.3),{v:V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(1.4).addScaledVector(host.n,1.1+rnd()*.8),g:1.5,drag:1.2,kind:6,size:.10,life:1.3,spin:(rnd()-.5)*9,color:(theme.petal||['#FFFFFF'])[rnd()*(theme.petal||[1]).length|0]})}
      for(const p of things)if(p.auto&&p.type!=='light'&&gap(p.n,host.n)<Math.min(p.auto,.55))touch(p)}
    if(slide&&!antic.slid){antic.slid=1;snd.noise(520,.16,.40)}
    if(end){bits.burst(over(host.n,.08),calm?2:9,{size:.18,speed:.9,lift:.4,g:1.4,life:.6,color:theme.dust});stopAntic();hearts(host,4);host.joy=T+1.3;host.play('happy',.2);snd.pop(1.2)}}
  else{if(antic.wait>0){antic.wait-=dt;host.v=0;host.play('sit',.3);if(antic.wait<.45&&!antic.back){antic.back=1;blink(hero)}return}
    if(gap(hero.n,w.at)>.25){stopAntic();return}
    const end=along2(w,host,dt),o=host.n.clone().sub(hero.n),x=V().crossVectors(hero.n,hero.f),s=w.side,by=o.dot(x)*s*R,on=sm(.10,.26,by)*(1-sm(.42,.60,Math.abs(o.dot(hero.f)*R)));host.play(host.act.walk?'walk':'run',.25,clamp(host.v/(host.stroll||host.pace),.35,1.6))
    // both lean into it: the one who waits towards the hero, the hero back against it
    const toHero=(V().crossVectors(host.n,host.f).dot(hero.n.clone().sub(host.n))>0?1:-1);host.lean=mix(host.lean,-toHero*.20*on,ease(7,dt));hero.lean=mix(hero.lean,-s*.10*on,ease(6,dt));if(on>.6&&!antic.love){antic.love=1;hearts(host,3);hearts(hero,2);snd.hello(host.voice)}if(on>.5&&S.beat==='rub')hero.lid=mix(hero.lid,1,ease(6,dt));else hero.lid=mix(hero.lid,0,ease(6,dt))
    if(end){stopAntic();hero.lid=0;host.play('sit',.3)}}}
const blink=d=>{if(d.blinkAt!==undefined)return;d.blinkAt=T;if(d.act.slowBlink)d.play('slowBlink',.2)}
// (a clip writes a bone only when its value changes, so what is set here is taken back before the next frame)
// after the clip has set the bones: the head turned after somebody, the lids. Eyes are a dot and an arc; closing squashes the dot and brings the arc
const GQ=new THREE.Quaternion(),GP=new THREE.Quaternion(),GI=new THREE.Quaternion(),GU=V();function finish(d){
  if(d.wag>.01&&!d.person){const b=d.g.getObjectByName('tail1'),c=b.quaternion.clone();d.undo.push(()=>b.quaternion.copy(c));twist(b,d.n,.34*d.wag*Math.sin(T*7))}
  if(Math.abs(d.dip||0)>.01){const h=d.head||=d.g.getObjectByName('head'),h0=h.quaternion.clone();d.undo.push(()=>h.quaternion.copy(h0));twist(h,V().crossVectors(d.n,d.f),d.dip);if(!antic||antic.d!==d)d.dip*=.9}
  if(d.gz){const h=d.head||=d.g.getObjectByName('head'),h0=h.quaternion.clone();d.undo.push(()=>h.quaternion.copy(h0));d.g.updateMatrixWorld(true);h.parent.getWorldQuaternion(GP);GI.copy(GP).invert();GQ.setFromAxisAngle(d.n,d.gz);h.quaternion.premultiply(GI.multiply(GQ).multiply(GP))}
  if(d.lid>.01&&!d.act.slowBlink){const o=Math.max(.02,1-d.lid/.62),a=clamp((d.lid-.55)/.45,.02,1);for(const q of['L','R']){const e=d.g.getObjectByName('eye'+q),c=d.g.getObjectByName('arc'+q);if(!e||e.scale.x<.1)continue;const e0=e.scale.clone(),c0=c&&c.scale.clone();d.undo.push(()=>{e.scale.copy(e0);if(c)c.scale.copy(c0)});d.g.updateMatrixWorld(true);e.getWorldQuaternion(GP).invert();GU.copy(d.n).applyQuaternion(GP);if(o<=.02)e.scale.setScalar(.02);else e.scale.set(mix(1,o,GU.x**2),mix(1,o,GU.y**2),mix(1,o,GU.z**2));if(c)c.scale.setScalar(Math.max(c.scale.x,a**.3>.4?a**.3:.02))}}}
// ---------------------------------------------------------------- change character: the picked one is steered from now on, the one who was takes over its seat and its part
let swap=null;const swapB=$('#swap'),castB=$('#cast'),portraitOf=(c,d)=>c.getContext('2d').drawImage(d.pic[0],0,0,c.width,c.height)
const low=dogs.some(d=>/[\u0e31\u0e34-\u0e37\u0e47][\u0e48-\u0e4c]/.test(d.name))?'6px':'';if(low)$('#who').style.marginTop='4px';   /* a name with two marks on one letter needs room under the ring */
for(const d of dogs){const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span');c.width=c.height=128;n.textContent=d.name;n.style.marginTop=low;b.append(c,n);b.onclick=()=>{snd.wake();pick(d)};castB.append(b)}
const mark=d=>[...rowB.children].forEach((b,i)=>b.setAttribute('aria-pressed',dogs[i]===d)),nextB=$('#asknext');nextB.onclick=e=>{if(!GD||!GD.start)return;e.stopPropagation();if(read.quiet<.35)return;snd.wake();snd.pop(1.1);const d=GD.choice;leaveGuide(d===hero?null:()=>pick(d))}
const badges=()=>{G2.faces(hero.pic[0],host.pic[0]);const two=swapB.querySelectorAll('canvas');portraitOf(two[1],hero);portraitOf(two[0],MAN?dogs.filter(d=>!d.person)[(dogs.filter(d=>!d.person).indexOf(hero)+1)%dogs.filter(d=>!d.person).length]:SOFT?dogs.find(d=>d!==hero&&d!==dear):dogs[(dogs.indexOf(hero)+1)%dogs.length]);for(const l of[castB,rowB])[...l.children].forEach((b,i)=>{b.setAttribute('aria-pressed',dogs[i]===hero);portraitOf(b.firstChild,dogs[i])});cv.setAttribute('aria-label','ดาวของ '+hero.name)}
const mayPick=()=>!swap&&!busy()&&(S.beat==='wait'||S.beat==='free'&&!wilds()&&S.t>.6),choosing=()=>castB.classList.contains('on'),choose=on=>{if(on)only(castB);castB.classList.toggle('on',on);on?castB.removeAttribute('inert'):castB.setAttribute('inert','');swapB.setAttribute('aria-expanded',on)}
// the same faces inside the friend's talk: a tap changes at once
const rowB=$('#who4');for(const d of dogs){const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('span');c.width=c.height=132;n.textContent=d.name;n.style.marginTop=low;b.append(c,n);b.onclick=e=>{e.stopPropagation();if(read.quiet<.35)return;snd.wake();if(GD&&GD.start){GD.choice=d;mark(d);snd.hello(d.voice);mien.wants(d===first?'proud':'happy');b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');return}leaveGuide(()=>pick(d))};rowB.append(b)}
swapB.onclick=()=>{snd.wake();if(S.beat==='guide'){leaveGuide(()=>choose(true));return}snd.pop(choosing()?.8:1);choose(!choosing())}
const cheers=d=>{d.joy=SOFT?0:T+1.3;snd.hello(d.voice);hearts(d,4);if(!calm&&!SOFT&&d.up===0)spring(d,2.3)}
function pick(d){choose(false);hurry();if(d===hero){if(mayPick()&&d.joy<T)cheers(d);return}if(d.person||!mayPick())return;const a=hero,free=S.beat==='free';if(d===dear&&!free){hello(d);return}
  const change=()=>{const n=a.n.clone(),f=a.f.clone(),r=d.role;d.role='hero';a.role=r;recast(dogs);if(a===dear&&r==='keeper'){host.role='keeper';a.role='host';recast(dogs)}   /* he walks along, he never stays behind */ if(!free){const m=d.n.clone(),g=d.f.clone();d.put(n,f);if(r==='host')a.put(MARK.host,back(3.05));else a.put(m,g);close()}
    for(const q of[a,d]){q.row=false;q.late=0;q.v=0;q.gaze=null}badges()}
  if(!free){if(calm){change();cheers(d)}else swap={a,d,t:0,change};snd.puff();return}
  // in free play everybody stays where he is and the view goes over; from far away behind a short veil
  stopRace();if(antic)stopAntic();stopFun();const far=gap(a.n,d.n)>4.5,now=()=>{change();S.moved=true;S.idle=0;trail.length=0;aim.set(0,0,0);kState='run';kT=1;sAt='house';lag=stuck=0;cheers(d);if(far){C.n.copy(d.n);flat(C.f,C.n);G.n.copy(C.n)}};if(far){veil.classList.add('on');setTimeout(()=>{now();setTimeout(()=>veil.classList.remove('on'),60)},300)}else now()}
function swapping(dt){const w=swap;w.t+=dt;if(!w.done){w.a.size=w.d.size=Math.max(.02,1-sm(0,.16,w.t));if(w.t<.17)return;w.done=1;w.change();cheers(w.d);for(const q of[w.a,w.d])if(seen(q.n))bits.burst(over(q.n,q.tall*.5),SOFT?3:8,{kind:2,color:STAR,size:.15,speed:1.1,lift:.5,g:.8,life:.7})}
  const x=Math.min(1,(w.t-.17)/.40)-1;w.a.size=w.d.size=Math.max(.02,1+2.4*x**3+1.4*x**2);if(x>=0){w.a.size=w.d.size=1;swap=null}}
// where somebody goes home to: his mark, or beside it while the played pet stands there
const homeOf=(d,q)=>{const m=MARK[q],r=d.rad+hero.rad+.06;if(gap(hero.n,m)>r||d===hero)return m;const o=flat(d.n.clone().sub(hero.n),hero.n);return hero.n.clone().multiplyScalar(Math.cos((r+.1)/R)).addScaledVector(o,Math.sin((r+.1)/R)).normalize()}
// ---------------------------------------------------------------- the friend explains: a bubble over his head once the letter is closed; a tap on it, the view goes to his face and he tells what there is to do
// loud: the only hint on the screen. After 12 s, or when the player does something else, it goes on smaller and still, and the other hints may come
const ask={born:false,done:false,loud:false,t:0,q:0,back:0},askB=$('#ask'),hush=()=>!ask.done&&(ask.loud||!ask.born);// the same at the very start, over the head of the one who carries the letter: he asks who shall go. Whoever takes the envelope or picks somebody himself does not need it
const hail={born:false,done:false,loud:false,t:0,q:0,back:0},shy=()=>S.beat==='wait'&&!hail.done&&(hail.loud||!hail.born),teller=()=>S.beat==='wait'?first:leader;let GD=null
const asks=()=>!busy()&&!swap&&!choosing()&&(S.beat==='free'?ask.born&&!ask.done||ask.back>T:S.beat==='wait'&&hail.born&&!hail.done);let edge=0;const rim=()=>edge=$('#mute').offsetTop-14;addEventListener('resize',rim);rim()
function asking(now){if(hero!==first||S.beat!=='wait'&&S.beat!=='intro'&&!GD)hail.done=true
  for(const[a,here,after]of[[ask,now==='free',1],[hail,now==='wait'&&!hail.done,.7]]){if(here&&!a.born&&S.t>after&&!busy()&&!swap&&!choosing()){a.born=a.loud=true;a.t=T;snd.ping()}
    if(a.loud&&(T-a.t>12&&!busy()||!here||pt.ball||choosing()||wish())){a.loud=false;a.q=S.t}}
  const on=asks();askB.tabIndex=on?0:-1;if(!on){G2.ask(null);return}
  const d=teller(),me=d===first&&now==='wait'?hail:ask,s=scr(over(d.n,d.tall*1.1+.12)),w=innerWidth,h=innerHeight;let x=s[0],y=s[1]-20;if(!s[2]){const o=flat(d.n.clone().sub(C.n),C.n),a=Math.atan2(-V().crossVectors(C.f,o).dot(C.n),C.f.dot(o)),k=1/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)));x=w/2*(1+Math.sin(a)*k);y=h/2*(1-Math.cos(a)*k)}
  x=clamp(x,46,w-46);y=clamp(y,edge+(x<220||BN.n&&x>w-150?172:112),h-168);if(lies()){const b=ballScr();if(b[2]&&Math.hypot(b[0]-x,b[1]-y)<74)y=Math.max(edge+172,b[1]-84)}askB.setAttribute('aria-label','คุยกับ '+d.name);G2.ask([x,y],!me.loud);ask.at=[x,y]}
// Thai joins names like this: A, B หรือ C
const joined=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' หรือ'+(l[l.length-1]==='ผม'?'':' ')+l[l.length-1]
// on the lifted finger, not on the click: the bubble moves with him, and a click is only looked up afterwards, where it may be gone already
let askAt=null;askB.addEventListener('pointerdown',e=>{askAt=[e.clientX,e.clientY];try{askB.setPointerCapture(e.pointerId)}catch(_){}});askB.addEventListener('pointerup',e=>{const a=askAt;askAt=null;if(a&&Math.hypot(e.clientX-a[0],e.clientY-a[1])<30){askB.blur();openGuide()}});askB.addEventListener('pointercancel',()=>askAt=null)
askB.onclick=()=>{askB.blur();openGuide()}   // keyboard and screen readers
let hailing=false;   // the talk on now, or the one that ends in this frame, is the first one
function openGuide(){const start=S.beat==='wait';if(!start&&S.beat!=='free'||start&&(hail.done||hero!==first)||busy()||swap||posed)return;hurry();snd.wake();snd.pop();choose(false);stopRace()
  // a wild round that has hardly begun is done again afterwards
  const later=[...(S.later||[]),...(antic&&antic.end&&antic.way.t<2.5?[antic.d]:[]),...(S.ends||[])];S.later=later.length?later:null;S.ends=[];if(antic)stopAntic();stopFun();pt.on=pt.ball=B.held=false;joy.hide();joy.tip(false);if(B.by)drop()
  for(const d of dogs){d.joy=0;d.gaze=null;d.lid=0;d.blinkAt=undefined;if(d.shake)dried(d)}hero.lean=0;const a=start?hail:ask;a.done=true;a.loud=false;a.back=0
  // seen from where the view already comes from, or from the side where nothing stands in front of him
  const d=start?first:leader,near=gap(C.n,d.n)<4.5,f0=near?flat(C.f.clone(),d.n):d.f.clone().negate(),free=f=>{let c=0;for(const p of[...solid.filter(p=>p.h>.1),...others(d).map(o=>({n:o.n,r:o.rad+.12}))]){const o=flat(p.n.clone().sub(d.n),d.n),l=gap(p.n,d.n),z=-o.dot(f)*l,x=Math.sqrt(Math.max(0,l*l-z*z));if(z>.1&&z<2.6*d.tall+.6)c+=sm(p.r+.38,p.r+.08,x)}return c}
  let f=f0,best=1e9;for(const a of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,3.1]){const g=W.turn(f0.clone(),d.n,a),c=free(g)+Math.abs(a)*.22;if(c<best-1e-6){best=c;f=g}}
  GD={who:d,start,choice:hero,goal:start&&{n:G.n.clone(),f:G.f.clone(),d:G.d,h:G.h,ly:G.ly,lf:G.lf},t:0,p:0,k:0,from:{n:C.n.clone(),f:C.f.clone(),d:C.d,h:C.h,ly:C.ly,lf:C.lf},f,moved:S.moved,cut:calm||!near,then:null};mien.start();only(rowB);nextB.textContent=start?(SOFT?'ไปกันครับ':'ไปกันเลย!'):'ต่อไป';nextB.classList.toggle('plain',!start);hailing=start;rowB.setAttribute('aria-label',start?'เลือกคนส่งจดหมาย':'เปลี่ยนตัว');mark(hero);go('guide')}
function leaveGuide(then){if(S.beat!=='guide'||GD.p===2)return;for(const b of[swapB,shotB,fireB])b.classList.remove('now');read.close();GD.then=then||null;GD.p=2;GD.t=0;GD.k0=GD.k;if(then===pose||then===fire)playOn()}
function playOn(){const q=GD;GD=null;veil.classList.remove('on');if(q.start){for(const z of['n','f'])G[z].copy(q.goal[z]);for(const z of['d','h','ly','lf'])G[z]=q.goal[z];go('wait');S.t=1;if(q.then)q.then();return}go('free');S.t=1;S.moved=q.moved;ask.q=0;B.t=0;kT=1;trail.length=0;aim.copy(pal.n);for(const d of dogs)d.row=false;if(q.then)q.then()}
// what he tells: at most five short pages, the last one with the buttons
const nm=n=>(/^[\u0E00-\u0E7F]/.test(n)?'':' ')+n+(/[\u0E00-\u0E7F]$/.test(n)?'':' ')   /* Thai joins a Thai name, a Latin one keeps its spaces */
const talkOf=(names,d)=>talkOf.now=SOFT?[[`อยากอยู่กับ ${dear.name} ต่ออีกหน่อยไหมครับ`,''],[`แตะที่ ${dear.name} ได้นะครับ เดี๋ยว ${dear.name} จะเดินมาหา`,''],['แล้วมาถ่ายรูปด้วยกันสักใบนะครับ','end']]:[['อ่านจบแล้วเหรอฮะ เก่งมาก! ยังมีอะไรให้เล่นอีกนะ',''],[`อยากลองเป็นตัวอื่นไหม สลับไปเป็น ${joined(names)}${d===hero?' ':''}ก็ได้นะ`,'swap'],[MAN?`ลองแตะ${KID?nm(MAN.name)+'กับ'+nm(KID.name):nm(MAN.name)}ดูสิฮะ แล้วแตะพวกเราด้วยนะ มีท่าเด็ดกันทุกตัวเลย!`:'แตะตัวไหนก็ได้ แต่ละตัวมีท่าเด็ดของตัวเองนะฮะ','trick'],...(BONES.length&&BN.n<BONES.length?[['มีกระดูกซ่อนอยู่ 5 ชิ้นด้วยนะ หาให้ครบมีเซอร์ไพรส์!','bone']]:[]),['แล้วมาถ่ายรูปหมู่ หรือจุดพลุฉลองปีใหม่ด้วยกันนะฮะ!','end']]
function guiding(dt){const q=GD,d=q.who;q.t+=dt;for(const o of others(d))if(o.v)halt(o,dt);else if(o.joy>T)o.play('happy',.2);else o.play(o===hero&&q.moved||o.person?'idle':'sit',.35)
  if(d.v)halt(d,dt);else if(d.face(q.f.clone().negate(),dt*7)>.3)pivot(d,.6);else d.play('sit',.3)
  // there in .8 s and back the same way; from far away, and where motion is unwelcome, behind a short veil
  const D=q.p===2?.6:.8;if(q.p!==1){if(q.cut){veil.classList.toggle('on',q.t<.32);if(q.t>.29)q.k=q.p?0:1}else{const u=sm(0,D,q.t);q.k=q.p?q.k0*(1-u):u}}
  const a=q.from,s=d.tall,k=q.k,to={d:1.95*s,h:1.04*s,ly:.55*s,lf:-.12*s},n=d.n;C.n.copy(a.n).lerp(n,k).normalize();flat(C.f.copy(a.f).lerp(q.f,k),C.n);for(const z of['d','h','ly','lf'])C[z]=mix(a[z],to[z],k);G.n.copy(C.n);G.f.copy(C.f);for(const z of['d','h','ly','lf'])G[z]=C[z]
  // the first page turns by itself: one tap less on the way to the letter
  if(q.start&&q.p===1&&!read.row&&!read.talking&&read.quiet>(calm?4:2))read.next()
  if(!q.p&&q.t>D+.05&&q.start){q.p=1;read.start(null,d,d.pic,{row:1,stay:true,keep:[d.name,host.name,...(KID?[KID.name]:[])],parts:SOFT?[`สวัสดีครับ ผม ${d.name} วันนี้เราจะไปหา ${host.name} กันนะครับ`,'ให้ใครพาไปดีครับ']:[MAN?`หวัดดีฮะ ผม ${d.name}! วันนี้เราจะไปหา${KID?nm(MAN.name)+'กับ'+nm(KID.name):nm(MAN.name)}กันนะ`:`หวัดดีฮะ ผม ${d.name}! วันนี้มีจดหมายสำคัญต้องไปส่งด้วยนะ`,'อยากเป็นใครไปส่งดีฮะ เลือกได้เลย!'],onPart(i){mien.wants(i?'happy':'wide')}})}
  if(!q.p&&q.t>D+.05){q.p=1;const names=dogs.filter(o=>o!==hero&&o!==d&&!o.person).map(o=>o.name).concat(d===hero?[]:'ผม'),on=(b,v)=>b.classList.toggle('now',v);read.start(null,d,d.pic,{acts:true,row:SOFT?-1:1,keep:SOFT?[...names,dear.name,'ต่ออีกหน่อย','สักใบนะครับ']:MAN?[...names,MAN.name,...(KID?[KID.name]:[])]:names,parts:talkOf(names,d).map(p=>p[0]),onPart(i){const k=talkOf.now[i][1];on(swapB,k==='swap');on(shotB,k==='end');on(fireB,k==='end');if(i)mien.wants({swap:'think',trick:'wink',bone:'ear',end:'happy'}[k])}})}
  if(q.p===2&&q.t>D)playOn()}
for(const[q,f]of[['#askpose',()=>leaveGuide(pose)],['#askfire',()=>leaveGuide(fire)],['#askplay',()=>leaveGuide()]])$(q).onclick=e=>{e.stopPropagation();if(read.quiet<.35)return;snd.wake();snd.pop(q==='#askplay'?.8:1);f()}   // not by a tap that was meant for the words
// ---------------------------------------------------------------- the ball: thrown with a swipe that starts on it, fetched by the others or by the played pet, laid down in front of him
const BS=.85,BR=.14*BS,ball=things.find(p=>p.game),B={s:'off',n:V(),f:V(),dir:V(),up:0,hv:0,v:0,roll:0,by:null,throws:0,t:0,armed:true,far:0,hop:0};let race=null
if(ball){things.splice(things.indexOf(ball),1);B.shade=dec.slot();B.ring=dec.slot()}
const BC=new THREE.Matrix4(),BT=new THREE.Matrix4(),inPool=n=>W.wet(n)>0||solid.some(p=>p.h<.1&&gap(p.n,n)<p.r-.05),ballP=()=>B.by?V(0,.14,0).applyMatrix4(ball.m):over(B.n,B.up+BR),bounceS=v=>snd.tone(240,{to:330,v:.16*v,d:.09})
const lies=()=>B.s==='lie'&&!B.by&&!race,leftOf=()=>V().crossVectors(hero.n,C.f),throwable=()=>S.beat==='free'&&!smooch()&&!!ball&&lies()&&!busy()&&!wilds()
// a place where the ball is seen and reached well: beside the played pet on the viewer's side, away from the friend; ahead of him while he runs
const layAt=()=>S.moved?hero.n.clone().addScaledVector(C.f,(hero.v>.3?.30+.55*hero.v:-.42)/R).addScaledVector(leftOf(),-kSide*(.36+hero.rad)/R).normalize():hero.n.clone().addScaledVector(hero.f,.85/R).addScaledVector(leftOf(),-.12/R).normalize()
const drop=()=>{const p=ballP();B.n.copy(p).normalize();B.up=Math.max(0,p.length()-R-BR);B.by=null;B.hv=B.v=0;B.s='lie';B.t=0;B.armed=gap(hero.n,B.n)>1}
function stopRace(){if(!race)return;for(const q of race.run)q.d.race=0;race=null;kT=1;if(B.by)drop()}
function throwBall(a,p){choose(false);hurry();const n=B.n;B.dir.copy(flat(W.turn(flat(C.f.clone(),n),n,a),n));B.v=1.9+2.5*p;B.hv=2.3+1.2*p;B.up=Math.max(B.up,.02);B.s='fly';B.t=0;B.throws++;B.far=0;S.moved=true;S.idle=0;for(const d of dogs)d.row=false;snd.noise(620,.13,.22);snd.pop(1.1)
  // everybody who is near runs; who gets it is open every time. One at least always goes
  stopFun();const c=others(hero).filter(d=>!d.person&&!(antic&&antic.d===d)).map(d=>({d,k:gap(d.n,n)*(.7+.6*Math.random())+gap(d.n,hero.n)*.3})).sort((x,y)=>x.k-y.k),run=c.filter((q,i)=>!i||gap(q.d.n,hero.n)<6.5);if(!run.length)return
  race={t:0,p:0,w:run[0].d,run:run.map((q,i)=>({d:q.d,wait:calm?.2:.12+.16*i+.1*Math.random(),side:i%2?1:-1}))};for(const q of race.run){q.d.race=1;q.d.joy=0;dried(q.d)}snd.hello(race.w.voice)}
// anybody runs to n, round what stands there; whoever is held up for long takes no notice of small things, then of nothing
function goTo(d,n,v,dt,stop,held=0){const l=gap(d.n,n);if(l<stop)return true;const w=held>3.5?[]:solid.filter(p=>held<1.5||p.r>.9),o=d.face(round(d,flat(n.clone().sub(d.n),d.n),w.filter(p=>gap(p.n,n)>p.r+.02),.5,1.15),dt*7);d.v=mix(d.v,Math.min(v,l*4+.5)*(o>1.2?.3:1),ease(5,dt));d.move(Math.min(l,d.v*dt));apart(d,d===MAN&&KID?folk:others(d));d.push(w);gait(d);track(d,dt);return false}
const halt=(d,dt)=>{d.v=mix(d.v,0,ease(9,dt));if(d.v<.05)d.v=0;d.move(d.v*dt);gait(d)}
function racing(dt){const q=race,w=q.w,V0=Math.max(2.5,hero.v+1.1);q.t+=dt;let off=false
  for(const u of q.run){const d=u.d;if((u.wait-=dt)>0){if(d===w)off=true;if(d.face(B.n.clone().sub(d.n),dt*8)>.3)pivot(d,.7);else gait(d);continue}
    if(d===w)continue;if(q.p){d.race=0;d.v*=.7;u.gone=1;if(d===pal){kT=1;aim.copy(pal.n)}continue}
    // the others run along and stop beside it
    const side=V().crossVectors(B.n,flat(B.n.clone().sub(d.n),B.n)),to=B.n.clone().addScaledVector(side,u.side*(.55+d.rad)/R).normalize();if(goTo(d,to,V0*.86,dt,.5,q.t-1))halt(d,dt)}
  q.run=q.run.filter(u=>!u.gone);if(off)return;const near=.26+w.rad*.35
  if(!q.p){if(gap(w.n,B.n)<near||goTo(w,B.n.clone().addScaledVector(B.dir,B.v*.22/R).normalize(),V0,dt,near,q.t-1)){if(gap(w.n,B.n)<near+.1&&B.up<w.tall*.8){grab(w);q.p=1;q.t=0}else halt(w,dt)}else if(q.t>6)B.n.lerp(w.n,ease(3,dt)).normalize();return}
  const to=layAt();if(goTo(w,to,V0*.92,dt,.30+w.rad*.5,q.t-1)||q.t>5.5){w.v=0;if(w.face(to.clone().sub(w.n),dt*9)<.3||q.t>6){w.race=0;race=null;drop();w.joy=T+1.1;w.play('happy',.15);hearts(w,3);snd.hello(w.voice);if(w===pal){kT=1;aim.copy(pal.n);funIn=2.5}}else gait(w)}}
const grab=d=>{B.by=d;B.v=B.hv=0;B.s='lie';B.t=0;B.still=0;snd.pop(1.25);hearts(d,2)}
function ballSplash(k){for(let i=0;i<2;i++)W.ripple(B.n);snd.splash(.35*k);for(let i=0;i<(calm?3:9);i++){const o=flat(V(rnd()-.5,rnd()-.5,rnd()-.5),B.n);bits.add(over(B.n,.04),{v:o.multiplyScalar(.5+rnd()*.5).addScaledVector(B.n,(.9+rnd()*.9)*k),g:4.4,life:.7,size:.05+rnd()*.05,floor:1,color:DROPS[i%2],fade:.3})}}
function balls(dt){if(!ball)return;if(B.s==='off'){if(S.beat!=='free'||busy()||wilds()||S.t<1.1)return;B.s='lie';B.n.copy(layAt());B.dir.copy(flat(hero.f.clone(),B.n));B.f.copy(B.dir);B.up=calm?0:1.1;B.t=0;ball.shrink=1;B.armed=false}
  B.t+=dt;if(race)racing(dt)
  if(!B.armed&&gap(hero.n,B.n)>1.05)B.armed=true
  // the played pet runs into it: he has it, and lays it down when he stands
  if(!B.by&&S.beat==='free'&&B.armed&&B.t>.35&&B.up<hero.tall*.7&&gap(hero.n.clone().addScaledVector(hero.f,.2/R).normalize(),B.n)<.20+hero.rad*.6){stopRace();grab(hero);hero.joy=0}
  if(B.by===hero&&!race){B.still=hero.v<.08?B.still+dt:0;if(B.still>.4){drop();B.armed=false;hearts(hero,2)}}
  if(!B.by){const wet=inPool(B.n);if(B.up>0||B.hv>0){B.hv-=7*dt;B.up+=B.hv*dt;if(B.up<=0){B.up=0;const v=-B.hv;if(wet){if(v>.5)ballSplash(Math.min(1,v/2.5));B.hv=0;B.v*=.4}else{if(v>.7)bounceS(Math.min(1,v/3)*(B.s==='fly'?1:.5));B.hv=v>.9?v*.55:0;B.v*=.82}}}
    if(B.v>.01){const o=B.n.clone();B.n.addScaledVector(B.dir,B.v*dt/R).normalize();flat(B.dir,B.n);B.roll+=B.v*dt/BR;for(const p of solid){if(p.h<.1||B.up>1.3)continue;const l=gap(p.n,B.n);if(l<p.r+BR&&l<gap(p.n,o)){const to=flat(p.n.clone().sub(B.n),B.n);if(gap(p.n,o)>=p.r+BR-.02){B.n.copy(o);flat(B.dir,B.n)}B.dir.addScaledVector(to,-2*B.dir.dot(to)).normalize();B.v*=.55;bounceS(.6);if(B.v>.8)touch(p,true);break}}}
    if(!B.up){B.v*=Math.exp(-(wet?2.6:1.5)*dt);if(B.v<.06)B.v=0
      // never in a corner nobody can reach, never in deep water: it drifts out to where a paw can stand
      for(const p of solid){const l=gap(p.n,B.n),m=p.r+BR+.10;if(l<m){const o=l<.02?B.dir:flat(B.n.clone().sub(p.n),B.n);B.n.addScaledVector(o,Math.min(m-l,(p.h<.1?.55:1.3)*dt)/R).normalize()}}
      // nor under somebody who sits down there
      if(B.s==='lie')for(const d of dogs)if(d!==hero&&!d.race)for(const a of[.26,0,-.24]){const p=d.n.clone().addScaledVector(d.f,a/R).normalize(),l=gap(p,B.n),m=d.rad+BR+.06;if(l<m&&l>1e-3)B.n.addScaledVector(flat(B.n.clone().sub(p),B.n),Math.min(m-l,1.2*dt)/R).normalize()}
      if(wet&&T>(B.rip||0)&&B.v>.1){B.rip=T+.35;W.ripple(B.n)}if(B.s==='fly'&&!B.v)B.s='lie'}}
  // left lying far behind, or where the hint for it could not be seen: the friend goes and brings it
  const lost=gap(hero.n,B.n)>3.2,hid=()=>B.throws<2&&S.idle>7&&(gap(hero.n,B.n)>=2.6||!ballScr()[2]||ballScr()[1]>innerHeight-140||ballScr()[0]<30||ballScr()[0]>innerWidth-30);if(lies()&&S.beat==='free'&&S.moved&&!antic&&!busy()&&!pt.on&&hero.v<.1&&B.t>2&&(lost||hid())&&(B.far+=dt)>(hid()?.5:9)){B.far=0;stopFun();race={t:0,p:0,w:pal,run:[{d:pal,wait:.1,side:1}]};pal.race=1}
  const hint=ballHint();if(hint&&!calm&&B.up===0&&!inPool(B.n)&&(B.hop-=dt)<0){B.hop=1.25;B.hv=1.75;B.up=.001}
  if(B.by){const m=held(B.by,B.by.bone.ball),k=BS/B.by.k;BC.copy(m).scale(V(k,k,k)).multiply(BT.makeTranslation(0,-.14,0));B.n.setFromMatrixPosition(m).normalize();B.f.copy(flat(B.by.f.clone(),B.n))}
  else{const bob=inPool(B.n)&&!B.up?-.05+.018*Math.sin(T*2.6):0;basis(B.n,flat(B.dir.clone(),B.n),B.up+bob,BC).scale(V(BS,BS,BS)).multiply(BT.makeTranslation(0,.14,0)).multiply(BT.makeRotationX(B.roll)).multiply(BT.makeTranslation(0,-.14,0))}
  ball.m.copy(BC);ball.n.copy(B.n);ball.live=false;ball.mid.setFromMatrixPosition(BC);ball.ball=.5
  dec.set(B.shade,B.n,B.f,.17,.17,theme.shadow.dog[0],B.by?0:.34*Math.max(.25,1-B.up*.7),0)
  B.glow=mix(B.glow||0,B.held?1:hint?.55+.25*Math.sin(T*3.4):0,ease(6,dt));dec.set(B.ring,B.n,B.f,.42,.42,'#F9B429',B.glow,1)}
// the words and the hand: at the beginning, and again after 8 quiet seconds, until it has been thrown twice
const ballHint=()=>throwable()&&!hush()&&B.throws<2&&!swap&&!choosing()&&!pt.on&&gap(hero.n,B.n)<2.6&&ballScr()[1]<innerHeight-140&&(S.moved?!B.throws&&B.t<9&&S.idle>.8||S.idle>8:Math.max(0,S.t-(ask.q||0))%15<9)
const ballScr=()=>{const p=ballP(),s=scr(p);return[s[0],s[1],s[2],BR*innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*p.distanceTo(cam.position))]}
// a swipe over the screen as direction and strength; a mere tap on the ball is a short throw straight ahead
const swipe=(dx,dy,ms)=>{const l=Math.hypot(dx,dy);return l<14?[0,.12]:[Math.atan2(-dx,-dy),clamp(l/260+l/Math.max(40,ms)/3.2,.1,1)]}
// ---------------------------------------------------------------- the picture of all: in two rows before the house, smallest in front
let posed=null;const shotB=$('#pose'),count=$('#count'),album=photo({quiet:SOFT,words:letter.pictureWords,keep:letter.keep,again:()=>pose(),reply:letter.replyTo,done(){posed=null;if(night.on){night.hold=false;night.end()}blaze=null;S.moved=true;go('free');S.t=1;for(const d of dogs)d.row=false;kT=1;trail.length=0;aim.copy(pal.n)},snd})
shotB.onclick=()=>{snd.wake();shotB.classList.remove('call');BN.cheer=-1;if(S.beat==='guide')leaveGuide(pose);else pose()}
// how close they sit, and the lens of the picture: long, so that the house stands large behind them
const LOOK={a:1.6,b:1.12,fov:12.1,d:11.2,up:1.45,at:.53,w:1};
// everybody gathers in two rows before the house; from far away behind a veil
const places=()=>{if(SOFT)return round3();if(MAN)return family();const l=[...dogs].sort((a,b)=>a.tall-b.tall),b=back(3.0),w=(l[0].rad+l[1].rad)*1.18/R,x=[w/2,-w/2],by=d=>w/2+d.rad*(d.tall<l[1].tall*1.25?LOOK.a:LOOK.b)/R,y=[by(l[2]),-by(l[3])],wide=d=>Math.max(d.rad*1.5,d.rad*.9+.24)/R,lo=y[1]-wide(l[3]),hi=y[0]+wide(l[2]);return{at:new Map(l.map((d,i)=>[d,i<2?at(2.93,x[i]):at(3.035,y[i-2])])),l,mid:(lo+hi)/2,half:(hi-lo)/2*R}}
// how they are seen: chosen before each picture, the last choice stays. kinds: sit nicely, all in the air, faces by chance
let kind='sit';const posesB=$('#poses');for(const b of posesB.children)b.onclick=()=>{if(!posed||posed.p)return;kind=b.dataset.k;snd.wake();snd.pop(1.1);marked();posed.go=true};const marked=()=>{for(const b of posesB.children)b.setAttribute('aria-pressed',b.dataset.k===kind)},poses=on=>{if(poses.on===on)return;poses.on=on;posesB.classList.toggle('on',on);on?posesB.removeAttribute('inert'):posesB.setAttribute("inert","");marked()}
// everything else stops first
function calmStage(){hurry();choose(false);stopRace();if(antic)stopAntic();S.ends=[];S.later=null;stopFun();pt.on=pt.ball=false;joy.hide();joy.tip(false);if(B.by)drop();if(ball){B.s='off';B.up=B.v=B.hv=0;ball.shrink=0;dec.alpha(B.shade,0);dec.alpha(B.ring,0)}   /* the ball is laid out again afterwards */
  for(const d of dogs){d.joy=0;d.set=0;d.row=false;d.wet=0;d.gaze=null;dried(d)}}
function call(q){const far=Math.max(...dogs.map(d=>gap(d.n,at(3))))>2.6;if(!far)return;veil.classList.add('on');q.t=-.35;setTimeout(()=>{hurry();for(const d of dogs)if(gap(d.n,at(3))>2.6){const m=q.at.get(d);d.trick=null;d.put(m.clone().addScaledVector(W.AX,Math.sign(m.dot(W.AX))*.9/R).addScaledVector(along(3),-.3/R).normalize(),back(3.0))}C.n.copy(at(2.98));C.f.copy(along(2.98));setTimeout(()=>veil.classList.remove('on'),60)},280)}
// each walks to his place and turns to the viewer; true when all are there
function gather(q,dt,clip){let all=true;for(const[d,m]of q.at){if(d.trick){all=false;continue}if(!d.set&&!walk(d,m,d.person?1.15:2,dt,.05)&&q.t<3.2){apart(d,others(d).filter(o=>o.set));track(d,dt);all=false;continue}d.set=1;if(d.up>0)continue;d.v=0;d.n.lerp(m,ease(8,dt)).normalize();flat(d.f,d.n);const o=d.face(flat(cam.position.clone().sub(over(d.n,0)),d.n),dt*5);if(o>.2){pivot(d,.5);if(q.t<5)all=false}else d.play(d.person&&clip==='sit'?'idle':clip,.3)}return all}
const FUNNY=['wide','wink','tongue','think','proud','ear','happy'],shuffle=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
function pose(){if(posed&&!posed.shown||S.beat!=='free'&&S.beat!=='fire'&&!posed||busy()||night.on&&(night.k<1||night.off)&&!posed)return;const dark=night.on;calmStage();if(dark)night.hold=true;posed={t:0,p:0,n:4,go:false,...places()};S.beat='photo';S.t=0;say('');stats.beats.push('photo '+T.toFixed(1));call(posed)}
function posing(dt){const q=posed;if(!q||q.shown)return;q.t+=dt;G.n.copy(at(2.98,q.mid));G.f.copy(along(2.98));shot(5.7*Math.max(1,SPAN*.96),1.75,.80,.2,3);if(q.t<0)return;poses(!q.p);if(q.t>8)q.go=true
  const all=gather(q,dt,kind==='stand'?'idle':q.p&&kind==='jump'?'happy':'sit')
  if(!q.p){if(all&&q.go&&q.t>.9){q.p=1;night.next=9;q.u=0;poses(false);if(SOFT)q.mask=new Map(dogs.map(d=>[d,{...look('rest'),up:.05,m:d===dear?0:.09}]));else if(kind==='funny'){const l=shuffle(FUNNY);q.mask=new Map(dogs.map((d,i)=>[d,{...look(l[i%7],rnd()<.5?1:-1),roll:(rnd()<.5?-1:1)*(.10+.18*rnd()),m:.2+.8*rnd()}]));if(MAN)q.mask.set(MAN,{...look('wink',rnd()<.5?1:-1),roll:.10,m:.6});if(KID)q.mask.set(KID,{...look('happy'),roll:-.12,m:.9})}else if(kind==='sit')q.mask=new Map(dogs.map(d=>[d,{...look('happy'),m:.45}]));else q.mask=null}return}q.u+=dt
  // all in the air at the moment of the picture, each at a height of its own
  if(kind==='jump'&&!q.up&&q.u>2.55-.30){q.up=1;for(const d of dogs){d.wants=d===KID?2.0:2.5+.5*rnd();if(MAN&&d===q.front)d.wants=(.28+(MAN.tall-1.72)*1.2+.02*rnd()+.405)/.3;   /* the one before a person: his hat stays under the chin */ if(d!==MAN)spring(d,d.wants)}snd.puff()}
  // by night the sky in the picture is lit up as well
  if(night.on)for(const[k,at,x,y,h]of[[1,1.45,-.50,.70,2],[2,2.0,.42,.80,0]])if((q.lit||0)<k&&q.u>at){q.lit=k;const c=still(1000/1218),p=V(x,y,.5).unproject(c).sub(c.position).normalize();night.burstAt(c.position.clone().addScaledVector(p,LOOK.d*1.14+7),LOOK.d*.085,h,x,.62)}
  const n=3-Math.floor(q.u/.85);if(n!==q.n&&n>0){q.n=n;count.textContent=n;count.classList.remove('on');void count.offsetWidth;count.classList.add('on');snd.bell(4-n)}
  if(n<=0){q.shown=true;count.classList.remove('on');veil.classList.add('on');snd.tone(900,{to:500,v:.12,d:.06});snd.noise(1400,.12,.07,{at:.05});q.snap=true}}
// ---------------------------------------------------------------- five bones lie hidden: who walks over one has it. With the last one everybody gets a party hat
const FUN=['#F9B429','#F6A5C0','#E4632B','#1E9089','#7B5FC0'],HATS=BONES.length?hatting(dogs.length,dogs.map((d,i)=>FUN[i%5])):null,BN={n:0,t:0,glint:1,cheer:-1,on:0},boneB=$('#bones');if(HATS)scene.add(HATS)
function bones(dt){if(!BONES.length||S.beat!=='free'||busy())return;if(!BN.out){if(S.t<1)return;BN.out=true;for(const p of BONES){p.shrink=.02;p.grow=2;p.live=true}}if(BN.n===BONES.length)return;BN.t+=dt
  for(const p of BONES)if(!p.got&&!swap&&gap(p.n,hero.n)<hero.rad+.20){p.got=true;p.grow=0;p.shrink=.001;p.live=false;BN.n++;BN.t=0;boneB.lastElementChild.textContent=BN.n+'/'+BONES.length;boneB.classList.remove('hop');void boneB.offsetWidth;boneB.classList.add('hop');if(!calm&&!hero.up)spring(hero,2.0);snd.pop(1.15);snd.bell(BN.n);bits.burst(over(p.n,.25),calm?3:7,{kind:2,color:STAR,size:.16,speed:.9,lift:.7,g:.8,life:.9});if(BN.n===BONES.length)party()}
  // a soft glint now and then; after a minute without a find the nearest one shines more: a little column of stars, seen over a bush, a roof and the round of the planet
  if((BN.glint-=dt)<0){const left=BONES.filter(p=>!p.got),far=BN.t>60,best=far?left.reduce((a,b)=>gap(a.n,hero.n)<gap(b.n,hero.n)?a:b,left[0]):null;BN.glint=far?.8:2.4;BN.turn=(BN.turn||0)+1;for(const p of left)if((p===best||!far||BN.turn%3===0)&&(p===best||seen(p.n))){const big=p===best;bits.add(over(p.n,big?.42:.30),{kind:2,color:STAR,size:big?.34:.17,life:big?1.1:.9,v:p.n.clone().multiplyScalar(big?.75:.12),spin:1.2,fade:.6});if(big)for(const h of calm?[1.2,3]:[1.0,1.7,2.4,3.1])bits.add(over(p.n,h),{kind:2,color:STAR,size:.40-h*.05,life:1.2,v:p.n.clone().multiplyScalar(.5),spin:1.2,fade:.6})}}}
function party(){BN.cheer=T+8;BN.hats=T;shotB.classList.add('call');snd.harp();for(const d of dogs){d.joy=T+1.6;if(d.g.visible)for(const c of FUN)bits.burst(over(d.n,d.tall+.25),calm?1:4,{size:.10,color:c,speed:1.3,lift:1.5,g:1.5,life:1.9})}}
function wearHats(){if(!HATS||!BN.hats)return;const u=clamp((T-BN.hats)/.45,0,1)-1,k=calm?1:Math.max(.02,1+2.7*u**3+1.7*u**2);HATS.wear(dogs.map(d=>d.g.visible?[held(d,d.hat).scale(V(k,k,k)),d.bend.uFade.value]:null))}
// ---------------------------------------------------------------- fireworks: it grows dark, everybody sits before the house and looks up, 12 s; a tap brings the day back
const night=fireworks({scene,snd,calm}),fireB=$('#fire');let blaze=null
fireB.onclick=()=>{snd.wake();if(S.beat==='guide')leaveGuide(fire);else fire()}
function fire(){if(S.beat!=='free'||busy()||swap||posed||night.on)return;calmStage();blaze={t:0,moved:S.moved,...places()};go('fire');call(blaze);snd.pop(.9)
  const n=night,c=calm;n.after=null;n.start({o:over(at(2.98,blaze.mid),0),up:at(2.98,blaze.mid),fwd:along(2.98),side:V().crossVectors(along(2.98),at(2.98,blaze.mid)).normalize(),w:2.15*Math.max(.75,Math.min(1.9,innerWidth/innerHeight/.46)),lamps:lamps.filter(p=>gap(p.n,at(3))<6).map(p=>p.top.clone())},c?[[2,()=>n.burst(-.4,3.6,2,.9,0)],[4.5,()=>n.word('2027',0,3.7,2,.80)],[9.5,()=>n.burst(.4,3.6,2,.9,3)]]
   :[[1.0,()=>n.rocket(-.50,3.5,2,.95,0)],[2.0,()=>n.rocket(.52,4.0,2,1,2)],[3.0,()=>n.rocket(-.12,4.5,2.4,1.05,4)],[4.7,()=>n.word('2027',0,3.75,2,.80)],[7.3,()=>n.rocket(-.55,2.9,2.2,.7,3)],[8.2,()=>n.rocket(.55,2.9,2.2,.7,1)],[9.2,()=>n.rocket(-.40,4.3,2,1,2)],[10.1,()=>n.rocket(.36,3.9,2,1.05,0)]])}
function blazing(dt){const q=blaze;q.t+=dt;G.n.copy(at(2.98,q.mid));G.f.copy(along(2.98));shot(6.4*Math.max(1,SPAN*.96),1.25,1.95,.2,1.5);if(q.t>=0)gather(q,dt,'sit');if(night.t>13.2)night.end();if(night.off&&night.k<.25){const f=night.after;night.after=null;dayAgain();if(f)f()}}
const dayAgain=()=>{const m=blaze.moved;blaze=null;go('free');S.t=1;S.moved=m;for(const d of dogs)d.row=false;kT=1;trail.length=0;aim.copy(pal.n)}
// faces beside the talk: eyes up to the sky, or whatever comes into their heads for the picture
function faceFor(d,dt){if(d.trick||calm&&S.beat==='fire')return;const q=posed;if(q&&(!q.shown||q.snap)&&q.mask){const m=q.mask.get(d);d.mk=mix(d.mk||0,1,ease(9,dt));wear(d,m,m.m*d.mk,d.mk);return}d.mk=0
  const on=S.beat==='fire'&&d.set&&night.k>.4&&!night.off?1:0;d.sky=mix(d.sky||0,on,ease(2.2,dt));if(d.sky<.01)return;d.skyx=mix(d.skyx||0,night.look,ease(1.6,dt));wear(d,{...look('rest'),eL:1.08,eR:1.08,up:.50,side:-.42*d.skyx},.45*d.sky,d.sky)}
// after the frame is worked out: the flash hides the still being taken
function shoot(){const q=posed;q.snap=false;const im=snap(1000,1218),names=q.l.slice().sort((a,b)=>q.at.get(b).dot(W.AX)-q.at.get(a).dot(W.AX)).map(d=>d.name);setTimeout(()=>album.show(im,names).then(()=>veil.classList.remove('on')),180)}
// the camera of the still: by night a little further back and higher, for the sky
function still(a){const c=new THREE.PerspectiveCamera(LOOK.fov,a,.15,60),o=at(2.98,posed?.mid||0),s=Math.max(MAN?1.16:.8,(posed?.half||1)/LOOK.w)*(night.on?1.14:1);c.position.copy(over(o,LOOK.up)).addScaledVector(along(2.98),-LOOK.d*s);c.up.copy(o);c.lookAt(over(o,LOOK.at*s+(MAN?.32:0)+(night.on?.28:0)));c.updateMatrixWorld();return c}
// one still of the scene at any size, drawn beside the running picture
function snap(w,h){const pc=still(w/h),keep=[cam.position,cam.matrixWorld,cam.matrixWorldInverse,cam.projectionMatrix].map(x=>x.clone()),far=lineU.uFar.value,sp=sky.position.clone(),sf=sky.userData.faces.map(q=>q.quaternion.clone())
  if(cam.view)cam.clearViewOffset()
  cam.position.copy(pc.position);cam.matrixWorld.copy(pc.matrixWorld);cam.matrixWorldInverse.copy(pc.matrixWorldInverse);cam.projectionMatrix.copy(pc.projectionMatrix);eye.dir.copy(cam.position).normalize();frus.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));lineU.uFar.value=99;for(const k in K)K[k].cull(eye,Math.acos(R/cam.position.length()),frus,99,99)
  sky.position.copy(pc.position);for(const q of sky.userData.faces)q.quaternion.copy(pc.quaternion);r.setPixelRatio(1);r.setSize(w,h,false);lineU.uRes.value.set(w/2.1,h/2.1);bits.u.uPx.value=night.u.uPx.value=flakes.userData.uPx.value=h/(2*Math.tan(LOOK.fov*Math.PI/360));for(const d of dogs){d.look();d.bend.uFade.value=1;d.g.visible=true}
  r.render(scene,pc);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,0,0);[cam.position,cam.matrixWorld,cam.matrixWorldInverse,cam.projectionMatrix].forEach((x,i)=>x.copy(keep[i]));lineU.uFar.value=far;sky.position.copy(sp);sky.userData.faces.forEach((q,i)=>q.quaternion.copy(sf[i]));pr();draw();return c}
// ---------------------------------------------------------------- the beats
let envMode='box',ek=0,from=null;const fly=to=>{envMode='fly';ek=0;from=env.matrix.clone();S.to=to}
function story(dt){S.t+=dt;S.idle+=dt;const t=S.t,now=S.beat     // one beat per frame, even when it hands over
  if(fun&&!running())stopFun()
  if(now==='intro'){if(!calm)C.n.applyAxisAngle(W.AX,-dt*.10*(1-sm(1,2.4,t)));G.k=1.9*sm(1.1,2.6,t);if(t>(calm?.6:4.4))go('wait')}
  if(now==='wait'){G.k=2.4;if(shy());else if(S.idle>.5&&!S.step||S.idle>3.4){S.step=1;S.idle=.6;wiggle(1.25)}say(t>1.4&&!shy()?'แตะซองจดหมายเลยครับ':'');gait(hero,'sit')}
  if(now==='take'){shot(4.4*HK,1.25*HK,.55*HK,.1)
    if(t<.75){hero.play(SOFT?'idle':'happy',.18);if(t>.05&&!S.step){S.step=1;snd.hello(hero.voice)}}
    else if(t<1.35){hero.play('idle',.2);hero.face(box.n.clone().sub(hero.n),dt*4);if(envMode==='box'){fly('mouth');snd.rustle()}}
    else if(t>1.9){shot(3.75*HK,2.1*HK,.62*HK,.55,1.7);const o=hero.face(along(0),dt*4.6);o>.25?pivot(hero,.75):hero.play('idle',.2);if(o<.02){go('go');snd.bell(4)}}}
  if(now==='go'){const w=!!wish(),lost=S.idle>6&&!S.auto;if(w)S.steered=true;const ask=!S.auto&&(!S.steered&&S.idle>.7||lost);joy.tip(ask&&!pt.on);steer(dt);follow(dt);hint(ask?1:.85,dt);if(ask)say(MAN?`ลากนิ้วพา ${hero.name} ไปหา${nm(MAN.name)}ครับ`:`ลากนิ้วพา ${hero.name} ไปหา ${host.name} ครับ`);else say('')
    if(lost&&hero.v<.1){const o=hero.face(flat(cam.position.clone().sub(hero.n.clone().multiplyScalar(R)),hero.n),dt*3.2);o>.3?pivot(hero,.6):hero.play('idle',.25)}
    const l=gap(hero.n,host.n);hostLife(l,dt);if(l<(SOFT?2.6:MOOD==='kiss'?2.9:2.15)){S.seat=null;S.sat=false;go(SOFT?'meet':MOOD==='zoomies'?'zoom':MOOD==='kiss'?'kiss':'arrive')}}else{hint(0,dt);joy.tip(now==='free'&&!smooch()&&!hush()&&!S.moved&&!busy()&&S.t>.8&&!wilds()&&!choosing()&&(!ball||B.s!=='off'&&!ballHint()&&!pt.on))}
  if(now==='meet')meeting(dt)
  if(now==='kiss'){if(kState!=='run')kState='run';if(KID){const m=at(3.11,MS.pal+.10);   /* the friend waits further out, so that the small one is seen */ if(walk(pal,m,3.4,dt,.12)){pal.v=0;const o=pal.face(host.n.clone().sub(pal.n),dt*4);if(o>.25)pivot(pal,.45);else gait(pal,'happy')}else{apart(pal,by());track(pal,dt)}}else if(!pal.row&&gap(pal.n,MARK.pal)>.4){walk(pal,MARK.pal,3.4,dt,.07);apart(pal,by());track(pal,dt)}else toRow(pal,'pal',by(),dt);if(!S.step){S.step=1;embrace(true)}else if(!antic)go(S.done?'give':'arrive')}
  if(now==='zoom'){hero.v=mix(hero.v,0,ease(7,dt));hero.move(hero.v*dt);hero.push(solid);gait(hero);track(hero,dt);if(kState==='up')kState='run';if(!S.seat){const x=V().crossVectors(hero.n,hero.f),o=pal.n.clone().sub(hero.n).dot(x),q=.86+fat('pal')+fat('hero'),z=k=>hero.n.clone().addScaledVector(x,k*q/R).addScaledVector(hero.f,.12/R).normalize(),room=n=>Math.min(...solid.map(p=>gap(p.n,n)-p.r-pal.rad));let k=o>0?1:-1;if(room(z(k))<0&&room(z(-k))>0)k=-k;S.seat=z(k)}
    // Kumo sits down on the side where he already is, out of her way
    if(kState==='run'){if(!S.sat&&!walk(pal,S.seat,3,dt,.09)&&t<1.6){apart(pal,antic?[hero]:[hero,host]);track(pal,dt)}else{S.sat=true;pal.v=0;if(pal.face(back(3.05),dt*5)>.25)pivot(pal,.5);else gait(pal,'sit')}}
    if(S.step===0){host.play('happy',.2,1.5);if(t>.35&&(S.sat||kState!=='run'||t>1.6)){S.step=1;own();S.mid=hero.n.clone().add(pal.n).normalize()}}
    else if(!antic&&S.step===1){S.step=2;S.done=t}
    const mid=S.mid||hero.n,f=flat(MARK.host.clone().sub(mid),mid.clone());G.n.copy(mid).lerp(MARK.host,.42);if(!calm)G.n.lerp(host.n,.16);G.n.normalize();G.f.copy(flat(f,G.n));shot(7.7*Math.max(1,SPAN),3.9,-.15,.2,2.4);if(S.step===2&&t>S.done+.4||t>7){if(antic)stopAntic();go('arrive')}}
  if(now==='rub'){toRow(pal,'pal',[hero],dt);hero.v=0;if(!S.step){S.step=1;own();if(!antic)go('give')}else if(!antic)go('give');if(S.beat==='rub'){hero.play('idle',.3);const o=host.n;G.n.copy(at(2.99,0));shot(6.1*Math.max(1,SPAN),2,.75,.2,1.6)}}
  if(now==='arrive'){G.n.copy(at(2.98,MID));G.f.copy(along(2.98));row();G.k=1.5;if(kState!=='run')kState='run';toRow(pal,'pal',by(),dt);if(MOOD==='slowBlink')host.play('sit',.3);else host.play('happy',.3);if(MOOD!=='wave')settle(dt)
    if(walk(hero,MARK.hero,1.35,dt)){const o=hero.face(flat(MARK.host.clone().sub(hero.n),hero.n).addScaledVector(back(3.03),.75),dt*4);if(o>.2)pivot(hero,.7);else if(drying(hero));else if(t>.5)go(MOOD==='slowBlink'?'rub':'give')}track(hero,dt)}
  if(now==='give'){if(MAN)seat();toRow(pal,'pal',by(),dt);hero.v=0;if(!S.step){S.step=1;if(!SOFT)hero.play('idle',.2);else{row();G.n.copy(at(2.98+BACK,MID))}if(!MAN||envMode==='mouth'){fly('host');snd.hello(hero.voice);snd.rustle()}else S.t=t+.6}if(S.step===1&&t>.95){S.step=2;fly('show');snd.hello(host.voice);hearts(host)}
    if(t>.55){const o=hero.face(back(3.03),dt*4);o>.2?pivot(hero,.7):hero.play(SOFT?'sit':'happy',.2)}if(SOFT&&t>2.1){snd.bell(2);go('open')}else if(t>2.1){dogs.forEach(d=>hearts(d));snd.harp();go('lights')}}
  if(now==='lights'){toRow(pal,'pal',by(),dt);cheer();if(!calm){G.k=1.5;if(t<3)shot(12.5,9.5,-3.4,.6);else row()}
    for(const p of lamps)if(!p.lit&&t>.55+gap(p.n,MARK.host)*.17)lamp(p);if(t>(calm?3.2:4.4))go('open')}
  if(now==='open'){toRow(pal,'pal',by(),dt);cheer();if(!S.opened){if(t>.2&&!S.step||S.idle>3.2){S.step=1;S.idle=.2;wiggle(1.1)}if(t>.9)say('แตะเปิดจดหมายครับ');if(S.open){S.opened=T;S.step=1;say('');note.visible=true;snd.harp()}}
    else{const u=T-S.opened;if(u>.75&&S.step<2){S.step=2;const p=V().setFromMatrixPosition(env.matrix).addScaledVector(at(2.86),.3);bits.burst(p,SOFT?4:calm?6:16,{kind:1,color:HEART,size:.20,speed:SOFT?.6:1.2,lift:.6,g:.3,life:1.7});if(!SOFT)bits.burst(p,calm?3:9,{kind:2,color:STAR,size:.17,speed:1.5,lift:.4,g:.4,life:1.4})}
      if(u>1.7&&S.step<3){S.step=3;recite()}
      if(S.step===3&&S.leave){S.leave=false;fly('keep');go('free');dogs.forEach((d,i)=>setTimeout(()=>skin(d),500+260*i));S.ends=dogs.filter(d=>d.end&&d!==hero);$('#reread').hidden=false;for(const d of dogs)d.joy=0;kT=1;trail.length=0}}}
  if(now==='photo')posing(dt)
  // quiet: the tall flowers that are still shut open by themselves while the letter lies there, without a sound
  if(SOFT&&(now==='open'||now==='free')){S.glow=(S.glow||0)+dt;for(const p of lamps)if(!p.lit&&S.glow>.6+gap(p.n,MARK.host)*.25){p.lit=1;S.lit++;theme.lit?.(p)}}
  if(now==='fire')blazing(dt)
  if(now==='guide')guiding(dt)
  if(now==='free'){if(T<BN.cheer)say('ครบแล้ว! ใส่หมวกปาร์ตี้ถ่ายรูปกันเถอะ');else if(ballHint())say('ปัดเพื่อขว้างบอล');else if(joy.ghost&&(S.tell=(S.tell||0)+dt)<12)say(SOFT?'ลากนิ้วพาเดินเล่นได้ครับ':'ลากเล่นต่อได้เลยครับ');else say('');S.moved=S.moved||!!wish();steer(dt);if(S.moved){follow(dt);if(race||B.s==='fly'){G.d+=1.2;G.h+=.45;if(!hero.v&&!wish()){const o=hero.face(B.n.clone().sub(hero.n),dt*5);if(o>.3)pivot(hero,.6)}}}else{G.n.copy(at(2.98+BACK,MID));G.f.copy(along(2.98+BACK));if(antic&&antic.end)shot(7.8*Math.max(1,SPAN),4,-.1,.2);else row();G.k=1.6;toRow(pal,'pal',[],dt)}if(S.later&&t>2.2&&!choosing()&&!swap&&!busy()&&!hush()){S.ends=S.later.filter(d=>d!==hero);S.later=null}if(S.ends&&S.ends.length&&!antic&&!busy()&&t>1.2)own(S.ends.shift(),true);hostLife(gap(hero.n,host.n),dt)}
  if(kState==='sit'&&!running())gait(pal,'sit')
  if(now==='intro')gait(hero,'sit')
  antics(dt);keeper(dt);if(KID)child(dt);balls(dt);if(swap)swapping(dt);ek+=dt;helpers(now,t);let m
  if(envMode==='box')m=inBox();else if(envMode==='mouth')m=mouthM();else if(envMode==='show')m=shown(T).multiply(M(V(),E(0,0,wig.x*.10)));else if(envMode==='host')m=given();else if(envMode==='keep')m=kept()
  else{const to=S.to==='mouth'?mouthM():S.to==='show'?shown(T):S.to==='host'?given():kept(),k=clamp(ek/(S.to==='mouth'?.55:S.to==='host'?.6:1.05),0,1);m=between(from,to,k*k*(3-2*k),S.to==='mouth'?.32:.45,hero.n);if(k>=1)envMode=S.to}
  env.matrix.copy(m);env.matrixWorldNeedsUpdate=true
  if(S.opened){const u=T-S.opened,q=clamp((u-.35)/.7,0,1),b=1+2*(q-1)**3+(q-1)**2;flap.rotation.x=-3.36*sm(0,.5,u);note.position.y=.215*b;note.position.z=mix(-.002,.012,q);note.rotation.z=.03*Math.sin(T*1.4)*q;note.scale.setScalar(1+.12*b)}
  wig.v+=(-260*wig.x-7*wig.v)*dt;wig.x+=wig.v*dt}
const quiet=()=>S.beat==='open'&&S.opened&&T-S.opened>2.2
function toRow(d,mark,others,dt){if(antic&&antic.d===d||d.race)return;if(!d.row&&!walk(d,MARK[mark],1.8,dt,.07)){d.late=(d.late||0)+dt;if(d.late<5)apart(d,others);track(d,dt);return}
  d.row=true;d.v=0;const o=d.face(back(3.05),dt*4);if(o>.25)pivot(d,.45);else if(drying(d));else d.play(SOFT||quiet()?'sit':'happy',.35)}
function cheer(){for(const d of[hero,host])if(d===MAN)seat();else if(d.joy>T)d.play('happy',.2);else d.play(SOFT||quiet()?'sit':'happy',.35)}
// back on its place after a run; true when it is there
function settle(dt){if(antic&&antic.d===host)return false;const m=homeOf(host,'host');if(gap(host.n,m)>.10){walk(host,m,1.4,dt);if(S.beat==='free')apart(host,[hero]);return false}host.v=0;const b=flat(back(3.05),host.n.clone());if(Math.abs(host.angle(b))>.25&&S.beat==='arrive'){host.face(b,dt*6);return false}return true}
function hostLife(l,dt){if(SOFT){waits(l,dt);return}if(MAN){elder(l,dt);return}if(host.race||antic&&antic.d===host||!settle(dt))return;const b=back(3.05),d=hero.n.clone().sub(host.n),near=l<4.3&&(S.beat==='go'||S.t%9<2.5&&l>.9);if(MOOD==='slowBlink'){if(host.blinkAt===undefined)host.play('sit',.35);if(l<4.3&&(S.nextLid=(S.nextLid??.4)-dt)<0){S.nextLid=4.5;blink(host)}}
  else if(host.joy>T)host.play('happy',.25);else host.play(near?(MOOD==='zoomies'&&S.beat==='go'?'happy':'wave'):'sit',.35,1)
  host.face((S.beat==='go'||S.moved)&&l<4.5&&flat(d.clone(),host.n).dot(b)>.2?d:b,.02)}
// ---------------------------------------------------------------- a quiet card: the meeting, and how the one who waited goes along afterwards
// what changes in the page: two ways to be in the picture instead of three, no fireworks, and nobody can send the one who waits to himself
if(SOFT){const b=q=>posesB.querySelector(`[data-k=${q}]`);b('funny')?.remove();const s=b('jump');s.dataset.k='stand';for(const c of[...s.childNodes])if(c.nodeType===3&&c.textContent.trim())c.textContent='ยืนชิดกัน';s.querySelector('svg').innerHTML='<path d="M15 25C6 18.500 3.500 15 3.500 11A5.800 5.800 0 0 1 15 8.500 5.800 5.800 0 0 1 26.500 11C26.500 15 24 18.500 15 25z"/>';$('#askfire').hidden=true;$('#askplay').textContent='เดินเล่นต่อ';$('#askfire').classList.add('away');rowB.setAttribute('aria-label','เลือกคนพาไป')}
function only(list){if(SOFT)[...list.children].forEach((b,i)=>b.hidden=dogs[i]===dear&&S.beat!=='free');for(const d of dogs)if(d.person)list.children[dogs.indexOf(d)].hidden=true}
const jingle=(v=1)=>{snd.tone(1046.5,{v:.035*v,d:.7,a:.012});snd.tone(1318.5,{v:.022*v,d:.6,a:.012,at:.10})}
const toward=(d,o,k)=>flat(back(3.05).addScaledVector(flat(o.n.clone().sub(d.n),d.n),k),d.n)
// He sees them come, lifts his head, gets up, walks the last steps and sits down close beside the one who came. Everybody sits, a few petals fall, nobody says anything; then the letter
function meeting(dt){const t=S.t,d=host;if(kState!=='run')kState='run';G.n.copy(at(2.98+BACK,(MS.pal+.03+MS.hero)/2));G.f.copy(along(2.98+BACK));shot(4.35*Math.max(1,SPAN),1.55,.62,.2,1.15);toRow(pal,'pal',[hero,host],dt);d.heed=S.near2?0:1
  if(!S.came){if(walk(hero,MARK.hero,.62,dt,.05))S.came=t;track(hero,dt)}else{hero.v=0;const o=hero.face(toward(hero,d,.45),dt*2.4);if(o>.2)pivot(hero,.5);else hero.play(S.near2&&t>S.near2+.5?'sit':'idle',.5)}
  if(t<1.1){d.v=0;d.play('sit',.4)}else if(t<2.3){d.v=0;d.play('idle',.6);d.wag=mix(d.wag||0,1,ease(3,dt));if(!S.up){S.up=1;jingle(.8)}}
  else if(!S.near2&&!(S.came&&t>S.came+.5||t>5)){d.v=0;d.play('idle',.6)}
  else if(!S.near2){d.wag=mix(d.wag,.6,ease(2,dt));if(walk(d,MARK.host,.46,dt,.05)||t>10){d.v=0;const o=d.face(toward(d,hero,.45),dt*2.4);if(o>.2)pivot(d,.5);else{S.near2=t;jingle()}}track(d,dt)}
  else{d.v=0;d.play('sit',.6);d.wag=mix(d.wag,0,ease(1.2,dt));if(t>S.near2+1.1){d.fond=hero.n;hero.fond=d.n}}
  if((S.leaf=(S.leaf||0)-dt)<0){S.leaf=calm?1.2:.42;const p=at(2.95+BACK+(rnd()-.5)*.22,(rnd()-.5)*.62);bits.add(over(p,2.1+rnd()*.7),{v:V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(.25),g:.10,drag:.9,kind:6,life:4.6,size:.11+rnd()*.05,floor:1,spin:(rnd()-.5)*2.4,color:(theme.petal||['#FFFFFF'])[rnd()*(theme.petal||[1]).length|0],fade:.4})}
  if(S.near2&&t>S.near2+4.4||t>16){d.fond=hero.fond=null;d.wag=0;d.heed=0;go('give')}}
// the raised head
// The clips wink, laugh and show the tongue now and then: here a closed eye is a blink and opens again, and the mouth keeps a small smile unless he runs or talks
function heed(dt){const says=GD?GD.who:read.open?read.dog:null;for(const d of dogs){const e=d.eyes2||=['L','R'].flatMap(q=>[d.g.getObjectByName('eye'+q),d.g.getObjectByName('arc'+q)]),lid=i=>!!(e[i+1]&&e[i+1].scale.x>.15||e[i]&&Math.min(e[i].scale.x,e[i].scale.y,e[i].scale.z)<.75),l=lid(0),r=lid(2);d.shutFor=l!==r?1:l?Math.min(9,(d.shutFor||0)+dt):0   /* one eye alone is a wink: at once open */ 
  if(!d.trick&&d!==says&&!(posed&&posed.mask)){const still=d.v<.6&&B.by!==d&&!(d===hero&&/mouth|fly/.test(envMode));if(d.shutFor>.15||still)wear(d,d.shutFor>.15?{...look('rest')}:null,still?(d===dear?0:.10):null,1,false)}
  d.hl=mix(d.hl||0,d.heed&&!d.trick?1:0,ease(2.2,dt));if(d.hl>.02)wear(d,{...look('rest'),up:.17*d.hl},null,d.hl,false)}}
// before they come he sits and looks down the way; afterwards he walks along, on the side where the friend is not
function waits(l,dt){const d=host;if(S.beat==='go'){d.v=0;d.play('sit',.35);d.heed=l<4.6;if(l<5)d.face(hero.n.clone().sub(d.n),.012);return}
  d.heed=0;if(d.race||d.trick||antic&&antic.d===d)return;if(!S.moved){toRow(d,'host',[hero],dt);return}
  const left=V().crossVectors(hero.n,C.f),aim=hero.n.clone().addScaledVector(hero.f,.28*hero.v/R).addScaledVector(C.f,.16/R).addScaledVector(left,-kSide*(hero.rad+d.rad+.16)/R).normalize();if(d.to&&gap(d.to,aim)<3)d.to.lerp(aim,ease(5,dt)).normalize();else d.to=aim
  const e=gap(d.n,d.to);d.held=e>2.4?(d.held||0)+dt:0;if(e>.30||hero.v>.25){d.rest=0;if(goTo(d,d.to,clamp(hero.v*.95+e*1.5,.3,3.4),dt,.07,d.held)){d.v=mix(d.v,hero.v,ease(5,dt));d.face(hero.f,dt*3);d.move(d.v*dt);apart(d,others(d));gait(d)}}
  else{d.rest=(d.rest||0)+dt;d.v=mix(d.v,0,ease(6,dt));if(d.v<.05)d.v=0;d.move(d.v*dt);if(d.rest>.6&&d.rest<4)d.face(hero.n.clone().sub(d.n),dt*1.1);gait(d,d.rest>4?'sit':'idle')}}
// tapped: he comes near, between the played pet and the viewer, turns round and gives a paw
function coming(dt){const q=antic,d=q.d;q.t+=dt;if(hero.v>.8){antic=null;return}const left=V().crossVectors(hero.n,C.f),side=q.side||=d.n.clone().sub(hero.n).dot(left)>0?1:-1
  if(!q.p){const to=hero.n.clone().addScaledVector(C.f,-.40/R).addScaledVector(left,side*(hero.rad+d.rad)*.95/R).normalize(),l=gap(d.n,to);d.wag=mix(d.wag||0,.7,ease(3,dt));if(goTo(d,to,clamp(l*1.1,.45,2.4),dt,.10,q.t-3)||q.t>7){q.p=1;q.t=0}}
  else if(q.p===1){d.v=0;const o=d.face(flat(cam.position.clone().sub(over(d.n,0)),d.n),dt*3.4);if(o>.2&&q.t<2)pivot(d,.55);else{q.p=2;begin(d,d.act.wave?'hand':'bow');jingle();hearts(d,2)}}
  else if(!d.trick){d.wag=0;d.rest=1;antic=null}}
// the picture: he sits in the middle, the smallest of the others beside him, the two tall ones behind
function round3(){const m=dear,o=dogs.filter(d=>d!==m).sort((a,b)=>a.tall-b.tall),a=-(m.rad+o[0].rad)*1.12/R,y=[(m.rad*.75+o[2].rad*1.05)/R,a-(o[1].rad*1.0)/R],wide=d=>Math.max(d.rad*1.5,d.rad*.9+.24)/R,lo=y[1]-wide(o[1]),hi=y[0]+wide(o[2]),half=Math.max(-lo,hi);return{at:new Map([[m,at(2.93,0)],[o[0],at(2.93,a)],[o[2],at(3.035,y[0])],[o[1],at(3.035,y[1])]]),l:[...dogs].sort((a,b)=>a.tall-b.tall),mid:0,half:half*R}}
// ---------------------------------------------------------------- a person: he waits at the house, stands, waves, kneels down for a kiss, walks along slowly. Everything here hangs on MAN; without one nothing changes
// laughing: three or four soft low notes going down. A kiss: one tiny round sound
const laugh=(v=1)=>{for(let i=0;i<4;i++)snd.tone(MAN.voice.f*[1.26,1.19,1.12,1][i],{type:'triangle',to:MAN.voice.f*[1.10,1.04,.98,.86][i],v:.17*v,d:.12,a:.014,at:i*.17})},peck=()=>snd.tone(640,{to:1010,v:.08,d:.06})
// the kiss. p 0: she runs or walks up while he kneels; 1: into his arms (a big one: front paws up); 2: kisses; 3: down again. w: who kisses, e: how far it is in his arms
function embrace(story){const w=hero;MAN.joy=w.joy=0;MAN.to=null;w.gaze=null;dried(w);antic={kind:'kiss',d:MAN,w,story,small:w.tall<.8,t:0,p:0,e:0,k:0,pk:0,from:null};S.kissed=T;snd.hello(MAN.voice);MAN.play('kneel',.25,1.3)}
const enough=()=>{const q=antic;if(!smooch()||q.over)return;q.over=1;if(q.p===0){stopAntic();MAN.play('idle',.4)}else if(q.p<3)leaveArms(q)}
// where it stands afterwards: in the story its place beside him, else in front of him where it came from
function leaveArms(q){const w=q.w;q.p=3;q.t=0;q.e0=q.e;if(q.small)snd.puff();if(q.story)q.g={n:MARK.hero.clone(),f:back(3.03)};MAN.play('kneel',.2,-1.6);MAN.act.kneel.time=1.25;MAN.up2=T+.74}
// down on the ground beside them: only from standing, straight from his knee he would sink into it
function seat(){if(MAN.up2&&T<MAN.up2)return;MAN.up2=0;MAN.play('sit',.6)}
function apartAgain(){const q=antic,w=q.w;if(q.g)w.put(q.g.n,q.g.f);w.up=w.hv=w.wag=0;w.air=false;w.v=0;MAN.joy=0}
function kissing(dt){const q=antic,w=q.w,d=MAN,away=flat(w.n.clone().sub(d.n),d.n);q.t+=dt;q.age=(q.age||0)+dt;d.v=0
  // he looks towards who comes; in the story he keeps to the front of the house
  if(q.p===0){let to=q.dir||=away.clone();if(q.story){const b=back(3.05),a=Math.atan2(V().crossVectors(b,away).dot(d.n),b.dot(away));to=b.applyAxisAngle(d.n,clamp(a,-.35,.35))}d.face(to,dt*5);if(d.now==='kneel'&&q.t>.95)d.play('kneelHold',.15)
    const f=d.f,l=V().crossVectors(d.n,d.f),far=q.small?.98:.80+w.rad*.9,goal=d.n.clone().addScaledVector(f,far*(q.small?1:.86)/R).addScaledVector(l,(q.small?.06:far*.42)/R).normalize(),s=gap(w.n,goal);w.wag=1
    if(s>.07&&!q.there){const o=w.face(flat(goal.clone().sub(w.n),w.n),dt*9);w.v=mix(w.v,Math.min(q.small?2.5:1.9,s*4+.4)*(o>1.2?.25:1),ease(7,dt));w.move(Math.min(s,w.v*dt));gait(w);track(w,dt)}else{q.there=1;w.v=0;const o=w.face(flat(d.n.clone().addScaledVector(l,(q.small?0:.12)/R).sub(w.n),w.n),dt*9);if(o<.2&&q.t>.9){q.p=1;q.t=0;q.g={n:w.n.clone(),f:w.f.clone()};d.play('hug',.4);if(envMode==='mouth'){fly('host');snd.rustle()}if(q.small)snd.puff();snd.hello(w.voice)}else w.play('idle',.15)}
    if(q.t>6)enough()}
  else if(q.p===1){const D=q.small?.42:.5;q.e=clamp(q.t/D,0,1);w.v=0;w.play(q.small&&q.e<.55?(w.act.dash?'dash':'run'):q.small?'sit':'idle',.16);if(q.e>=1){q.p=2;q.t=0;laugh()}}
  else if(q.p===2){q.e=1;w.play(q.small?'sit':'idle',.2);
    // quick kisses, each a small touch of the nose
    const at0=[.12,.50,.84,1.34,1.66],u=q.t;q.k=Math.max(0,...at0.map(a=>sm(a-.13,a,u)*(1-sm(a+.02,a+.17,u))));if(q.pk<at0.length&&u>at0[q.pk]){const c=q.cheek||over(d.n,1);peck();if(q.pk%2===0)bits.add(c.clone().addScaledVector(d.n,.12),{kind:1,color:HEART,size:.20,v:d.n.clone().multiplyScalar(.75).addScaledVector(V().crossVectors(d.n,d.f),.18*(q.pk-1)),life:1.3,fade:.4})
      for(let i=0;i<(calm?1:4);i++)bits.add(c.clone(),{v:flat(V(rnd()-.5,rnd()-.5,rnd()-.5),d.n).multiplyScalar(.45).addScaledVector(d.f,.35).addScaledVector(d.n,.6+rnd()*.5),g:3.6,life:.6,size:.035+rnd()*.025,color:'#BFE6F5',fade:.3});if(q.pk===3)laugh(.7);q.pk++}
    if(q.t>2.05)leaveArms(q)}
  else{w.v=0;q.e=(q.e0??1)*(1-clamp(q.t/.42,0,1));w.play(q.t<.3?'idle':'happy',.15);if(q.e<=0){const s=q.story;stopAntic();if(s)S.done=1;else{hearts(w,2);MAN.bit=null;w.joy=T+.8}return}}
  // seen from the front, a little from his right, so that his face stays free
  const r=V().crossVectors(d.f,d.n);if(q.story&&(calm||q.p===3)){G.n.copy(at(2.98,MID));G.f.copy(along(2.98));row()}else{G.n.copy(d.n).addScaledVector(d.f,.22/R).normalize();G.f.copy(flat(d.f.clone().multiplyScalar(-1).addScaledVector(r,-TUNE.c),G.n));shot(3.5,1.5,.80,.05,q.story?2.1:2.4)}}
// after all bones are set: the nose of who kisses is brought to his cheek, the body follows
const CM=new THREE.Matrix4(),CQ=new THREE.Quaternion(),CX=V(),GMAT=new THREE.Matrix4();const nose=d=>d.nose||=(()=>{let best=-9,p=V(),b=d.bone.head,v=V();const m0=d.g.matrix.clone();d.g.updateMatrixWorld(true);const f=d.f;d.g.traverse(m=>{if(!m.isSkinnedMesh||m.material.side===THREE.BackSide)return;const a=m.geometry.attributes,B=m.skeleton.bones;for(let i=0;i<a.position.count;i+=2){let k=0,w=-1;for(let j=0;j<4;j++)if(a.skinWeight.getComponent(i,j)>w){w=a.skinWeight.getComponent(i,j);k=a.skinIndex.getComponent(i,j)}if(B[k].name!=='head')continue;m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);const q=v.dot(f);if(q>best){best=q;p.copy(v)}}});return b.worldToLocal(p.clone())})()
function carried(dt){const q=antic,w=q.w,d=MAN;if(q.p===0||!q.g)return;const n=d.n,f=d.f,l=V().crossVectors(n,f);nose(w);d.g.updateMatrixWorld(true)
  const c=q.cheek=d.bone.head.localToWorld(V(...d.cheek)),o=d.bone.head.localToWorld(V(d.cheek[0]+.82,d.cheek[1]+.10,d.cheek[2]+.56)).sub(c).normalize(),goal=c.clone().addScaledVector(o,.012+.085*(1-q.k));basis(q.g.n,q.g.f,0,GMAT);const s=w.k*w.size,e=q.p===2?1:sm(0,1,q.e);let to
  const place=(F,U)=>{const X=V().crossVectors(U,F).normalize();CM.makeBasis(X,U,F);w.g.matrix.copy(CM).scale(V(s,s,s));w.g.updateMatrixWorld(true);const p=w.bone.head.localToWorld(w.nose.clone());return goal.clone().sub(p)}
  const G0=V().setFromMatrixPosition(GMAT),pos=V();if(q.small){const a=TUNE.a+.05*Math.sin(T*9)*(q.p===2?1:0),h=f.clone().multiplyScalar(-1).addScaledVector(l,TUNE.y).normalize(),F=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(n,Math.sin(a)).addScaledVector(l,TUNE.l).normalize(),U=n.clone().multiplyScalar(Math.cos(a)).addScaledVector(h,-Math.sin(a));U.addScaledVector(F,-U.dot(F)).normalize();pos.copy(place(F,U))}
  else{const h=flat(c.clone().sub(G0),n);let a=0,best=null;for(let i=0;i<9;i++){a=i*.075;const F=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(n,Math.sin(a)),U=n.clone().multiplyScalar(Math.cos(a)).addScaledVector(h,-Math.sin(a)),p=place(F,U),hind=p.clone().addScaledVector(F,-.42*w.tall/1.15*.62).dot(n)-R;best={p,F,U,hind};if(hind<=.0)break}pos.copy(best.p);place(best.F,best.U)}
  // from the ground up in an arc, and down again
  CQ.setFromRotationMatrix(CM);const q0=new THREE.Quaternion().setFromRotationMatrix(GMAT),P2=G0.clone().lerp(pos,e).addScaledVector(n,(q.small&&!calm?.9:0)*e*(1-e));q0.slerp(CQ,e);w.g.matrix.compose(P2,q0,V(s,s,s));w.g.matrixWorldNeedsUpdate=true;w.g.updateMatrixWorld(true);w.n.copy(P2).normalize();flat(w.f,w.n);w.air=true;w.up=0}
const TUNE={a:.85,y:-.65,l:.26,c:.5}
// tapped in free play: a kiss when the one who is played is near, else he waves or laughs
function greet(){const l=gap(hero.n,MAN.n);S.greet=(S.greet||0)+1;if(!calm&&!antic&&!race&&!swap&&!B.by&&!hero.trick&&hero.up===0&&l<2.6&&S.greet%3!==0){embrace(false);hurry();return}
  MAN.to=null;MAN.v=0;const w=S.greet%2;MAN.bit={c:w?'wave':'shake',t:T+(w?2.5:1.8)};if(w)snd.hello(MAN.voice);else laugh();hearts(MAN,2)}
// waits standing and waves when they come near; afterwards he walks along now and then, slowly, on the free side a little ahead, and turns to whoever is played
function elder(l,dt){const d=MAN;if(antic&&antic.d===d)return;const see=hero.n.clone().sub(d.n)
  if(d.up2){if(T>d.up2)d.up2=0;return}
  if(S.beat==='go'){d.v=0;if(l<7)d.face(see,dt*1.1);d.play(d.joy>T?'happy':l<6.2?'wave':'idle',.4);return}
  if(d.bit){d.v=0;d.play(d.bit.c,.25);if(l<6)d.face(see,dt*2);if(T>d.bit.t){d.bit=null;d.rest=T+3}return}
  if(!S.moved){d.v=0;d.face(back(3.05),dt*2);d.play(d.joy>T?'happy':'idle',.5);return}
  if(KID&&antic&&antic.kind==='nuzzle'){d.to=null;d.v=0;d.play('idle',.3);d.face(KID.n.clone().sub(d.n),dt*2);return}
  if(d.to){d.held=(d.held||0)+dt;if(gap(d.to,hero.n)<hero.rad+d.rad+.2||gap(d.to,hero.n)>3.2)d.to=null;else if(goTo(d,d.to,.42,dt,.12,d.held-6)||d.held>14){d.to=null;d.rest=T+7+rnd()*7}return}
  d.v=mix(d.v,0,ease(8,dt));if(d.v<.04)d.v=0;d.move(d.v*dt);if(d.v){gait(d);return}d.play(d.joy>T?'happy':'idle',.4);if(l<6&&Math.abs(d.angle(see))>.5||d.turns){const o=d.face(see,dt*1.3);d.turns=o>.08}
  if(T>(d.rest??=T+5)-(l>2.6?4:0)&&l>.8&&l<9&&!race&&!busy()){const x=V().crossVectors(hero.n,C.f);d.held=0;d.to=hero.n.clone().addScaledVector(C.f,(.30+1.0*rnd())/R).addScaledVector(x,-kSide*(1.0+.5*rnd())/R).normalize();if(solid.some(p=>gap(p.n,d.to)<p.r+d.rad+.05)||KID&&(W.wet(d.to)>-.45||!fordable(d.n,d.to))){d.to=null;d.rest=T+2}}}
// ---------------------------------------------------------------- a small person beside the one who waits (card: "with"). Everything here hangs on KID. He is never far from her: at her side at the house, at her hand afterwards
const giggle=(v=1)=>{const f=KID.voice.f;for(let i=0;i<5;i++)snd.tone(f*[1,1.19,1.06,1.26,1.12][i],{type:'sine',to:f*[1.16,1.36,1.2,1.42,1.0][i],v:.12*v,d:.075,a:.008,at:i*.115})},clap=()=>snd.noise(1900,.05,.05),hopUp=(d,v)=>{if(!calm&&d.up===0&&!d.air)spring(d,v)}
// beside her: s 1 on her left, -1 on her right
const handOf=s=>{const m=MAN;return m.n.clone().addScaledVector(V().crossVectors(m.n,m.f),s*(m.rad+KID.rad+.03)/R).addScaledVector(m.f,.03/R).normalize()}
const clearFor=(n,r)=>W.wet(n)<=0&&!solid.some(p=>gap(p.n,n)<p.r+r),fordable=(a,b)=>{for(let i=1;i<10;i++)if(W.wet(a.clone().lerp(b,i/10).normalize())>.28)return false;return true}
function child(dt){const d=KID,b=S.beat,m=MAN;if(b==='photo'||b==='guide'||b==='fire'||antic&&antic.kind==='nuzzle')return;const see=hero.n.clone().sub(d.n),l=gap(hero.n,d.n),glad=(c='idle')=>d.play(d.joy>T?'happy':c,.3)
  if(b!=='free'){const on=smooch()&&antic.p>0&&antic.p<3;d.v=0
    if(gap(d.n,MARK.with)>.08&&!on){walk(d,MARK.with,.8,dt,.05);return}
    if(b==='go'){if(l<7)d.face(see,dt*1.4);const w=l<5.8;if(w&&!d.saw){d.saw=1;giggle(.7);d.wv=T}if(!w){glad();return}const u=(T-d.wv)%4.4;d.play(u<2.5?'wave':'happy',.3);if(u>2.7&&u<3.9)hopUp(d,1.3);return}
    if(on||b==='kiss'||b==='arrive'){d.face(b==='arrive'?back(3.05):see,dt*4);if(on){cheerOn(d,dt);return}d.play(b==='kiss'&&S.done?'happy':b==='kiss'&&antic&&antic.t<1.2?'wave':'happy',.3);return}
    d.face(back(3.05),dt*4);if(d.up>0)return;if(m.now==='sit'){if(d.now==='happy'||d.now==='wave'){d.play('idle',.25);d.sitAt=T+.3}else if(T>(d.sitAt||0))d.play('sit',.55)}else glad();return}
  // free play
  const on=smooch();if(d.bit&&T<d.bit.t&&!on){d.v=0;d.play(d.bit.c,.2);if(l<6)d.face(see,dt*3);if(d.bit.c==='happy')hopUp(d,1.35);return}d.bit=null
  if(!S.moved&&!on){d.v=0;d.play(m.now==='sit'?'sit':d.joy>T?'happy':'idle',.5);d.face(back(3.05),dt*3);return}
  // her free hand: on dry ground, away from who is played; while she kisses the other side of her
  const side=d.side2||=1,bad=s=>{const n=handOf(s);return(clearFor(n,d.rad*.6)?0:2)+(gap(n,hero.n)<hero.rad+d.rad?1:0)};if(on)d.side2=-1;else if(T>(d.look2||0)){d.look2=T+.5;if(bad(side)>bad(-side))d.side2=-side}
  const to=handOf(d.side2),e=gap(d.n,to);if((e>(d.v>.05?.07:.17)||m.v>.12)&&!(T<(d.stay||0)&&m.v<.05&&gap(d.n,m.n)<1.1)){const p0=d.n.clone();d.calmT=0;
    // round her in a ring, never through her
    const a=flat(d.n.clone().sub(m.n),m.n),z=flat(to.clone().sub(m.n),m.n),w=Math.atan2(V().crossVectors(a,z).dot(m.n),a.dot(z)),ring=m.rad+d.rad+.04,x=Math.abs(w)>.5&&gap(d.n,m.n)<ring+.5?m.n.clone().addScaledVector(a.applyAxisAngle(m.n,clamp(w,-.55,.55)),(ring+.03)/R).normalize():to
    const v=clamp(m.v*1.02+e*1.5,.16,1.25),o=e>.05?d.face(flat(x.clone().addScaledVector(m.f,m.v*.5/R).sub(d.n),d.n),dt*7):0;d.v=mix(d.v,v*(o>1.2?.3:1),ease(6,dt));d.move(d.v*dt);for(const q of folk)for(const c of[.24,0,-.24]){const p=q.n.clone().addScaledVector(q.f,c*q.tall/.9/R).normalize();if(gap(p,d.n)<(q.rad+d.rad)*.8)d.out(p,(q.rad+d.rad)*.8)}if(gap(d.n,m.n)<ring-.03)d.out(m.n,ring-.03);if((d.held||0)<.9)d.push(solid);
    // held up by something: near enough he stays there a while, else nothing holds him any more
    d.held=gap(p0,d.n)<d.v*dt*.4?(d.held||0)+dt:Math.max(0,(d.held||0)-dt*.5);if(d.held>.35&&gap(d.n,m.n)<1.0&&m.v<.05){d.stay=T+3;d.held=0}gait(d);return}
  d.v=mix(d.v,0,ease(9,dt));if(d.v<.04)d.v=0;d.move(d.v*dt);if(d.v){gait(d);return}if(on){d.face(m.f,dt*4);cheerOn(d,dt);return}
  glad();if(l<6)d.face(see,dt*1.6);d.calmT=(d.calmT||0)+dt;if(d.calmT>(d.next2||=5+rnd()*5)){d.calmT=0;d.next2=6+rnd()*7;const c=rnd()<.5?'wave':'happy';d.bit={c,t:T+(c==='wave'?2.5:1.5)};if(rnd()<.6)giggle(.45)}}
// while she is kissed he claps and jumps
function cheerOn(d,dt){const p=antic?antic.p:0;d.play(p===1||p===2?'happy':'idle',.2,1.15);if(p!==1&&p!==2)return;hopUp(d,1.45);if((d.clap=(d.clap||0)-dt)<0){d.clap=.31;if(!calm)clap()}if(antic.k&&!antic.gig&&antic.t>.6){antic.gig=1;giggle(.8)}}
// tapped: a dog who is near comes and nuzzles him softly, else he laughs and hops
function tickle(){const d=KID;d.taps=(d.taps||0)+1;d.bit=null;const ok=o=>!o.race&&!o.trick&&o.up===0&&B.by!==o&&o.g.visible&&gap(o.n,d.n)<2.6,c=folk.filter(o=>ok(o)&&(o!==hero||hero.v<.3)).sort((a,b)=>gap(a.n,d.n)-gap(b.n,d.n)-(a===hero?.9:b===hero?-.9:0))
  if(c.length&&!calm&&!antic&&!swap&&!race&&!wilds()&&d.taps%3!==0){const o=c[0];if(o===pal)stopFun();if(o.shake)dried(o);o.joy=d.joy=0;antic={kind:'nuzzle',d:o,w:d,t:0,p:0};giggle(.6);d.v=0;return}
  d.bit={c:d.taps%2?'shake':'happy',t:T+1.8};giggle();hearts(d,2)}
// p 0: the dog walks up to him, 1: two soft touches of the nose, he laughs; 2: both glad. The dog stops a nose length before him, he never moves
function nuzzling(dt){const q=antic,d=q.d,k=q.w;q.t+=dt;k.v=0;if(d.trick||q.t>9){stopAntic();return}
  if(q.dir===undefined){const o=flat(d.n.clone().sub(k.n),k.n),m=flat(MAN.n.clone().sub(k.n),k.n),a=o.dot(m);if(a>.15)o.addScaledVector(m,.15-a);q.dir=flat(o,k.n);d.g.updateMatrixWorld(true);nose(d);const p=d.bone.head.localToWorld(d.nose.clone());q.reach=clamp(p.clone().normalize().sub(d.n).dot(d.f)*R,.15,.9);q.high=p.length()-R}
  k.face(q.dir,dt*5);const far=q.reach+k.rad*.62+.03,spot=k.n.clone().addScaledVector(q.dir,far/R).normalize(),to=flat(k.n.clone().sub(d.n),d.n);d.dip=mix(d.dip||0,q.p===1?clamp((q.high-k.tall*.72)*1.5,-.25,.5):0,ease(6,dt))
  if(!q.p){k.play('happy',.25);const s=gap(d.n,spot);if(s>.05&&q.t<4.5){const o=d.face(s>.4?flat(spot.clone().sub(d.n),d.n):to,dt*8);d.v=mix(d.v,Math.min(1.1,s*2.6+.18)*(o>1.2?.25:1),ease(6,dt));if(s>.4)d.move(Math.min(s,d.v*dt));else{const w=flat(spot.clone().sub(d.n),d.n);d.n.addScaledVector(w,Math.min(s,d.v*dt)/R).normalize();flat(d.f,d.n)}const g=gap(d.n,MAN.n),w=d.rad*.8+MAN.rad*.8;if(g<w)d.out(MAN.n,w);gait(d);track(d,dt)}else{d.v=0;const o=d.face(to,dt*7);if(o<.12||q.t>5){if(s>.3){stopAntic();k.bit={c:'shake',t:T+1.8};giggle();return}q.p=1;q.t=0;q.n0=d.n.clone();snd.hello(d.voice)}else pivot(d,.5)}}
  else if(q.p===1){d.v=0;d.play('idle',.2);k.play('shake',.25);const u=q.t,z=[.45,1.15].reduce((a,c)=>Math.max(a,sm(c-.28,c,u)*(1-sm(c+.10,c+.36,u))),0);d.n.copy(q.n0).addScaledVector(to,.055*z/R).normalize();flat(d.f,d.n);if((q.i||0)<2&&u>[.45,1.15][q.i||0]){q.i=(q.i||0)+1;snd.tone(520,{to:760,v:.05,d:.07});hearts(k,2);if(q.i===1)giggle()}if(u>1.75){q.p=2;q.t=0}}
  else{d.v=0;d.play('happy',.2);k.play('happy',.25);hopUp(k,1.2);if(q.t>.95){stopAntic();d.joy=0;k.bit=null}}
  if(d===hero&&antic){G.n.copy(k.n).lerp(d.n,.5).normalize();G.f.copy(flat(C.f.clone(),G.n));shot(3.3,1.55,.45,.1,2.6)}}
// the picture: he stands in the middle behind, the smallest sits before him, the two bigger ones on both sides
function family(){if(KID)return family5();const m=MAN,o=others(m).sort((a,b)=>a.tall-b.tall),y=[(m.rad*.80+o[2].rad*1.08)/R,-(m.rad*.80+o[1].rad*1.08)/R],wide=d=>Math.max(d.rad*1.5,d.rad*.9+.24)/R,lo=y[1]-wide(o[1]),hi=y[0]+wide(o[2]);return{front:o[0],at:new Map([[m,at(3.05,0)],[o[0],at(2.915,0)],[o[2],at(2.985,y[0])],[o[1],at(2.985,y[1])]]),l:[...dogs].sort((a,b)=>a.tall-b.tall),mid:(lo+hi)/2,half:(hi-lo)/2*R}}
// with the small one: he stands before the other, the smallest dog beside him, the two bigger ones a little further out
function family5(){const m=MAN,k=KID,o=folk.slice().sort((a,b)=>a.tall-b.tall),w=(o[0].rad+k.rad)*1.06/R,x=[-w*.52,w*.48],y=[(m.rad*.80+o[2].rad*1.08+.13)/R,-(m.rad*.80+o[1].rad*1.08+.13)/R],wide=d=>Math.max(d.rad*1.5,d.rad*.9+.24)/R,lo=y[1]-wide(o[1]),hi=y[0]+wide(o[2]);return{front:o[0],at:new Map([[m,at(3.05,0)],[o[0],at(2.90,x[0])],[k,at(2.925,x[1])],[o[2],at(2.985,y[0])],[o[1],at(2.985,y[1])]]),l:[...dogs].sort((a,b)=>a.tall-b.tall),mid:(lo+hi)/2,half:(hi-lo)/2*R}}
// ---------------------------------------------------------------- frame
// two quality levels, chosen by how long frames really take. It starts light, steps up when frames are quick, down when they are not.
// light: pixel ratio 1.25, a third of the snow, dark lines on the dogs and on what is near. full: up to 2, all snow, all lines.
const want=/q=(light|full)/.exec(location.hash)?.[1],top=Math.min(devicePixelRatio||1,2),Q={level:want==='full'?1:0,fixed:!!want,k:0,pr:1,n:0,slow:0,quick:0,ups:0,rest:0,log:[]};Q.k=Q.level;Q.pr=Q.level?top:Math.min(top,1.25)
function level(l){Q.level=l;Q.pr=l?top:Math.min(top,1.25);if(l)Q.ups++;else Q.rest=T+12;Q.log.push((l?'full ':'light ')+T.toFixed(1));pr()}
function judge(g){if(Q.fixed||T<.4||g>400)return;Q.n++;if(g>22)Q.slow++;if(g<19)Q.quick++;if(Q.n<45)return
  if(Q.level&&Q.slow>Q.n*.3)level(0);else if(!Q.level&&Q.quick>Q.n*.9&&Q.ups<2&&T>Q.rest)level(1);Q.n=Q.slow=Q.quick=0}
const pr=()=>{r.setPixelRatio(Q.pr);r.setSize(innerWidth,innerHeight,false);lineU.uRes.value.set(innerWidth,innerHeight);const px=innerHeight*Q.pr/(2*Math.tan(cam.fov*Math.PI/360));bits.u.uPx.value=night.u.uPx.value=px;flakes.userData.uPx.value=px;sky.userData.pr.uPR.value=Q.pr}
function size(){const a=innerWidth/innerHeight;cam.aspect=a;cam.fov=a<1?52:40;wide=a<.52?.52/a*.97:a<1?1:1.12;cam.updateProjectionMatrix();pr()}
addEventListener('resize',size)
let last=0
// what stands between the viewer and Niji turns see-through
const EYE=V(),SEG=V(),PT=V();function between2(p){SEG.copy(EYE).sub(cam.position);const k=clamp(PT.copy(p).sub(cam.position).dot(SEG)/SEG.lengthSq(),0,1);return k>.97||k<=0?9:PT.copy(cam.position).addScaledVector(SEG,k).distanceTo(p)}
const TOP=V();function clear(dt){const show=S.beat==='zoom'||!!antic&&antic.end&&!S.moved,told=!!GD,foc=told?GD.who:hero,off=planet.nofade||!(running()||told||S.beat==='arrive'||S.beat==='kiss'||show);EYE.copy(over(foc.n,foc.tall*(told?.8:.53)));
  // while she runs wild the whole ring must be seen: hero, runner, place at the house and both sides of the ring
  const see=[EYE.clone()];if(show){const x=V().crossVectors(C.n,C.f).multiplyScalar(1.15/R),m=S.mid||hero.n;see.push(over(host.n,.35),over(MARK.host,.4),over(pal.n,.5),...(porter.g.visible?[over(porter.n,.35)]:[]),over(m.clone().add(x).normalize(),.2),over(m.clone().sub(x).normalize(),.2),over(m.clone().addScaledVector(C.f,-1/R).normalize(),.2))}
  const k=ease(7,dt)
  for(const q in K){const list=K[q].list;if(K[q].tall<.45)continue;for(const p of list){let want=1;if(!off&&p.n.dot(C.n)>.55){const w=Math.min(K[q].wide*(p.scale||1),.55)+.16;for(const e of see){EYE.copy(e);for(let i=1;i<=5&&want===1;i++)if(between2(TOP.copy(p.n).multiplyScalar(R+p.high*i/5))<w)want=show?.05:.16;if(want<1)break}}p.fade=Math.abs(p.fade-want)<.01?want:mix(p.fade,want,k)}}
  EYE.copy(see[0]);for(const d of dogs){if(d===foc||show||d===dear||d===MAN&&smooch()){if(told||d===dear||d===MAN)d.bend.uFade.value=1;continue}let want=1;if(!off&&gap(d.n,foc.n)>.35)for(const a of[.3,0,-.3])for(const h of BN.hats?[.35,.8,1.2]:[.35,.8])if(between2(TOP.copy(d.n).multiplyScalar(R+d.tall*h).addScaledVector(d.f,a))<.30)want=.22;if(lies()&&S.moved&&!off&&want===1){const e=EYE.clone();EYE.copy(ballP());for(const a of[.25,0,-.25])for(const h of[.25,.6])if(between2(TOP.copy(d.n).multiplyScalar(R+d.tall*h).addScaledVector(d.f,a))<.24)want=.35;EYE.copy(e)}const u=d.bend.uFade;u.value=Math.abs(u.value-want)<.01?want:mix(u.value,want,k)}}
function life(dt){for(const k in K)K[k].step(dt);A.dt=dt;theme.life(A);clear(dt)
  for(let i=0;i<NP;i++)if(pa[i]>0){pa[i]=Math.max(0,pa[i]-dt*.045);dec.alpha(prints[i],pa[i])}
  bits.step(dt);W.tick(T);const u=flakes.userData;u.uC.value.copy(over(C.n,1.2)).addScaledVector(C.f,-.6);u.uOff.value.addScaledVector(C.n,-theme.fall.down*dt)
  sky.position.copy(cam.position);for(const f of sky.userData.faces)f.quaternion.copy(cam.quaternion)}
function step(dt){T+=dt;story(dt);read.step(dt);for(const d of dogs){d.step(dt);finish(d);if(d.trick&&tricks(d,dt)){d.trick=null;d.play(d===hero&&S.moved?'idle':'sit',.3)}}
  if(smooch())carried(dt);for(const d of dogs)faceFor(d,dt);if(SOFT)heed(dt);night.step(dt,T)
  if(envMode==='mouth'||envMode==='fly'&&S.to==='mouth'&&ek>.42){hero.bone.jaw.rotateX(-.16);hero.bone.t1.scale.setScalar(.02)}else hero.bone.t1.scale.setScalar(1)
  if(B.by)B.by.bone.jaw.rotateX(.20)
  speak(dt);bones(dt)
  if(envMode==='mouth'){env.matrix.copy(mouthM());env.matrixWorldNeedsUpdate=true}life(dt);camera(dt);wearHats();if(posed&&posed.snap)shoot();snd.murmur(running()||S.beat==='zoom'?.010*(1-sm(.1,2.2,-W.wet(hero.n))):0)}
const eye={pos:cam.position,dir:V()},frus=new THREE.Frustum(),PV=new THREE.Matrix4(),NS=flakes.geometry.attributes.position.count
// the picture moves up a little when the talk box would cover the dogs
let lift=0;function room(dt){let to=0;if(read.open){const y=scr(over(hero.n,-.06))[1]+lift;to=S.beat==='open'?clamp(y+14-$('#talk').offsetTop,0,innerHeight*.24):GD&&GD.p<2?clamp(scr(over(GD.who.n,GD.who.tall*.53))[1]+lift-$('#talk').offsetTop,0,innerHeight*.24):0}lift=dt?mix(lift,to,ease(5,dt)):to;if(lift>.5)cam.setViewOffset(innerWidth,innerHeight,0,lift,innerWidth,innerHeight);else if(cam.view){cam.clearViewOffset();lift=0}}
function draw(dt=0){room(dt);Q.k=clamp(Q.k+(Q.level?1:-1)*dt/1.2,0,1);lineU.uFar.value=Q.k>=1?99:mix(3+1.1*(cam.position.length()-R),26,Q.k*Q.k);if(SOFT&&(S.beat==='meet'||S.beat==='go'))lineU.uFar.value=Math.max(lineU.uFar.value,14);   /* he keeps his outline from the first moment they see him */ flakes.geometry.setDrawRange(0,Math.round(NS*mix(.34,1,Q.k)))
  eye.dir.copy(cam.position).normalize();frus.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const rim=Math.acos(R/Math.max(R+.01,cam.position.length()));for(const k in K)K[k].cull(eye,rim,frus,lineU.uFar.value,theme.lineFar)
  for(const d of dogs)d.look();r.render(scene,cam)}
// a long frame is walked in small steps, so that time runs on and nothing is jumped over
const adv=g=>{const dt=Math.min(.15,g/1000),n=Math.ceil(dt/.034);for(let i=0;i<n;i++)step(dt/n);return dt}
function frame(now){requestAnimationFrame(frame);if(document.hidden||S.hold){last=0;return}const g=last?now-last:16.7;last=now;const a=performance.now();judge(g);const dt=adv(g);draw(dt);stats.cpu.push(performance.now()-a);stats.gap.push(g);stats.calls=r.info.render.calls;stats.tris=r.info.render.triangles
  if(stats.gap.length>9000){stats.gap.length=stats.cpu.length=0}
  }
size();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('context lost')})
window.portrait=d=>faces(d)[0].toDataURL();window.tapHost=()=>hello(host);window.anticOn=()=>!!antic;window.way=()=>antic?.way;window.planet={antic:()=>antic,MAN,TUNE,enough,embrace,KID,tickle,wearHats,BN,BONES,HATS,party,hail,shy,first,trick,begin,skin,low,night,fire,kind:k=>{if(k)kind=k;return kind},S,cam,adv,mien,LOOKS,wear,look,ask,openGuide,leaveGuide,leader,view:()=>GD,LOOK,HK:()=>HK,album,ballScr,ballHint,layAt,pose,inPool,choosing,busy,anticD:()=>antic?.d,hi:hello,wetAt:W.wet,funs,fun:()=>fun,own,speed,Q,T:()=>T,dogs,get hero(){return hero},get host(){return host},get pal(){return pal},get porter(){return porter},get niji(){return hero},get kumo(){return pal},get sunny(){return porter},reader,pick,choose,B,race:()=>race,throwBall,snap,posed:()=>posed,dec,things,K,C,G,V,gap,scr,over,env,R,step,draw,hold:v=>{S.hold=v},mode:()=>envMode,info:r.info,read,sheet,letter,steps,wish,progress,where,at,along,flat,joy,snd,missing,theme:theme.name}
step(.016);draw();for(const d of dogs)d.pic=faces(d,d===reader||d===leader||d===first);badges();step(.016);draw();loaded();await melt();body.classList.add('ready');window.ready=1;stats.ready=performance.now();requestAnimationFrame(frame)}
start().catch(fail)

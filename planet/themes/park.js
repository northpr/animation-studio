// The dog park by day. Everything that is park and nothing that is story: main.js and world.js never name a thing from here.
// Its pieces: themes/park/world-raw.glb, made by themes/park/props.py. Angles in radians on a planet of radius 5: .2 is one unit.
import * as THREE from 'three'
import {V,at,along,gap,flat,kick,turn,rnd,basis,R,wet,bank,E1,E2,AX} from '../world.js'
import pieces from './park/world.glb'
const HEART='#FF6B57',STAR='#FFD25A',PETAL='#F6A5C0',DROP='#DDF3FB',HALF=Math.PI/2,GATE=.30,CONF=['#E4632B','#1E9089','#F6A5C0','#F9B429','#7B5FC0']
// strings of flags for the end: t, s, yaw (a quarter turn = along the path), size. The two poles stand .119 to each side
const STRINGS=[[3.17,0,0,1.3],[2.62,.27],[2.62,-.27],[.72,-.34],[3.99,.24],[4.62,-.25],[5.35,.25]]
const BEDS=[[.16,.19],[.44,-.17],[.66,.17],[.95,-.17],[1.62,.17],[1.90,-.17],[2.42,.17],[2.72,-.17],[2.88,.19],[2.86,-.23],[3.62,.27],[3.62,-.27],[4.40,.16],[4.95,-.16],[5.55,.16],[5.95,-.17]]
// sounds as numbers for snd.tone(from Hz,{to,v loud,d seconds,at,type}) and snd.noise(Hz,loud,seconds,{at,type}). Soft, short, and nothing like a bark.
const SOUND={
 leaves:[['n',1300,.14,.12,{type:'bandpass'}],['n',900,.10,.16,{type:'bandpass',at:.10}]],
 petals:[['n',1100,.10,.20,{type:'bandpass'}],['t',784,{v:.06,d:.6,at:.05}],['t',988,{v:.05,d:.7,at:.14}]],
 bloom:[['t',523,{to:659,v:.08,d:.22}],['t',784,{v:.05,d:.40,at:.09}]],
 water:[['n',900,.15,.40],['t',420,{to:640,v:.05,d:.10,at:.06}],['t',520,{to:760,v:.05,d:.10,at:.17}],['t',470,{to:700,v:.04,d:.10,at:.29}]],
 plop:[['t',300,{to:520,v:.12,d:.12}]],
 bounce:[['t',240,{to:330,v:.16,d:.09}],['t',250,{to:320,v:.08,d:.07,at:.26}]],
 wood:[['t',210,{to:165,v:.18,d:.10}]],tip:[['t',190,{to:150,v:.16,d:.12}],['t',240,{to:190,v:.14,d:.10,at:.32}]],
 creak:[['t',330,{to:392,v:.05,d:.16,type:'triangle'}],['t',392,{to:349,v:.04,d:.16,at:.20,type:'triangle'}]],
 cloth:[['n',600,.16,.22]],whirl:[['n',1500,.08,.45,{type:'bandpass'}],['t',520,{to:700,v:.04,d:.40}]],
 flags:[['n',1200,.08,.16,{type:'bandpass'}],['t',659,{v:.05,d:.35,at:.06}]],
 duck:[['t',360,{to:300,v:.07,d:.08,type:'triangle'}],['t',380,{to:310,v:.07,d:.09,at:.13,type:'triangle'}]]}
const play=(snd,k)=>{for(const[w,...a]of SOUND[k])w==='n'?snd.noise(...a):snd.tone(...a)}
const N=V(),M4=new THREE.Matrix4(),Q4=new THREE.Matrix4()
const water=(p,{bits,over,calm},n=12)=>{for(let i=0;i<(calm?4:n);i++)bits.add(p,{v:V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(1.3).addScaledVector(p.clone().normalize(),1.3+rnd()*.7),g:4.2,life:.8,size:.07+rnd()*.05,floor:1,color:rnd()<.5?DROP:'#8FD3EC',fade:.3})}
export default{
 // five hidden bones: behind the club house, by the pond, at the stream, under a tall flower, behind the mailbox [t, s, yaw]
 bones:[[3.80,.13,.4],[1.93,.275,1.2],[1.50,-.33,-.5],[4.31,.315,.9],[-.075,-.235,2.2]],
 name:'park',title:'สวนของพวกเรา',pieces,bg:'#92D6F0',
 ground:{top:'#A9DD80',top2:'#9AD374',path:'#F8E1C2',edge:'#DDBE92',dark:'#A3BCD2',water:'#74CBEA',pool:[1.98,.52],
  // the stream crosses the path between tunnel and pond, and once more on the far side; a splash pool beside the path; puddles on it
  shallow:'#A8E3F2',stream:{at:1.628,lean:.247,half:.046,bend:[[1,-.075,4.362],[2,.092,1.577],[3,-.026,.803]],pools:[[2.17,.178,.112],[.64,.035,.042],[2.76,-.035,.050]]}},
 look:{shade:[.60,.54,.76],unlit:'.45,.30,.12'},
 shadow:{dog:['#2F6B4F',.40],thing:['#2F6B4F',.34]},print:'#CFA777',wetPrint:'#8C6B45',drops:['#DDF3FB','#8FD3EC'],dust:'#FFF3D9',petal:['#F6A5C0','#FFD3E0','#F6A5C0','#FBF3E2'],hint:'#E4632B',
 lineFar:9,decals:380,bits:230,fall:{n:80,calm:30,down:.30,leaf:1,size:.034,vary:.034,rgb:'.93,.40,.55'},
 css:{'--night':'#92D6F0','--hill':'#A9DD80','--hill2':'#7CC25F','--dot':'#FFFFFF','--paper':'#FBF3E2','--ink':'#121212','--name':'#E4632B'},
 loaderSky:'<circle cx="300" cy="120" r="40" fill="#FFD25A" stroke="#121212" stroke-width="4"/><g fill="#FFFFFF" stroke="#121212" stroke-width="4" stroke-linejoin="round"><path d="M40 150a20 20 0 0 1 6-39 30 30 0 0 1 56-8 24 24 0 0 1 34 22 13 13 0 0 1-2 25z"/><path d="M236 236a15 15 0 0 1 4-29 23 23 0 0 1 43-6 18 18 0 0 1 26 17 10 10 0 0 1-2 18z"/></g>',
 loader:['<path d="M-6 0v-30h12V0z" fill="#8A5638" stroke="#121212" stroke-width="4"/><path d="M-20-22a19 19 0 0 1-8-34 24 24 0 0 1 46-8 21 21 0 0 1 6 40z" fill="#2F9E57" stroke="#121212" stroke-width="4" stroke-linejoin="round"/>','<path d="M-2 0v-34h4V0z" fill="#1E9089" stroke="#121212" stroke-width="3"/><g fill="#FBF3E2" stroke="#121212" stroke-width="3"><circle cx="0" cy="-54" r="9"/><circle cx="12" cy="-45" r="9"/><circle cx="8" cy="-32" r="9"/><circle cx="-8" cy="-32" r="9"/><circle cx="-12" cy="-45" r="9"/></g><circle cx="0" cy="-42" r="8" fill="#F9B429" stroke="#121212" stroke-width="3"/>','<path d="M-34 0a14 14 0 0 1 4-24 20 20 0 0 1 36-8A18 18 0 0 1 34-14 9 9 0 0 1 32 0z" fill="#49B563" stroke="#121212" stroke-width="4" stroke-linejoin="round"/>'],
 // a quiet card: late afternoon instead of noon, no strings of flags, and room for them to sit a little nearer (main.js, BACK)
 hush(){if(this.soft)return;this.soft=true;this.bg='#F9D7A6';Object.assign(this.css,{'--night':'#F9D7A6','--hill':'#B9D47C','--hill2':'#94BC5E'});Object.assign(this.ground,{top:'#B9D47C',top2:'#ABC96F',path:'#F8DDB2',edge:'#D9B47F',dark:'#B9A6B4',water:'#8CC9D6',shallow:'#BFE0DE'});this.ground.stream.pools=this.ground.stream.pools.filter(p=>p[0]!==2.76);   /* no puddle where they sit */ this.look={shade:[.70,.55,.62],unlit:'.50,.28,.10'};this.shadow={dog:['#5E6B3C',.40],thing:['#5E6B3C',.34]};this.dust='#FFEFD0'},
 // ---------------------------------------------------------------- sky: a sun at each end of the way and a pale haze over the horizon
 sky(kit){const SUN=`void main(){float d=length(q);float a=1.-smoothstep(.40,.412,d);float i=1.-smoothstep(.372,.384,d);vec3 c=mix(vec3(.02),vec3(1.,.66,.12),i);c=mix(c,vec3(1.,.80,.28),(1.-smoothstep(.27,.28,length(q-vec2(-.05,.06))))*i);
   float g=(1.-smoothstep(.40,1.,d))*.38*(.92+.08*sin(uT*.7));gl_FragColor=vec4(mix(vec3(1.,.93,.66),c,a),max(a,g));`
  kit.face(10,SUN,at(.66,-.17).normalize());kit.face(8,SUN,at(3.35,.27));kit.halo(this.soft?'1.,.93,.78':'.86,.95,.88','.95',true)},
 // ---------------------------------------------------------------- where things stand
 place({mk,rnd,at}){const L={},A={r:.2,h:.25,auto:.82}
  // the start: mailbox where it always is, two paw posts with an open gate, low fence. No arch: the camera behind Niji would look straight at it
  L.mailbox=[mk(.055,-.128,{h:.6,r:.2,yaw:-.42,lift:.7})]
  L.gatePost=[mk(GATE,.192,{h:.9,r:.17,lift:.7}),mk(GATE,-.192,{h:.9,r:.17,lift:.7})]
  L.gateLeaf=[mk(GATE,.170,{h:.35,yaw:1.15,open:1,auto:.75}),mk(GATE,-.170,{h:.35,yaw:Math.PI-1.15,open:-1,auto:.75})]
  L.fence=[[GATE,.318],[GATE-.02,.516,.12],[GATE,-.318],[GATE-.02,-.516,-.12],[3.52,.36,.5],[3.44,.55,.9],[3.52,-.36,-.5],[3.44,-.55,-.9],[4.87,.30,HALF],[5.075,.30,HALF],[5.28,.30,HALF]].map(([t,s,yaw=0])=>mk(t,s,{yaw,h:.3,r:.30,shade:[1.35,.28]}))
  // the 13 tall flowers that open, at the same places as the lanterns in the snow, moved where the park stands in their way
  L.light=[[.20,.255,1],[.60,-.24],[1.02,.24],[1.76,-.365],[1.86,.24],[2.50,-.22],...(this.soft?[[3.02,.36],[3.02,-.36]]:[[2.90,.27],[2.90,-.27]]),[3.78,-.24],[4.25,.24],[4.75,-.24],[5.45,.24],[5.80,-.24]].map(([t,s,l])=>mk(t,s,{h:1.2,r:.15,lit:l||0,lift:.7,auto:1.42}))
  // along the way
  L.hydrant=[mk(.50,.20,{h:.35,r:.2,yaw:.5,auto:.75})]
  L.seesaw=[mk(.80,.29,{h:.35,r:.40,yaw:HALF,pivot:.32,auto:1.0})]
  L.weave=[0,1,2,3,4,5].map(i=>mk(.88+i*.085,-.30,{h:.5,r:.08,auto:.78,shade:[1.9,.3]}))
  L.tunnel=[mk(1.40,.41,{h:.35,r:.70,yaw:.45,tap:.6,lift:.7,shade:[1.35,.38]})]
  L.jump=[mk(1.71,-.225,{h:.4,r:.45,yaw:.10,tap:.5,auto:1.15,shade:[1.3,.26]})]
  L.pond=[mk(1.98,.52,{h:.05,r:1.02,tap:.8,shade:[.1,0]})];L.duck=[mk(1.95,.49,{h:.2,yaw:1,sink:.03})]
  L.fountain=[mk(2.22,-.42,{h:.7,r:1.05,tap:.8,auto:1.75,lift:.7,shade:[1.3,.38]})]
  L.sign=[mk(2.36,.225,{h:.5,r:.17,yaw:.5})];L.blossom=[mk(2.64,.50,{h:1.4,r:.34,yaw:.3,tap:.8,auto:1.7,lift:.7,shade:[3.2,.34]})]
  // the place of the one who waits
  L.home=[mk(3.43,0,{h:1.1,r:1.02,tap:.8,lift:1.5,shade:[1.42,.42]})];L.homeDoor=[mk(3.43-.117,.042,{h:.4,yaw:-1.0,sink:-.09})]
  L.edge=[[5.22,-.135],[5.22,.135]].map(([t,s])=>mk(t,s,{h:.4,r:.08,yaw:s>0?.3:-.3}))
  L.bowl=[mk(3.17,.29,{h:.1,r:.18,yaw:.2,auto:.6})]
  // round the back
  L.bench=[[.80,-.52,-1.1],[4.30,-.29,-HALF],[5.62,-.31,-HALF],[2.10,-.74,-1.9]].map(([t,s,yaw])=>mk(t,s,{h:.4,r:.5,yaw,shade:[1.3,.34]}))
  L.lamp=[[4.05,-.25],[5.10,.17],[5.62,-.55]].map(([t,s])=>mk(t,s,{h:1.2,r:.14,lift:.7}))
  // toys lie loose: a dog runs into them and they go
  L.toyA=[[.72,-.05],[1.76,.06],[4.20,.05],[5.40,-.06]].map(([t,s])=>mk(t,s,{h:.14,auto:.42,ball0:.14}));L.toyA.push(mk(3.0,.2,{h:.14,ball0:.14,game:1,shrink:.001}));L.toyB=(this.soft?[]:[[1.28,.10],[3.18,-.30],[4.98,-.05]]).map(([t,s])=>mk(t,s,{h:.1,yaw:.6,auto:.45}));L.toyC=[[2.33,.05],[5.10,.05]].map(([t,s])=>mk(t,s,{h:.1,auto:.45}))
  L.flowers=(this.soft?BEDS.map(([t,s])=>t===2.72||t===2.86||t===2.88?[t===2.72?2.60:3.10,s<0?s-.12:.34]:[t,s]):BEDS).map(([t,s],i)=>mk(t,s,{h:.2,scale:.86,yaw:i*1.3,auto:.80}))
  // the end: poles come up out of the grass, the strings open between them
  L.buntPole=STRINGS.flatMap(([t,s,y=HALF,k=1])=>[-.119*k,.119*k].map(d=>mk(y?t+d:t,y?s:s+d,{h:1,scale:k,shrink:.001})));L.bunting=STRINGS.map(([t,s,y=HALF,k=1])=>mk(t,s,{h:1.2*k,yaw:y,scale:k,sink:-1.27*k,shrink:.001}))
  // trees and low green: a few stand where they must, the rest fall in by rule and keep clear of path, things and the dogs' places
  const all=Object.values(L).flat(),clear=[[3.12,0,.31],[0,0,.19],[.05,.15,.12],[3.30,-.31,.12],[1.22,.20,.10]].map(([t,s,w])=>[at(t,s),w*R])
  const free=(n,r,room)=>all.every(p=>gap(p.n,n)>(p.r||.15)+r+room)&&clear.every(([m,w])=>gap(m,n)>w+r)
  const tree=(t,s,k,b)=>{const r=(b?.20:.30)*k;return mk(t,s,{h:(b?.6:.95)*k,scale:k,r,yaw:rnd()*6,tap:.5,shade:[b?1.9:2.0,.34],auto:r+.40,lift:.7})}
  const bush=(t,s,k)=>mk(t,s,{h:.25,scale:k,r:.30*k,yaw:rnd()*6,auto:.75,shade:[1.3,.3]})
  L.tree=[];L.treeB=[];L.heap=[]
  const add=(l,p)=>{l.push(p);all.push(p)}
  for(const[t,s,k]of[[.55,.55,1.25],[1.10,-.62,1.2],[2.86,-.56,1.25],[3.12,.66,1.2],[3.80,.62,1.3],[3.78,-.64,1.2]])add(L.tree,tree(t,s,k));for(const[t,s,k]of[[.42,-.66,1],[1.06,.46,1],[1.72,.21,.9],[3.72,.38,1],[3.72,-.42,1]])if(free(at(t,s),.2,.1))add(L.treeB,tree(t,s,k,1))
  for(const[t,s]of[[GATE+.07,.36],[GATE+.07,-.36],[1.62,-.58],[3.30,.42],[3.24,-.46]])if(free(at(t,s),.28,-.15))add(L.heap,bush(t,s,1))
  const fill=(l,n,k0,k1,off,r,room,f)=>{for(let i=0;i<4000&&l.length<n;i++){const s=Math.asin(rnd()*2-1),t=rnd()*6.283,k=k0+rnd()*(k1-k0);if(Math.abs(s)<off||!free(at(t,s),r*k,room))continue;add(l,f(t,s,k))}}
  fill(L.tree,14,.95,1.35,.26,.30,.55,(t,s,k)=>tree(t,s,k));fill(L.treeB,13,.9,1.25,.24,.20,.42,(t,s,k)=>tree(t,s,k,1));fill(L.heap,14,.8,1.15,.22,.30,.30,bush)
  L.stone=[];fill(L.stone,13,.7,1.2,.13,.2,.18,(t,s,k)=>mk(t,s,{h:.1,scale:k,yaw:rnd()*6}));L.grass=[];fill(L.grass,56,.8,1.4,.10,.1,.10,(t,s,k)=>mk(t,s,{h:.1,scale:k,yaw:rnd()*6}))
  // nothing small lies in the water; flat stones to step on, at the edge of the way through the ford
  const dry=l=>l.map(p=>{if(wet(p.n)<-.16)return p;const n=bank(p.n,0,.05),q=mk(Math.atan2(n.dot(E2),n.dot(E1)),Math.asin(n.dot(AX)),{h:p.h,scale:p.scale});q.f=flat(p.f.clone(),q.n);return wet(q.n)<-.1?q:p});L.stone=dry(L.stone);L.grass=dry(L.grass)
  for(const[t,s,k]of[[1.462,.066,.62],[1.507,.058,.70],[1.552,.070,.60],[1.425,-.070,.58],[1.476,-.078,.66]])L.stone.push(mk(t,s,{h:.05,scale:k,tall:.42,yaw:t*40}))
  // air: they carry their own places, see life
  L.cloud=Array.from({length:7},(_,i)=>mk(i*.92+.4,(i%2?-1:1)*(.55+.14*(i%3)),{h:-99,scale:.95+.28*(i%3),high0:4.0+.45*(i%3)}));L.wing=Array.from({length:12},(_,i)=>mk(BEDS[(i>>1)*2+1][0],BEDS[(i>>1)*2+1][1],{h:-99,scale:1.15}))
  return{L,things:Object.values(L).flat()}},
 // ---------------------------------------------------------------- what is needed once: which parts are shut, pools of colour, who can fly
 setup(A){const{K,dec,cam}=A;A.theme=this;const shut=(k,on)=>{for(const p of K[k].list){p.cap.lit=1;p.cap.shrink=on(p)?1:.001;K[k+'On'].place(p.cap)}}
  shut('light',p=>p.lit);shut('flowers',()=>false)
  for(const p of K.seesaw.list){p.cap.tip=p.cap.to=.17}
  this.rolls=[...K.toyA.list.filter(p=>!p.game),...K.toyC.list,...K.toyB.list];for(const p of this.rolls){p.sh=dec.slot();p.go=0;p.dir=V()}
  // clouds and butterflies move by their own rule and are never see-through
  for(const k of['cloud','wing'])K[k].tall=.1;for(const p of K.cloud.list){p.past=9;p.a0=p.t}
  for(const[i,p]of K.wing.list.entries()){p.past=.4;p.home=p.n.clone();p.side=i%2;p.up=0;p.ph=(i>>1)*1.9}
  this.party=0;this.eye=cam;this.leaf=2},
 life(A){const{K,S,T,dt,dec,bits,over,seen,calm,snd,things}=A
  for(const p of K.treeBTop.list)if(p.wait&&T>p.wait){p.wait=0;p.grow=.5;p.live=true}
  // the fountain breathes, the flag on the roof and the strings wave, the duck drifts
  for(const p of K.fountainTop.list){p.x=.05*Math.sin(T*5.1)+.03*Math.sin(T*8.7)+(p.big>T?.35*Math.sin((p.big-T)/1.6*Math.PI):0);p.kind.place(p);p.x=0}
  for(const p of K.duck.list){const a=T*.16,c=p.c||=p.n.clone(),b=flat(V(0,0,1).addScaledVector(c,-c.z),c),x=V().crossVectors(c,b);p.n.copy(c).addScaledVector(b,.075*Math.cos(a)).addScaledVector(x,.075*Math.sin(a)).normalize();p.f.copy(b).multiplyScalar(-Math.sin(a)).addScaledVector(x,Math.cos(a));flat(p.f,p.n);p.top.copy(p.n).multiplyScalar(R+.2);p.mid.copy(p.n).multiplyScalar(R+.15);p.sink=.03+.012*Math.sin(T*1.8);if(!p.live){p.w=.05*Math.sin(T*1.3);p.kind.place(p);p.w=0}}
  // seesaw: tips over to the other side
  for(const p of K.seesawTop.list){p.tv=(p.tv||0)+((p.to-p.tip)*60-5*(p.tv||0))*dt;p.tip+=p.tv*dt;if(Math.abs(p.tip)>.19){p.tip=Math.sign(p.tip)*.19;p.tv*=-.35}p.w=p.tip;p.kind.place(p);p.w=0;p.live=false}
  // gate leaves and the club house door swing on their hinge
  for(const p of[...K.gateLeaf.list,...K.homeDoor.list]){if(!p.f0){p.f0=p.f.clone();p.sw=p.sv=0}if(p.sw||p.sv){p.sv+=(-26*p.sw-2.4*p.sv)*dt;p.sw+=p.sv*dt;if(Math.abs(p.sw)+Math.abs(p.sv)<.004)p.sw=p.sv=0;p.f.copy(turn(p.f0,p.n,p.sw));p.kind.place(p)}}
  // toys: roll or glide, turn back at anything solid, and carry their own shadow
  for(const p of this.rolls){if(p.go>.02){const ds=p.go*dt,o=p.n.clone();p.n.addScaledVector(p.dir,ds/R).normalize();flat(p.dir,p.n);for(const q of things)if(q.r&&q!==p&&gap(q.n,p.n)<q.r+.14&&gap(q.n,o)>=gap(q.n,p.n)){const to=flat(q.n.clone().sub(p.n),p.n);p.dir.addScaledVector(to,-2*p.dir.dot(to)).normalize();p.n.copy(o);p.go*=.6;break}
    p.go*=Math.exp(-(p.type==='toyC'?.8:1.1)*dt);if(p.type==='toyA'){p.f.copy(p.dir);p.roll=(p.roll||0)+ds/.14}else p.f.copy(flat(turn(p.f,p.n,(p.type==='toyC'?9:3)*p.go*dt),p.n));p.mid.copy(p.n).multiplyScalar(R+.14);p.top.copy(p.n).multiplyScalar(R+.14);p.live=true}
   dec.set(p.sh,p.n,p.f,.20,.20,'#2F6B4F',.34*Math.max(.2,1-p.hop*1.5),0)}
  // clouds drift round the planet, butterflies wander over their flower bed and rise when it is touched
  for(const p of K.cloud.list){const a=p.a0+T*(calm?.004:.012);p.n.copy(at(a,p.s));p.f.copy(flat(along(a),p.n));p.live=false;p.f.copy(turn(p.f,p.n,.5*Math.sin(p.i)));basis(p.n,p.f,p.high0+.08*Math.sin(T*.5+p.i),p.m).scale(N.setScalar(p.scale));p.mid.copy(p.n).multiplyScalar(R+p.high0);p.ball=2}
  for(const p of K.wing.list){p.up=Math.max(0,p.up-dt*.35);const a=p.ph+T*(calm?.25:.55),n=p.n.copy(p.home),x=flat(V(.3,1,.2),p.home),z=V().crossVectors(p.home,x),q=.055+.05*p.up;n.addScaledVector(x,q*Math.sin(a)).addScaledVector(z,q*Math.sin(a*1.7+1)).normalize()
   p.f.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(z,1.7*Math.cos(a*1.7+1));flat(p.f,n);const h=.50+.10*Math.sin(a*2.3)+.55*Math.sin(Math.min(1,p.up)*HALF),flap=.35+.75*Math.abs(Math.sin(T*(calm?4:9)+p.ph))
   basis(n,p.f,h,p.m).multiply(M4.makeRotationZ(p.side?Math.PI-flap:flap)).scale(N.setScalar(p.scale));p.mid.copy(n).multiplyScalar(R+h);p.live=false}
  // the last beats: all beds open, poles come up, strings open, one after the other away from the club house
  if(S.beat==='lights'||S.beat==='open'||S.beat==='free'){this.party+=dt;for(const p of K.flowers.list)if(p.cap.shrink<.01&&this.party>.3+gap(p.n,at(3.05))*.17)this.bloom(p,A,1)
   if(!this.soft)K.bunting.list.forEach((p,i)=>{const w=.5+gap(p.n,at(3.05))*.15,u=this.party-w;for(const q of[K.buntPole.list[2*i],K.buntPole.list[2*i+1]])if(u>0&&q.shrink<.01){q.shrink=.02;q.grow=2.6;q.live=true}if(u>.42&&p.shrink<.01){p.shrink=.02;p.grow=2.2;p.live=true;if(seen(p.n)){play(snd,'flags');bits.burst(over(p.n,1.2),calm?3:9,{size:.10,color:CONF[i%5],speed:1.1,lift:.8,g:1.4,life:1.6})}}})}
  if(!calm)for(const p of K.bunting.list)if(p.shrink>=1&&!p.live){p.w=.035*Math.sin(T*1.7+p.i);p.kind.place(p);p.w=0}
  // now and then the blossom tree lets a few petals go
  if(!calm&&(this.leaf-=dt)<0){this.leaf=.5+rnd()*.6;const p=K.blossom.list[0];if(seen(p.n))this.shed(p,A,2)}},
 // ---------------------------------------------------------------- what each thing does when a finger or a dog touches it
 bloom(p,{bits,over,snd,calm,K},quiet){p.cap.shrink=.2;p.cap.grow=2.4;kick(p.cap,1.6);kick(p,1.6);bits.burst(over(p.n,.3),calm?2:quiet?3:6,{size:.08,color:PETAL,speed:.6,lift:1,g:1.2,life:1.1,floor:1});for(const w of K.wing.list)if(gap(w.home,p.n)<.4)w.up=1.4;if(!quiet)play(snd,'bloom')},
 shed(p,{bits,over},n){for(let i=0;i<n;i++){const s=flat(V(rnd()-.5,rnd()-.5,rnd()-.5),p.n);bits.add(over(p.n,1.0+rnd()*.6).addScaledVector(s,.3+rnd()*.5),{v:s.multiplyScalar(.25),g:.55,drag:.8,life:2.6+rnd(),size:.08+rnd()*.05,floor:1,color:rnd()<.6?PETAL:'#FBC9D8',spin:2,fade:.3})}},
 // straight to the letter: open at once, without a sound
 lit(p){p.cap.shrink=.15;p.cap.grow=3.2;p.cap.live=true},
 light(p,on,{bits,over,calm,snd,S}){kick(p,1.6);if(on){p.cap.shrink=.15;p.cap.grow=3.2;kick(p.cap,1.8,.8);snd.bell(S.lit);bits.burst(over(p.n,1.25),calm?3:7,{kind:2,color:STAR,size:.15,speed:.9,lift:.4,g:.8,life:.9})}else{p.cap.shrink=.001;p.cap.grow=0;p.cap.live=true;snd.pop(.6)}},
 touch:{
  tree(p,tapped,A){const{bits,over,snd,T,calm}=A,w=tapped?1.1:.7;kick(p,2.0,w);if(p.cap){kick(p.cap,2.0,w);if(p.cap.shrink>.95){p.cap.shrink=.001;p.cap.grow=0;p.cap.wait=T+8;for(let i=0;i<(calm?3:7);i++){const s=flat(V(rnd()-.5,rnd()-.5,rnd()-.5),p.n);bits.add(over(p.n,.62*p.scale).addScaledVector(s,.30*p.scale),{v:s.multiplyScalar(.5+rnd()*.4).addScaledVector(p.n,.5),g:4.5,life:1.8,size:.10,floor:1,color:'#C9281F',fade:.25})}}}
   for(let i=0;i<(calm?3:8);i++){const s=flat(V(rnd()-.5,rnd()-.5,rnd()-.5),p.n);bits.add(over(p.n,p.h+.2*rnd()).addScaledVector(s,.40*p.scale),{v:s.multiplyScalar(.4),g:.9,drag:.6,life:1.5+rnd()*.5,size:.07+rnd()*.05,floor:1,color:rnd()<.5?'#55BE68':'#2F9E57',spin:3,fade:.3})}play(snd,'leaves')},
  heap(p,tapped,A){kick(p,2.4,.6);A.bits.burst(A.c,tapped?6:3,{size:.07,color:'#55BE68',speed:.7,lift:.8,g:2,life:.9,floor:1});play(A.snd,'leaves')},
  blossom(p,tapped,A){kick(p,1.5,.4);A.theme.shed(p,A,A.calm?5:18);play(A.snd,'petals')},
  flowers(p,tapped,A){if(p.cap.shrink<.01)A.theme.bloom(p,A);else if(tapped){kick(p.cap,1.8);kick(p,1.8);A.theme.bloom(p,A);p.cap.shrink=1;p.cap.grow=0}},
  toyA(p,tapped,A){const d=A.hero,dir=tapped?flat(p.n.clone().sub(A.cam.position.clone().normalize()),p.n):flat(p.n.clone().sub(d.n),p.n);p.dir.copy(turn(dir,p.n,(rnd()-.5)*.7));p.go=tapped?2.0:1.3+d.v*.7;p.hv=p.type==='toyC'?2.4:p.type==='toyB'?1.9:1.6;if(p.type==='toyB')p.go*=.35;p.live=true;play(A.snd,p.type==='toyC'?'whirl':'bounce')},
  hydrant(p,tapped,A){kick(p,1.6);water(A.over(p.n,.38).addScaledVector(p.f,.25),A,14);play(A.snd,'water')},
  fountain(p,tapped,A){kick(p,.6);for(const q of A.K.fountainTop.list)q.big=A.T+1.6;water(A.over(p.n,1.35),A,16);play(A.snd,'water')},
  pond(p,tapped,A){water(A.over(p.n,.05).addScaledVector(p.f,.2),A,6);kick(A.K.duck.list[0],1.5);play(A.snd,'plop')},
  duck(p,tapped,A){p.hv=1.6;p.live=true;water(A.over(p.n,.05),A,5);play(A.snd,'duck')},bowl(p,tapped,A){kick(p,1.6);water(A.over(p.n,.12),A,5);play(A.snd,'plop')},
  seesaw(p,tapped,A){p.cap.to*=-1;play(A.snd,'tip')},weave(p,tapped,A){p.wv+=tapped?3.2:2.2;p.live=true;play(A.snd,'wood')},
  jump(p,tapped,A){p.cap.hv=2.2;p.cap.live=true;A.bits.burst(A.c,tapped?5:3,{kind:2,color:STAR,size:.13,speed:.8,lift:.8,g:1.4,life:.9});play(A.snd,'wood')},
  tunnel(p,tapped,A){kick(p,1.8);play(A.snd,'cloth')},gateLeaf(p,tapped,A){for(const q of A.K.gateLeaf.list){q.last=A.T;q.sv+=q.open*(tapped?2.6:1.7)}play(A.snd,'creak')},
  home(p,tapped,A){const h=A.K.home.list[0],d=A.K.homeDoor.list[0];kick(h,.8);kick(h.cap,.8,2);d.sv-=2.4;A.bits.burst(A.over(h.n,2.2),4,{kind:1,color:HEART,size:.20,speed:.4,lift:.8,life:1.5,g:-.1});A.snd.knock()},
  bench(p,tapped,A){kick(p,1.8);play(A.snd,'wood')},cloud(){},wing(){},buntPole(){},bunting(){},
  other(p,tapped,{bits,c,snd}){kick(p,1.8,1.5);bits.burst(c,3,{size:.08,color:'#7CC25F',speed:.5,lift:.6,g:3,life:.6,floor:1});snd.pop(1.1)}},
 same:{treeB:'tree',toyB:'toyA',toyC:'toyA',homeDoor:'home',fence:'bench'},
 // what a friend on the way likes to do here: a bar to jump, a pool to dive into, something to run after
 fun:{jump:K=>K.jump.list[0],pool:()=>at(2.17,.178),chase:(K,n)=>[...K.wing.list,...K.toyA.list.filter(p=>!p.game)].map(p=>[gap(p.n,n),p]).filter(q=>q[0]<2.4&&q[0]>.5).sort((a,b)=>a[0]-b[0])[0]?.[1]},
 poke(p,{bits,snd}){if(wet(p.clone().normalize())>0){water(p,{bits,over:0,calm:false},5);play(snd,'plop');return}
  bits.burst(p,5,{color:'#8FD468',size:.07,speed:.6,lift:1.1,g:4,life:.6,floor:1});play(snd,'leaves')},
}

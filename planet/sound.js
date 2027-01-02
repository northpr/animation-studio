// small made-up sounds, nothing recorded and nothing that resembles a bark. They start with the first touch.
// Everything goes through a soft low-pass near 2 kHz and a limiter, so nothing is shrill or sudden. ctx: tests hand in an offline one.
export function sound(ctx){let c=null,out,quiet=false,nz
  const build=k=>{c=k;out=c.createGain();out.gain.value=quiet?0:.55;const f=c.createBiquadFilter(),l=c.createDynamicsCompressor();f.type='lowpass';f.frequency.value=1900;f.Q.value=.4;l.threshold.value=-20;l.ratio.value=8;out.connect(f);f.connect(l);l.connect(c.destination);nz=c.createBuffer(1,c.sampleRate*.4,c.sampleRate);const d=nz.getChannelData(0);let y=0;for(let i=0;i<d.length;i++){y+=.35*(Math.random()*2-1-y);d[i]=y*1.6}}
  if(ctx)build(ctx)
  const wake=()=>{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{build(new A())}catch(_){c=null}}if(c&&c.state!=='running'&&c.resume)c.resume().catch(()=>{})}
  const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  const tone=(f,o={})=>{if(!c||quiet)return;const t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.d||.3)*.8);env(g,t,o.a||.010,o.v||.2,o.d||.3);s.connect(g);g.connect(out);s.start(t);s.stop(t+(o.a||.010)+(o.d||.3)+.05)}
  // one syllable of a made-up voice (pets.js: syl): a bright tone through one or two resonances, like a mouth, with a bend and a wobble.
  // Short, stepped and nasal or round: it never holds the thin gliding tone of a real whine. bend and mouth: factors at the start, in the middle, at the end
  const syl=(v,k,end,at=0)=>{if(!c||quiet)return;const y=v.syl,e=end?{...y,...y.tail}:y,t=c.currentTime+at,d=e.long,f=v.f*2**((y.steps||step)[k%(y.steps||step).length]/12)*(1+.03*(Math.random()-.5)),s=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain(),m=e.mid||.45
    s.type=y.wave;s.frequency.setValueAtTime(f*e.bend[0],t);s.frequency.exponentialRampToValueAtTime(f*e.bend[1],t+d*m);s.frequency.exponentialRampToValueAtTime(f*e.bend[2],t+d);l.frequency.value=e.wob[0];lg.gain.value=f*e.wob[1];l.connect(lg);lg.connect(s.frequency)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.30*(v.loud||1),t+Math.min(.022,d*.2));g.gain.setTargetAtTime(.0001,t+d*.62,d*.16)
    for(const[hz,q,a]of y.form){const b=c.createBiquadFilter(),h=c.createGain();b.type='bandpass';b.Q.value=q;h.gain.value=a;b.frequency.setValueAtTime(hz*y.mouth[0],t);b.frequency.exponentialRampToValueAtTime(hz*y.mouth[1],t+d*m);b.frequency.exponentialRampToValueAtTime(hz*y.mouth[2],t+d);s.connect(b);b.connect(h);h.connect(g)}
    g.connect(out);s.start(t);l.start(t);s.stop(t+d*1.35);l.stop(t+d*1.35)}
  const noise=(f,v,d,o={})=>{if(!c||quiet)return;const t=c.currentTime+(o.at||0),s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=nz;b.type=o.type||'lowpass';b.frequency.value=f;env(g,t,.018,v,d);s.connect(b);b.connect(g);g.connect(out);s.start(t);s.stop(t+d+.07)}
  // water near by: a long soft noise that never repeats audibly, far below everything else. Steps in it: a short breath of water and a round drop
  let mur=null,level=0;const murmur=v=>{if(!c||Math.abs(v-level)<.0006&&(v>0||!level))return;level=v;if(!mur){if(!v)return;const n=c.sampleRate*5,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();let y=0,z=0;for(let i=0;i<n;i++){y+=.10*(Math.random()*2-1-y);z=y*(1+.35*Math.sin(i/n*6.2832*9)+.25*Math.sin(i/n*6.2832*23+1));const e=Math.min(1,i/9000,(n-i)/9000);d[i]=z*4*(.35+.65*e)}s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.5;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start();mur=g.gain}mur.setTargetAtTime(v,c.currentTime,.5)}
  document.addEventListener?.('visibilitychange',()=>{if(c&&c.suspend){if(document.hidden)c.suspend().catch(()=>{});else c.resume().catch(()=>{})}})
  const SC=[392,440,523.3,587.3,659.3,784,880,1046.5],step=[0,2,4,7,4,2],note=(v,k)=>v.f*2**(step[k%6]/12)
  return{wake,murmur,paddle(k,v){const w=[.55,.8,1][k]*v;noise([620,820,980][k],.17*w,[.16,.13,.11][k]);tone(300+90*Math.random(),{to:470+120*Math.random(),v:.075*w,d:[.09,.07,.06][k],at:.02+.02*Math.random()})},splash(v=1){noise(760,.26*v,.42);noise(1200,.10*v,.30,{at:.05,type:'bandpass'});for(let i=0;i<4;i++)tone(330+60*i,{to:520+70*i,v:.05*v,d:.09,at:.08+i*.07})},shake(){for(let i=0;i<5;i++)noise(1000,.10*(1-i*.13),.07,{at:i*.095,type:'bandpass'})},tone,noise,get quiet(){return quiet},mute(){quiet=!quiet;if(out)out.gain.value=quiet?0:.55;return quiet},
   bell(i=0,at=0){const k=i%14,f=SC[k<8?k:14-k];tone(f,{v:.17,d:1.1,at});tone(f*2,{v:.03,d:.5,at})},pop(k=1){tone(290*k,{to:560*k,v:.17,d:.12})},puff(){noise(700,.30,.26)},rustle(){noise(1500,.16,.09,{type:'bandpass'});noise(1200,.13,.08,{type:'bandpass',at:.09})},
   knock(){tone(200,{to:150,v:.24,d:.12});tone(230,{to:170,v:.20,d:.12,at:.14})},
   // one letter of a voice: k picks the step so a sentence sings a little
   // end: the last one of a sentence. Voices without syl are the plain soft notes they always were
   blip(v,k=0,end=false){if(v.syl)syl(v,k,end);else tone(note(v,k)*(1+.02*(Math.random()-.5)),{type:v.wave,to:note(v,k)*(v.glide||1),v:.30*(v.loud||1),d:v.long||.055,a:.010})},
   // hello: two or three soft notes in the dog's voice, always going up
   hello(v){if(v.syl){syl(v,1);syl(v,3,true,v.syl.long*1.15);return}for(let i=0;i<3;i++)tone(note(v,[0,1,3][i]),{type:v.wave,v:.12*(v.loud||1),d:.10,a:.014,at:i*.085})},
   // far away and soft: a round thud with a slow start, no crack and no whistle
   boom(k=1){tone(330*k,{to:190*k,v:.10,d:.34,a:.035});tone(470*k,{to:300*k,v:.05,d:.26,a:.035});noise(560,.08,.42)},
   // somebody wants to tell something
   ping(){tone(523.3,{to:560,v:.15,d:.13});tone(784,{to:830,v:.15,d:.20,at:.12})},
   harp(){[0,2,3,5,6,7].forEach((i,k)=>tone(SC[i],{v:.12,d:.9,a:.014,at:k*.09}))}}}

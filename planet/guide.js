// What helps somebody who never plays games: a tapping hand, an arrow with the face of the one who waits, a line that shows how far it is. The scene decides when.
const $=q=>document.querySelector(q)
export function guide(){const hand=$('#hand'),arrow=$('#arrow'),bar=$('#way'),dog=$('#way .d'),done=$('#way .l b'),on={},sw=(e,k,v)=>{if(on[k]===v)return;on[k]=v;e.classList.toggle('on',v)};const bub=$('#ask');let bpos=null;let isBall=false,wait=null,swiped=false,last=-1,pos=null,cur=null,shown=null;const label=$('#arrow b')
  return{on,
   // the bubble of the one who has something to tell. p: a place on the screen, null hides it; soft: smaller and still. It keeps off the arrow
   ask(p,soft){sw(bub,'on',!!p);if(!p){bpos=null;return}if(on.soft!==!!soft){on.soft=!!soft;bub.classList.toggle('soft',!!soft)}
    if(arrow.classList.contains('on')&&pos&&Math.abs(p[0]-pos[0])<100&&Math.abs(p[1]-pos[1])<96)p[0]=pos[0]+(pos[0]>innerWidth/2?-1:1)*104
    if(!bpos)bpos=[...p];const k=Math.hypot(p[0]-bpos[0],p[1]-bpos[1])>60?.16:.5;bpos[0]+=(p[0]-bpos[0])*k;bpos[1]+=(p[1]-bpos[1])*k;bub.style.transform=`translate(${bpos[0].toFixed(1)}px,${bpos[1].toFixed(1)}px)`},
   faces(hero,host){$('#way .d').getContext('2d').drawImage(hero,0,0,72,72);wait=host;if(!isBall)$('#arrow canvas').getContext('2d').drawImage(host,0,0,96,96)},
   ball(on){if(on===isBall)return;isBall=on;pos=null;shown=null;cur=null;arrow.classList.toggle('ball',on);const c=$('#arrow canvas').getContext('2d');c.clearRect(0,0,96,96);if(on)tennis(c);else if(wait)c.drawImage(wait,0,0,96,96)},
   hand(p,swipe){sw(hand,'hand',!!p);if(p&&!!swipe!==swiped){swiped=!!swipe;hand.classList.toggle('swipe',swiped)}if(p)hand.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`},
   // a: angle on the screen, 0 straight ahead, positive to the right
   // over: a place on the screen to hang above instead, with the point down
   arrow(a,show,over){sw(arrow,'arrow',show);if(!show)return;const w=innerWidth/2-52;let x,y;if(over){x=Math.max(56,Math.min(innerWidth-56,over[0]));y=Math.max(150,over[1]-92);a=Math.PI}else{x=innerWidth/2+Math.max(-w,Math.min(w,Math.sin(a)*w*1.25));y=Math.max(160,innerHeight*.45-Math.cos(a)*innerHeight*(Math.cos(a)<0?.32:.25))}
    const k=pos?.14:1;pos||=[x,y,a];pos[0]+=(x-pos[0])*k;pos[1]+=(y-pos[1])*k;pos[2]+=Math.atan2(Math.sin(a-pos[2]),Math.cos(a-pos[2]))*k;arrow.style.transform=`translate(${pos[0].toFixed(1)}px,${pos[1].toFixed(1)}px)`;arrow.firstElementChild.style.transform=`rotate(${pos[2].toFixed(3)}rad)`;arrow.classList.toggle('down',!!over||Math.cos(pos[2])<-.35)},
   // by fives when far, one by one when near; the number only changes when it is clearly another one, so it does not flicker
   steps(n,dt){if(n<=0){if(shown!==0){shown=0;label.textContent='ถึงแล้ว';arrow.classList.add('here')}return}cur=cur===null?n:cur+(n-cur)*Math.min(1,dt*6);const f=cur>20?5:1,v=Math.max(1,Math.round(cur/f)*f);if(shown===null||shown===0||v!==shown&&Math.abs(cur-shown)>f*.62){shown=v;label.textContent=`อีก ${v} ก้าว`;arrow.classList.remove('here')}},
   way(k,show){sw(bar,'way',show);k=Math.round(k*250)/250;if(k!==last){last=k;const w=bar.clientWidth-54;dog.style.transform=`translateX(${(k*w).toFixed(1)}px)`;done.style.transform=`scaleX(${k})`}}}}
// a tennis ball for the arrow
const tennis=c=>{c.fillStyle='#FBF3E2';c.fillRect(0,0,96,96);c.beginPath();c.arc(48,48,30,0,7);c.fillStyle='#D3E24A';c.fill();c.lineWidth=5;c.strokeStyle='#121212';c.stroke();c.save();c.clip();c.strokeStyle='#FBF3E2';for(const x of[2,94]){c.beginPath();c.arc(x,48,32,0,7);c.stroke()}c.restore()}

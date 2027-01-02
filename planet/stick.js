// The joystick: it appears under the thumb after a small move or a short hold, and is gone on release. The finger decides, the ring only shows it.
const $=q=>document.querySelector(q)
export const REACH=46,SLACK=6
export function stick(calm){const ring=$('#stick'),knob=ring.firstElementChild,ghost=$('#ghost'),X={on:false,x:0,y:0,ghost:false}
  const safe=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab'))||0
  Object.assign(X,{
   show(x,y){if(!X.on){X.on=true;const r=62;// the ring stays on the screen and off the home bar; the finger may be anywhere
     X.x=Math.min(innerWidth-r-8,Math.max(r+8,x));X.y=Math.min(innerHeight-safe()-r-14,Math.max(r+70,y));ring.classList.add('on')}},
   move(dx,dy){const l=Math.hypot(dx,dy),k=l>REACH?REACH/l:1;ring.style.transform=`translate(${X.x}px,${X.y}px)`;knob.style.transform=`translate(${dx*k}px,${dy*k}px)`},
   shift(dx,dy){X.x=Math.min(innerWidth-70,Math.max(70,X.x+dx));X.y=Math.min(innerHeight-safe()-76,Math.max(132,X.y+dy))},
   hide(){if(X.on){X.on=false;ring.classList.remove('on');knob.style.transform=''}},
   tip(on){if(on===X.ghost)return;X.ghost=on;ghost.classList.toggle('on',on)}})
  return X}

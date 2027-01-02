// Plays one built card on a phone-sized Chrome (390x844, touch) from the start to the group picture, and fails on any console error.
// node checks/play.mjs [card.html] [--pick <name>] [--shots <folder>]
//   card.html: a one-file card (default out/sample/planet-park.html); a hosted folder needs a web server, give its address instead
//   --pick: who carries the letter (a name of the cast, default Niji); --shots: where the pictures go (default out/check/)
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';import {browser} from '../open.mjs'
const a=process.argv.slice(2),opt=(k,d)=>{const i=a.indexOf(k);return i<0?d:a.splice(i,2)[1]},here=path.resolve(import.meta.dirname,'..'),from=process.env.INIT_CWD||process.cwd()
const name=opt('--pick','Niji'),shots=path.resolve(from,opt('--shots',path.join(here,'out/check'))),card=a[0]||path.join(here,'out/sample/planet-park.html')
const url=/^(https?|file):/.test(card)?card:pathToFileURL(path.resolve(from,card)).href;fs.mkdirSync(shots,{recursive:true})
const b=await browser(),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await c.newPage(),log=[]
p.on('pageerror',e=>log.push('PAGE '+e.message));p.on('console',m=>m.type()==='error'&&log.push(m.text().slice(0,200)))
const r={},shown=s=>p.locator(s),wait=ms=>p.waitForTimeout(ms)
const tap=async(x,y)=>p.touchscreen.tap(x,y),tapOn=async l=>{await l.waitFor({state:'visible'});await wait(400);const q=await l.boundingBox();await tap(q.x+q.width/2,q.y+q.height/2)}
const beat=()=>p.evaluate(()=>window.planet?.S?.beat).catch(()=>null),snap=n=>p.screenshot({path:path.join(shots,n+'.png')})
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await wait(250)}return false}
const bubble=()=>p.evaluate(()=>{const a=document.querySelector('#ask');return !!a&&!a.hidden&&+getComputedStyle(a).opacity>.8})
const need=async(k,v)=>{r[k]=v;if(!v){await snap('failed');console.log(JSON.stringify(r),JSON.stringify(log));await b.close();console.error('FAIL at '+k);process.exit(1)}}
await p.goto(url);await need('start',await until(async()=>await beat()==='wait',20000));await wait(500)
// who carries the letter
await need('asks',await until(bubble,8000));await snap('1-start');await tapOn(shown('#ask'))
const face=p.locator('#talk button',{hasText:new RegExp('^\\s*'+name,'i')}).first();await need('pick',await face.waitFor({state:'visible',timeout:15000}).then(()=>true,()=>false));await wait(700);await tapOn(face);await wait(700)
await tapOn(p.locator('button',{hasText:'ไปกันเลย'}));await need('picked',await until(async()=>await beat()==='wait',6000));await wait(1500);r.hero=await p.evaluate(()=>planet.hero?.name||'')
const envelope=()=>p.evaluate(()=>{const e=planet.env;return planet.scr(planet.V().setFromMatrixPosition(e.matrixWorld??e.matrix))})
const e=await envelope();await tap(e[0],e[1]);await need('envelope',await until(async()=>await beat()==='go',9000))
// the way: one finger held a little above where it went down
const cd=await c.newCDPSession(p),touch=(type,pt)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pt})
await touch('touchStart',[{x:195,y:640}]);await touch('touchMove',[{x:195,y:588}]);await wait(2200);await snap('2-way')
await need('house',await until(async()=>await beat()!=='go',30000));await touch('touchEnd',[])
const closing=()=>p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('ปิดจดหมาย')),r=b?.getBoundingClientRect();return !!(r?.width&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))})
let i=0;await need('letter',await until(async()=>{if(await closing())return true;if(!['zoom','arrive','give'].includes(await beat())){const h=await envelope().catch(()=>[195,300]);await tap(...(i++%2?[195,740]:[Math.min(380,Math.max(10,h[0])),Math.min(830,Math.max(10,h[1]))]))}await wait(350);return false},40000))
await wait(400);await snap('3-letter');await tapOn(p.locator('button',{hasText:'ปิดจดหมาย'}))
// the friend explains, then fireworks and the day again
await need('friend',await until(bubble,12000));await wait(500);await tapOn(shown('#ask'));await need('guide',await until(async()=>await beat()==='guide',4000))
for(let k=0;k<6;k++){await wait(3800);if(await shown('#askfire').isVisible())break;const n=shown('#asknext');if(await n.isVisible())await tapOn(n);else await tap(195,300)}
await tapOn(shown('#askfire'));await need('fireworks',await until(async()=>await beat()==='fire',5000));await wait(6000);await snap('4-fireworks');await need('day',await until(async()=>await beat()==='free',25000));await wait(1200)
// the five bones: the pet is put on each one
for(let k=0;k<5;k++){await until(()=>p.evaluate(()=>planet.BN.out),4000);await p.evaluate(k=>{planet.hero.n.copy(planet.BONES[k].n)},k);await need('bone'+(k+1),await until(()=>p.evaluate(k=>planet.BN.n>k,k),6000));await wait(500)}
await wait(2500);await snap('5-hats')
// the group picture
await tapOn(shown('#pose'));const pose=p.locator('#poses button').nth(1);r.poses=await pose.waitFor({state:'visible',timeout:8000}).then(()=>true,()=>false);if(r.poses){await wait(500);await tapOn(pose)}
await need('picture',await until(()=>p.evaluate(()=>{const s=document.querySelector('#shot');return s.naturalWidth>1000&&!document.querySelector('#album').inert}),14000));await wait(700);await snap('6-picture')
console.log(JSON.stringify(r));console.log(log.length?'FAIL, console errors: '+JSON.stringify([...new Set(log)]):'OK, no console errors. Pictures in '+shots);await b.close();process.exit(log.length?1:0)

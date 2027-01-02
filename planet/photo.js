// The picture of everybody: laid out like a card, then saved. It is made on the phone and goes nowhere else.
import {words as cut} from './text.js'
const $=q=>document.querySelector(q),W=1080,H=1920,INK='#121212',PAPER='#FBF3E2'
export const TITLE='Happy New Year 2027'
const paw=(c,x,y,k,a,col)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.fillStyle=col;for(const[u,v,p,q]of[[0,4,7,6],[-9,-2,3,4],[9,-2,3,4],[-4,-8,3,4],[4,-8,3,4]]){c.beginPath();c.ellipse(u,v,p,q,0,0,7);c.fill()}c.restore()}
const box=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
// words of its own (a quiet card): on one line when it stays large, else on two, broken at a space if there is one
export function twoLines(t,keep,wide){if(wide(t)<=1.18)return[t];const w=cut(t,keep);let best=[t],b=1e9;for(let i=1;i<w.length;i++){const l=[w.slice(0,i).join('').trimEnd(),w.slice(i).join('')],c=Math.max(...l.map(wide))*(/ $/.test(w[i-1])?.75:1);if(c<b){b=c;best=l}}return best}
export async function card(pic,names,own){const fam='PlanetSansThai, "IBM Plex Sans Thai", "Noto Sans Thai", Thonburi, sans-serif';try{await document.fonts.load('700 90px PlanetSansThai','Happy กขค')}catch(_){}
  const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');c.fillStyle=own?'#EBC48E':'#E4632B';c.fillRect(0,0,W,H);for(let i=0;i<60;i++)paw(c,(i*197)%W+20,Math.floor(i/6)*200+((i%2)*90)+40,2.1,(i%5-2)*.35,own?'#E3B87D':'#D2551F')
  // the print: cream, dark line, hard shadow
  box(c,40,64,1000,1800,44);c.fillStyle=INK;c.fill();box(c,40,50,1000,1800,44);c.fillStyle=PAPER;c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke()
  c.save();box(c,76,86,928,1130,28);c.clip();const k=Math.max(928/pic.width,1130/pic.height);c.imageSmoothingQuality='high';c.drawImage(pic,540-pic.width*k/2,651-pic.height*k/2,pic.width*k,pic.height*k);c.restore();box(c,76,86,928,1130,28);c.lineWidth=8;c.stroke()
  const fit=(t,y,size,col,line)=>{c.font=`700 ${size}px ${fam}`;const w=c.measureText(t).width;if(w>880)c.font=`700 ${Math.floor(size*880/w)}px ${fam}`;c.fillStyle=col;c.textAlign='center';c.textBaseline='alphabetic';if(line){c.lineWidth=18;c.lineJoin='round';c.strokeStyle=INK;c.strokeText(t,540,y)}c.fillText(t,540,y)}
  if(own){c.font=`700 118px ${fam}`;const l=twoLines(own.words,own.keep,s=>c.measureText(s).width/880),z=Math.min(138,...l.map(s=>Math.floor(118*880/c.measureText(s).width)));l.forEach((s,i)=>fit(s,l.length>1?1390+i*172:1480,z,INK))}else{fit('Happy New Year',1386,124,INK);fit('2027',1572,196,'#F9B429',1)}fit(names.join('  ·  '),1712,64,'#E4632B');for(let i=0;i<5;i++)paw(c,430+i*55,1786+(i%2?6:-4),1.35,.5,'#F9B429');return o}
// How this browser can save. A page cannot write into the phone's photos by itself; two ways lead there: the phone's own sheet (share) and a finger held on the picture (always possible).
// 'share': the sheet is the button. 'hold': no button. 'file': a download, never on an iPhone or iPad, where it would land in Files. both: an app's own browser that can also share
const UA=()=>navigator.userAgent,ios=(ua=UA())=>/iP(hone|ad|od)/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,inApp=(ua=UA())=>/\bLine\/|FBAN|FBAV|FB_IAB|Messenger|Instagram|; wv\)/i.test(ua)||/iP(hone|ad|od)/.test(ua)&&!/Safari\//.test(ua)
export function way(file){let s=false;try{s=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]}))}catch(_){}
  if(inApp())return s?'both':'hold';if(s&&(ios()||matchMedia('(pointer:coarse)').matches))return'share';return ios()?'hold':'file'}
const HOLD='กดค้างที่รูป แล้วเลือกบันทึก'
// A thank you back: the picture and a few words in the phone's sheet, the person picks who gets it. Without that sheet LINE's own share page opens with the words alone (developers.line.biz, LINE URL scheme), or they are copied.
// Neither the card's address nor a name is in the words, and nobody is told where the tap came from (noreferrer)
const CHEER='ขอบคุณสำหรับการ์ดนะ น่ารักมากเลย! 💛 สวัสดีปีใหม่ 2027'
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){}const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.className='away';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}
export function photo({again,done,snd,reply,quiet,words,keep}){const THANKS=quiet?'ขอบคุณสำหรับการ์ดนะ 🤍':CHEER;const el=$('#album'),img=$('#shot'),say=$('#holdit'),tip=$('#sheettip'),save=$('#save'),X={open:false};let file=null,url='',data='',busy=false
  const hold=()=>{say.textContent=HOLD;say.classList.add('first');save.hidden=tip.hidden=true}
  const shut=()=>{if(!X.open)return;X.open=false;el.classList.remove('on');el.setAttribute('inert','');document.activeElement?.blur()}
  Object.assign(X,{hold,
   // everything is ready before the button shows: the tap itself only opens the sheet, so that it still counts as a tap. The picture is a data: address, which every phone browser lets one keep
   async show(pic,names){const c=await card(pic,names,quiet?{words,keep}:null);data=c.toDataURL('image/jpeg',.9);const s=atob(data.slice(data.indexOf(',')+1)),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);file=new File([b],quiet?'our-picture.jpg':'happy-new-year-2027.jpg',{type:'image/jpeg'})
    img.src=data;img.alt=(quiet?words:TITLE)+': '+names.join(', ');X.open=true;X.file=file;const w=X.way=way(file);save.hidden=w==='hold';save.classList.toggle('plain',w==='both');tip.hidden=true;say.classList.toggle('first',w==='hold'||w==='both');say.textContent=w==='hold'||w==='both'?HOLD:'หรือ'+HOLD;el.removeAttribute('inert');el.classList.add('on');snd.harp()},
   // the page never learns what was done in the sheet, so it says nothing about it afterwards
   save(){snd.pop(1.1);if(X.way==='share'||X.way==='both'){if(busy)return;busy=true;tip.hidden=!ios();   /* comes with the same tap, at the top, where the phone's sheet leaves the screen free */
     return navigator.share({files:[file]}).catch(e=>{if(!e||e.name!=='AbortError')hold()}).finally(()=>{busy=false;tip.hidden=true})}
    if(X.way==='hold'){hold();return}if(!url||X.saved!==file){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);X.saved=file}const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();say.textContent='รูปอยู่ในโฟลเดอร์ดาวน์โหลดครับ';say.classList.add('first')},close(){shut();done()}})
  const back=$('#thanks');if(reply){back.hidden=false;back.lastElementChild.textContent='ส่งให้ '+reply}
  const tell=t=>{say.textContent=t;say.classList.add('first')}
  X.thank=async()=>{snd.pop(1.1);let s=false;try{s=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[file],text:THANKS}))}catch(_){}
   if(s){if(busy)return;busy=true;try{await navigator.share({files:[file],text:THANKS});return}catch(e){if(e&&e.name==='AbortError')return}finally{busy=false}}
   const phone=ios()||/Android/.test(UA()),done=copy(THANKS);if(phone&&!s){const a=document.createElement('a');a.href='https://line.me/R/share?text='+encodeURIComponent(THANKS);a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';document.body.append(a);a.click();a.remove()}
   tell((await done?'คัดลอกข้อความไว้ให้แล้ว ':'')+'แนบรูปที่เซฟไว้ได้เลย')}
  back.onclick=X.thank;save.onclick=X.save;$('#shotagain').onclick=()=>{snd.pop();shut();again()};$('#shotclose').onclick=X.close;addEventListener('keydown',e=>{if(e.key==='Escape'&&X.open)X.close()});return X}

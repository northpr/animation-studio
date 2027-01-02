// Thai text without broken words: whole letters, whole words, lines that this page breaks by itself, so every phone breaks them alike.
const MARK='\\u0E31\\u0E33-\\u0E3A\\u0E47-\\u0E4E\\u0300-\\u036F\\u200D\\uFE0F\\u{1F3FB}-\\u{1F3FF}'
const WHOLE=['แข็งแรง','ความสุข','ปีใหม่','นะครับ','นะคะ','ขอให้','มากๆ','ทุกอย่าง','ทุกคน','ทุกวัน','ทุกปี','เดินเล่น','วิ่งเล่น','รับลม','วันนี้','วันไหน','ปีนี้','ปีหน้า','ปีที่แล้ว','นอนหลับ','ตลอดไป','ด้วยกัน','ด้วยนะ','กันนะ','แล้วก็','เรื่องดีๆ','เพื่อนๆ']   // the same list as the 2D cards; a letter adds its own in "keep"
const seg=(t,g)=>{try{if(!window.plainText&&Intl.Segmenter)return[...new Intl.Segmenter('th',{granularity:g}).segment(t)].map(s=>s.segment)}catch(_){}return null}
// a Thai letter keeps its vowels and tone marks, an emoji its parts
export const letters=t=>seg(t,'grapheme')||t.match(new RegExp(`\\p{RI}\\p{RI}|[\\s\\S](?:[${MARK}]|(?<=\\u200D)[\\s\\S])*`,'gu'))||[]
// between two spaces a short piece stays whole: it is often a name that no dictionary knows
const short=t=>t.split(/(?<= )/).flatMap(c=>{const l=letters(c.trimEnd()).length;return l<=9?[c]:seg(c,'word')||[c]})
export const words=(t,keep=[])=>{t=t.replace(/(\d) (?=[\u0E01-\u0E4E])/g,'$1\u00A0').replace(/ (?=\p{Extended_Pictographic})/gu,'\u00A0')
  const k=[...keep,...WHOLE].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),out=[]
  t.split(new RegExp(`(${k.join('|')})`)).forEach((part,i)=>{if(!part)return;for(const w of i%2?[part]:short(part)){// signs, the repeat mark, a hard space and an emoji stay with the word before
     const p=out[out.length-1];if(p&&!/ $/.test(p)&&(/^[ๆฯ.,!?…)"'”’:;\u00A0]/.test(w)||/^\p{Extended_Pictographic}/u.test(w)||/\u00A0$/.test(p)||/^\s$/.test(w)||/[("“‘]$/.test(p)))out[out.length-1]=p+w;else out.push(w)}});return out}
// text -> lines that fit width; measure(string) gives pixels
// a line does not end with a small word that belongs to the next one
const LEAN=/^(ถ้า|และ|หรือ|แต่|แล้วก็|แล้ว|ก็|ที่|ซึ่ง|ให้|จะ|ไม่|มี|ใน|ของ|กับ|จาก|ถึง|เป็น|ความ|การ|ทุก|เพื่อ|โดย|อยู่|ผม|เรา|คุณ|ออก|กิน|and|or|the|a|to|of) ?$/
// all breaks of a paragraph are chosen together, so that its lines fill evenly; the last line may be short but not a lonely word
export function lines(t,width,measure,keep,raw){const W=[];for(let w of words(t,keep)){while(measure(w.trimEnd())>width){let a='';for(const l of letters(w)){if(a&&measure(a+l)>width)break;a+=l}W.push(a);w=w.slice(a.length)}if(w)W.push(w)}
  const n=W.length,best=Array(n+1).fill(1e9),from=Array(n+1).fill(0);best[0]=0
  for(let a=0;a<n;a++){if(best[a]>=1e9)continue;let s='';for(let b=a;b<n;b++){s+=W[b];const m=measure(s.trimEnd());if(m>width&&b>a)break;const gap=1-m/width,last=b===n-1,c=best[a]+.02+(last?(a&&m<width*.22?.12:0):gap*gap*(gap>.3?2:1)+(LEAN.test(W[b])?.07:0)-(/ $/.test(W[b])?.012:0));if(c<best[b+1]){best[b+1]=c;from[b+1]=a}}}
  const out=[];for(let b=n;b>0;b=from[b])out.unshift(W.slice(from[b],b).join(''));return raw?out:out.map(s=>s.trimEnd())}
// pages of at most max lines: a paragraph starts on a new line; a page ends with a paragraph or at a space where it can, and never leaves one short line alone
export function pages(paras,width,measure,keep,max=4){const out=[];let cur=[];const put=()=>{if(cur.length)out.push(cur);cur=[]}
  for(const p of paras){let rest=p,l=lines(rest,width,measure,keep);if(cur.length&&cur.length+l.length>max&&!(l.length>max&&max-cur.length>=3))put()
    while(cur.length+l.length>max){const full=rest.replace(/\s/g,' '),head=l.slice(0,max-cur.length);let n=0;for(const s of head){n+=s.length;while(full[n]===' ')n++}
      const room=l.length===max+1?n*.8:n;let cut=full.lastIndexOf(' ',room-1)+1;if(cut<n*.5)cut=n;cur.push(...lines(rest.slice(0,cut).trimEnd(),width,measure,keep));put();rest=rest.slice(cut);l=lines(rest,width,measure,keep)}
    cur.push(...l.map((s,i)=>i===l.length-1?s+'\u2029':s))}put();return out}

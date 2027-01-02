// Gets the packed models: text blocks in the page (one file) or files beside it (hosted). A small script at the top of the page
// (build.mjs, BOOT) has counted them as they came in; here the unpacking is added. 60 % is arriving, 40 % is getting ready.
const t0=window.t0||0,B=window.boot;let steps=0,parts=1
const show=()=>B.show(.60+.40*Math.min(1,steps/parts))
const open=b=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
async function one(a){if(a.id){const e=document.getElementById(a.id),s=e.textContent;e.remove();return open(new Blob([Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0))]))}
  return open(await(B.files[a.url]||fetch(a.url).then(r=>{if(!r.ok)throw Error(a.url+' '+r.status);return r.blob()})))}
export async function load(list){parts=list.length+1;const l=list.map(one);l.forEach(p=>p.catch(()=>{}));return l}
export const step=()=>{steps++;show()}
// shown at least .8 s so it never flashes, then it melts into the planet
let done;export const melt=()=>done||=new Promise(f=>{setTimeout(()=>{const e=document.querySelector('#load');if(!e)return f();document.body.classList.add('melt');setTimeout(()=>e.remove(),900);setTimeout(f,120)},Math.max(0,800-(performance.now()-t0)))})

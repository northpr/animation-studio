// The rules of the build, each with a case that would break it. node checks/rules.mjs (needs git, Google Chrome and ImageMagick; about a minute)
// Everything made up here goes into a temporary folder.
import fs from 'fs';import os from 'os';import path from 'path';import zlib from 'zlib';import {spawn,execFileSync,spawnSync} from 'child_process';import {open} from '../open.mjs'
const here=path.resolve(import.meta.dirname,'..'),T=fs.mkdtempSync(path.join(os.tmpdir(),'planet-rules-'));let bad=0,n=0
const ok=(what,v,more='')=>{n++;if(!v){bad++;console.log('FAIL',what,more)}else console.log('ok  ',what)}
const put=(f,o)=>{const p=path.join(T,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof o==='string'?o:JSON.stringify(o));return p}
const run=(args,env={})=>new Promise(done=>{const p=spawn(process.execPath,args,{cwd:here,env:{...process.env,INIT_CWD:here,NOSTILL:'1',PLANET_PRIVATE:path.join(T,'none'),...env}});let out='',err='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);p.on('close',status=>done({status,out,err}))})
let k=0;const build=async(card,env)=>{const out=path.join(T,'b'+k++),r=await run(['build.mjs','--card',put(`c${k}.json`,card),'--out',out],env);const dist=path.join(out,'dist-park'),files=fs.existsSync(dist)?fs.readdirSync(dist):[];return{...r,out,dist,files,pets:files.filter(f=>/\.bin$/.test(f)&&!/-world-/.test(f)).sort(),page:path.join(out,'planet-park.html')}}
const card=(o={})=>({letter:['A made up letter.'],...o}),sample=(o={})=>card({sample:true,...o}),voice={f:400,wave:'triangle',speed:22,every:2,long:.07,glide:1.1,loud:1}

// ---- the font: no reserved name in what names it, the copyright kept, the licence inside
function names(file){const b=fs.readFileSync(file),count=b.readUInt16BE(12),packed=b.readUInt32BE(20);let i=48;const num=()=>{let v=0,c;do{c=b[i++];v=v*128+(c&127)}while(c&128);return v},tables=[]
  for(let t=0;t<count;t++){const flags=b[i++],tag=flags&63,version=flags>>6;if(tag===63)i+=4;const orig=num(),changed=tag===10||tag===11?version===0:version!==0;tables.push({tag,size:changed?num():orig})}
  const data=zlib.brotliDecompressSync(b.subarray(i,i+packed));let at=0;for(const t of tables){if(t.tag===5){const d=data.subarray(at,at+t.size),out={};for(let r=0;r<d.readUInt16BE(2);r++){const q=6+12*r,s=Buffer.from(d.subarray(d.readUInt16BE(4)+d.readUInt16BE(q+10)).subarray(0,d.readUInt16BE(q+8)));out[d.readUInt16BE(q+6)]=s.swap16().toString('utf16le')}return out}at+=t.size}}
const fonts=fs.readdirSync(path.join(here,'fonts')).filter(f=>f.endsWith('.woff2'))
ok('B1 four renamed fonts',fonts.length===4&&fonts.every(f=>!/plex|ibm/i.test(f)),fonts)
for(const f of fonts){const m=names(path.join(here,'fonts',f));ok('B1 names of '+f,[1,3,4,6].every(i=>m[i]&&!/plex|ibm/i.test(m[i]))&&!m[16]&&!m[17]&&/IBM Corp/.test(m[0])&&/Open Font License/.test(m[13])&&/^https:/.test(m[14]),JSON.stringify(m))}
ok('B1 no CSS family called Plex',['build.mjs','page.html','photo.js','fireworks.js'].every(f=>!/(^|[^ ])\bPlex\b/.test(fs.readFileSync(path.join(here,f),'utf8').replace(/IBM Plex/g,'IBM_'))))

// ---- the private folder: real cards only
const A=path.join(T,'A'),B=path.join(T,'B'),C=path.join(T,'C')
put('A/pets.json',{pets:{niji:{name:'Other',high:.63,voice}}})
put('B/pets.json',{pets:{ghost:{name:'Ghost',like:'niji',high:.63,voice}},defaults:{waits:'ghost'}})
fs.mkdirSync(B+'/models');fs.copyFileSync(here+'/models/kumo.glb',B+'/models/niji.glb')
put('C/pets.json',{pets:{big:{name:'Big',from:'measure',high:99,voice}},defaults:{waits:'big'}})
fs.mkdirSync(C+'/models');fs.copyFileSync(here+'/models/kumo.glb',C+'/models/big.glb')
{const[plain,taken,safe,real,shown,asked,none,big]=await Promise.all([build(sample()),build(card(),{PLANET_PRIVATE:A}),build(sample(),{PLANET_PRIVATE:A}),build(card(),{PLANET_PRIVATE:B}),build(sample(),{PLANET_PRIVATE:B}),build(sample({cast:{waits:'ghost'}}),{PLANET_PRIVATE:B}),run(['build.mjs','--out',path.join(T,'nocard')],{PLANET_PRIVATE:A}),build(card(),{PLANET_PRIVATE:C})])
 const has=(r,m)=>r.pets.some(f=>f.startsWith(m+'-'))
 ok('B2 a private "niji" is refused',taken.status!==0&&/public pet/.test(taken.err),taken.err)
 ok('B2 a sample never reads the private folder',safe.status===0&&shown.status===0&&!has(shown,'ghost'),safe.err+shown.err)
 ok('B2 neither does a build without --card',none.status===0,none.err)
 ok('B2 a sample cannot ask for a private pet',asked.status!==0&&/sample card has niji/.test(asked.err),asked.err)
 ok('B2 a real card takes the private default, and niji from models/',real.status===0&&has(real,'ghost')&&real.pets.find(f=>f.startsWith('niji-'))===plain.pets.find(f=>f.startsWith('niji-')),real.err)
 ok('S6 a model named only in the private defaults is measured',big.status===0,big.err)
 ok('S7 licences beside the hosted page and in the one file',['three.js authors','Arseny Kapoulkine','SIL OPEN FONT LICENSE'].every(s=>[path.join(plain.dist,'THIRD-PARTY.txt'),plain.page].every(f=>fs.readFileSync(f,'utf8').includes(s)))&&fs.readFileSync(plain.page,'utf8').startsWith('<!doctype html><!--'))}

// ---- two builds side by side, each with its own photo
{const photo=c=>{const f=path.join(T,c+'.png');execFileSync('magick',['-size','600x400','xc:'+c,f]);return{file:f}},pixel=r=>{const f=r.files.find(f=>f.startsWith('photo-1-'));return f?execFileSync('magick',[path.join(r.dist,f),'-format','%[fx:round(p{9,9}.r)]%[fx:round(p{9,9}.b)]','info:']).toString():''}
 const[red,blue]=await Promise.all([build(sample({photos:[photo('red')]})),build(sample({photos:[photo('blue')]}))])
 ok('S1 two builds at once keep their own photos',pixel(red)==='10'&&pixel(blue)==='01',[pixel(red),pixel(blue),red.err,blue.err].join(' '))}

// ---- git never takes a real letter, a private pet or a built card
{const ignored=f=>spawnSync('git',['check-ignore','-q','--no-index',f],{cwd:path.join(here,'..')}).status===0
 ok('S2 ignored',['planet/cards/somebody.json','planet/cards/keep.json','planet/cards/a/photo.jpg','planet/private/pets.json','private/pets.json','planet/out/x.html','planet/themes/out/x.html'].every(ignored))
 ok('S2 not ignored',['planet/cards/sample.json','planet/cards/sample-two.json','planet/build.mjs'].every(f=>!ignored(f)))}

// ---- text that looks like code stays text
{const title="a $' $& $` /*JS*/ /*HERO*/ z",lines=['<!-- <script> </script>','<p style=x>hello</p>'],r=await build(sample({title,letter:lines,cast:{waits:{model:'sunny',name:"<i style=x> $&"}}}))
 ok('S4 builds with tags in the letter and in a name',r.status===0,r.err)
 if(r.status===0){const html=fs.readFileSync(r.page,'utf8'),want="a $' $&#38; $` /*JS*/ /*HERO*/ z"
  ok('S3 the title is what the card says',html.includes(`<title>ตัวอย่าง · ${want}</title>`),html.match(/<title>.*<\/title>/)?.[0])
  const{b,p,log}=await open({page:r.page});await p.evaluate(()=>planet.sheet.show());const seen=await p.evaluate(()=>document.querySelector('#sheet').textContent),failed=await p.evaluate(()=>window.failed);await b.close()
  ok('S4 the page runs and shows the letter as written',!failed&&!log.some(l=>l.startsWith('ERR')||l.startsWith('error'))&&lines.every(l=>seen.includes(l)),JSON.stringify([failed,log,seen]))}}

// ---- the theme may be left out
{const folder=path.join(T,'cards');put('cards/one.json',sample());put('cards/two.json',sample())
 for(const[how,theme]of[['without the theme',[]],['with the theme',['park']]]){const out=path.join(T,'o-'+theme.length),r=await run(['cards.mjs',...theme,'--cards',folder,'--out',out,'two']);ok('S5 cards.mjs '+how,r.status===0&&fs.readdirSync(out).join()==='two',r.err)}}

// ---- odd cards stop with one clear line
{const cases=[['photos not a list',sample({photos:'a.jpg'}),/photos: must be a list/],['letter not texts',sample({letter:[{a:1}]}),/each one a text/],['unknown reader',sample({reader:'nobody'}),/is nobody in this card/],['waits null',sample({cast:{waits:null}}),/"waits" must be a pet/],['pet "constructor"',sample({cast:{waits:'constructor'}}),/no pet "constructor"/]]
 const done=await Promise.all(cases.map(([,c])=>build(c)))
 cases.forEach(([what,,say],i)=>{const e=done[i].err.trim();ok('one line: '+what,done[i].status!==0&&!e.includes('\n')&&say.test(e),e.slice(0,300))})
 const words=await Promise.all(['waits','friend','Pudding'].map(reader=>build(sample({reader,cast:{waits:{model:'sunny',name:'Pudding'}}}))))
 ok('reader by role or name',words.every(r=>r.status===0),words.map(r=>r.err).join())}

fs.rmSync(T,{recursive:true,force:true});console.log(bad?`${bad} of ${n} FAILED`:`all ${n} ok`);process.exit(bad?1:0)

// Makes the small files a card is built from, when they are missing or older than their source. build.mjs calls it; `node pack.mjs` alone does the places again.
// themes/*/world-raw.glb -> .cache/<theme>-world.glb.gz ; a pet's GLB -> .cache/pets/<model>-<clips>.glb.gz, only with the clips it plays in this card
import {NodeIO,Logger} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {prune,weld,meshopt} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';import path from 'path';import {createHash} from 'crypto';import {gzipSync} from 'zlib';import {PETS,PRIVATE,privateOn,isOwn} from './pets.js';import os from 'os'
await MeshoptEncoder.ready;await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}),here=import.meta.dirname
const WORK=path.resolve(here,'.cache')
export const hash=(...a)=>{const h=createHash('sha256');for(const x of a)h.update(x);return h.digest('hex').slice(0,10)}
// each build has its own folder for half made files; what goes into .cache is put there whole, so builds side by side never see half of one
export const TMP=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'planet-'));process.on('exit',()=>fs.rmSync(TMP,{recursive:true,force:true}))
export function put(file,data){const t=`${file}.${process.pid}`;fs.writeFileSync(t,data);fs.renameSync(t,file)}
const newer=(a,b)=>fs.existsSync(a)&&fs.statSync(a).mtimeMs>=fs.statSync(b).mtimeMs
export async function world(t){const raw=`${here}/themes/${t}/world-raw.glb`,out=`${WORK}/${t}-world.glb.gz`;if(newer(out,raw))return out
  fs.mkdirSync(WORK,{recursive:true})
  const w=await io.read(raw);await w.transform(weld(),prune({keepAttributes:true}),meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:13}));put(out,gzipSync(await io.writeBinary(w),{level:9}));return out}
// where a pet's model is: models/ for the public pets, the private folder first for the others (real cards only). stand: somebody else plays it (the pet's "like") because its own model is not there
export function source(model){const p=PETS[model],own=[...(privateOn&&!isOwn(model)?[path.join(PRIVATE,'models',model+'.glb')]:[]),path.join(here,'models',model+'.glb')].find(f=>fs.existsSync(f));if(!process.env.STANDINS&&own)return{file:own,stand:null}
  if(!p.like)throw Error('no model for '+model+': put '+model+'.glb in models/ or private/models/');return{file:source(p.like).file,stand:p.like}}
export async function pet(model,clips){const s=source(model),bytes=fs.readFileSync(s.file),id=`${model}-${hash(bytes,clips.join(),'2')}`,out=`${WORK}/pets/${id}.glb.gz`,note=out.replace('.glb.gz','.json')
  if(!fs.existsSync(note)){fs.mkdirSync(WORK+'/pets',{recursive:true});const doc=await io.readBinary(new Uint8Array(bytes)),r=doc.getRoot(),have=r.listAnimations().map(a=>a.getName());for(const a of r.listAnimations())if(!clips.includes(a.getName()))a.dispose()
    // a channel that never leaves the rest pose changes nothing
    for(const a of r.listAnimations())for(const c of a.listChannels()){const n=c.getTargetNode(),k=c.getTargetPath(),q=k==='rotation'?n.getRotation():k==='scale'?n.getScale():n.getTranslation(),o=c.getSampler().getOutput(),v=[];let same=true;for(let i=0;i<o.getCount()&&same;i++){o.getElement(i,v);same=q.every((x,j)=>Math.abs(v[j]-x)<2e-5)}if(same){const s=c.getSampler();c.dispose();if(!a.listChannels().some(x=>x.getSampler()===s))s.dispose()}}
    const mats=r.listMaterials().map(m=>m.getName()),tris=r.listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);let high=0;{const b=(await import('@gltf-transform/functions')).getBounds(r.listScenes()[0]);high=b.max[1]-b.min[1]}
    doc.setLogger(new Logger(Logger.Verbosity.WARN));await doc.transform(prune({keepAttributes:true}),meshopt({encoder:MeshoptEncoder,level:'high'}));put(out,gzipSync(await io.writeBinary(doc),{level:9}));put(note,JSON.stringify({have,mats,tris,high:+high.toFixed(3)}))}
  return{...s,file:out,id,...JSON.parse(fs.readFileSync(note,'utf8'))}}
// how high it stands: the skin of the first moment of idle, worked out bone by bone
export async function height(model){const bytes=fs.readFileSync(source(model).file),note=`${WORK}/pets/high-${hash(bytes)}.json`;if(fs.existsSync(note))return +fs.readFileSync(note,'utf8')
  const r=(await io.readBinary(new Uint8Array(bytes))).getRoot(),idle=r.listAnimations().find(a=>a.getName()==='idle');for(const c of idle.listChannels()){const o=c.getSampler().getOutput(),v=o.getElement(0,[]),n=c.getTargetNode(),p=c.getTargetPath();if(p==='rotation')n.setRotation(v);else if(p==='translation')n.setTranslation(v);else if(p==='scale')n.setScale(v)}
  const sk=r.listSkins()[0],ib=sk.getInverseBindMatrices(),row=sk.listJoints().map((j,i)=>{const W=j.getWorldMatrix(),B=ib.getElement(i,[]);return[0,1,2,3].map(c=>[0,1,2,3].reduce((s,k)=>s+W[1+4*k]*B[k+4*c],0))});let lo=9,hi=-9
  for(const m of r.listMeshes())for(const p of m.listPrimitives()){if(/^eye/.test(p.getMaterial().getName()))continue;const P=p.getAttribute('POSITION'),J=p.getAttribute('JOINTS_0'),w=p.getAttribute('WEIGHTS_0'),a=[],b=[],c=[];for(let i=0;i<P.getCount();i+=2){P.getElement(i,a);J.getElement(i,b);w.getElement(i,c);let y=0;for(let k=0;k<4;k++)if(c[k]){const q=row[b[k]];y+=c[k]*(q[0]*a[0]+q[1]*a[1]+q[2]*a[2]+q[3])}lo=Math.min(lo,y);hi=Math.max(hi,y)}}
  const h=+(hi-Math.min(0,lo)).toFixed(2);fs.mkdirSync(WORK+'/pets',{recursive:true});put(note,String(h));return h}
if(process.argv[1]===import.meta.filename)for(const t of fs.readdirSync(here+'/themes'))if(fs.existsSync(`${here}/themes/${t}/world-raw.glb`)){fs.rmSync(`${WORK}/${t}-world.glb.gz`,{force:true});console.log(t,(fs.statSync(await world(t)).size/1024).toFixed(0)+' KB')}

// node pack.mjs <dog>... : work/<dog>-raw.glb -> work/<dog>.glb : palette PNG, fewer keys, quantised, meshopt. Needs ImageMagick. COLORS and TOL change the palette and the key tolerance, KEEP=1 keeps still channels and drops unused attributes.
import {NodeIO,PropertyType} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {dedup,prune,resample,weld,meshopt,reorder,quantize} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import {execFileSync} from 'child_process';import fs from 'fs'
await MeshoptEncoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
for(const d of process.argv.slice(2)){const w=`${import.meta.dirname}/work/${d}`;const doc=await io.read(w+'-raw.glb')
  for(const a of doc.getRoot().listAnimations())if(a.getName()==='master'&&!process.env.MASTER)a.dispose()
  // a channel that never leaves the rest pose changes nothing, not even in a crossfade: drop it (saves about 40 KB)
  for(const a of process.env.KEEP?[]:doc.getRoot().listAnimations())for(const c of a.listChannels()){const n=c.getTargetNode(),k=c.getTargetPath(),r=k==='rotation'?n.getRotation():k==='scale'?n.getScale():n.getTranslation(),v=c.getSampler().getOutput().getArray(),l=r.length
    let same=true;for(let i=0;i<v.length&&same;i++)same=Math.abs(v[i]-r[i%l])<2e-6;if(same){const s=c.getSampler();c.dispose();if(!a.listChannels().some(o=>o.getSampler()===s))s.dispose()}}
  execFileSync('magick',[w+'-tex.png','-resize','2048x2048','-dither','None','-colors',process.env.COLORS||'48','-define','png:compression-level=9','-strip','PNG8:'+w+'-pal.png'])
  for(const t of doc.getRoot().listTextures())t.setImage(fs.readFileSync(w+'-pal.png')).setMimeType('image/png')
  await doc.transform(dedup({propertyTypes:[PropertyType.ACCESSOR,PropertyType.TEXTURE]})  /* materials stay apart: 'eyes' has no outline */,weld(),resample({tolerance:+(process.env.TOL||2e-4)}),prune({keepAttributes:!process.env.KEEP}) /* a bandana of its own keeps its UV, a card may put a picture on it */,meshopt({encoder:MeshoptEncoder,level:'high'}))
  await io.write(w+'.glb',doc);let tri=0;for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives())tri+=p.getIndices().getCount()/3
  console.log(d,'triangles',tri,'KB',(fs.statSync(w+'.glb').size/1024).toFixed(0),'texture KB',(fs.statSync(w+'-pal.png').size/1024).toFixed(0),'clips',doc.getRoot().listAnimations().map(a=>a.getName()).join(' '))}

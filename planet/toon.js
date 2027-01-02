// The dogs' look (from the cast viewer), widened for a round world: flat colour, one soft shadow step, an even dark line.
// Dogs bend with the ground: every point drops by what the planet drops below it, so front and hind paws both touch the ground.
import * as THREE from 'three'
const N=v=>v.replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )','#if 1')   // normals in the vertex stage always
export const LIGHT={value:new THREE.Vector3(-.42,.74,.52).normalize()}
export const glowU={value:new THREE.Color(0,0,0)}   // coloured light from above: the fireworks
export const lineU={uRes:{value:new THREE.Vector2(390,844)},uLine:{value:new THREE.Vector3(.0135,1.15,3.1)},uFar:{value:99}}   // width in world units, then the least and most pixels
const BEND=`if(uBend.w>0.){vec3 d=mvPosition.xyz-uO,h=d-uBend.xyz*dot(d,uBend.xyz);mvPosition.xyz-=uBend.xyz*dot(h,h)*uBend.w;}`
const SHADE=`vec3 n=normalize(vN);float d=dot(n,uL);float a=smoothstep(-.10,.0,d),b=smoothstep(.80,.86,d);vec3 c=diffuseColor.rgb;c=mix(c*uShade,c,a);c+=b*smoothstep(.0015,.0025,c.r)*uRim*vec3(1.,.93,.9);c+=(c+.04)*uGlow*(.45+.75*smoothstep(-.3,.9,n.y));`
export const noBend=()=>({uO:{value:new THREE.Vector3()},uBend:{value:new THREE.Vector4()},uFade:{value:1}})
// see-through by leaving out dots: no sorting, no double lines
const DOTS=f=>`if(${f}<.995&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>${f})discard;`
export function toonMaterial(o={}){
  const m=new THREE.MeshBasicMaterial(o.color?{color:o.color,vertexColors:!!o.vc,...(o.map?{map:o.map}:{})}:o.map?{map:o.map}:{vertexColors:true}),bend=o.bend||noBend()
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uL:LIGHT,uGlow:glowU,uShade:{value:new THREE.Color(...(o.shade||[.66,.60,.84]))},uRim:{value:o.rim??0}},bend)
    s.vertexShader=N(s.vertexShader).replace('#include <common>',`#include <common>
      varying vec3 vN;uniform vec3 uO;uniform vec4 uBend;${o.lit?'attribute vec2 aLit;varying vec2 vLit;':''}`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      vN=normalize(transformedNormal);${BEND}gl_Position=projectionMatrix*mvPosition;${o.lit?'vLit=aLit;':''}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vN;uniform vec3 uL,uShade,uGlow;uniform float uRim,uFade;${o.lit?'varying vec2 vLit;':''}`).replace('#include <clipping_planes_fragment>',DOTS(o.lit?'vLit.y':'uFade'))
      .replace(o.map?'#include <map_fragment>':'#include <color_fragment>',(o.map?'#include <map_fragment>':o.color?'#include <color_fragment>':'diffuseColor.rgb*=vColor.rgb;')+(o.flat?'':`
      ${SHADE}${o.lit?`c=mix(mix(vec3(${o.unlit||'.10,.085,.17'}),diffuseColor.rgb*1.05,vLit.x),c,step(.5,vColor.a));`:''}diffuseColor.rgb=c;`))}
  m.customProgramCacheKey=()=>'toon'+!!o.map+!!o.flat+!!o.lit+!!o.color+!!o.vc
  return m}
export function lineMaterial(color='#050304',bend=noBend(),lit=false){
  const m=new THREE.MeshBasicMaterial({color,side:THREE.BackSide})
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,lineU,bend)
    s.vertexShader=N(s.vertexShader).replace('#include <common>','#include <common>\nuniform vec3 uO,uLine;uniform float uFar;uniform vec4 uBend;uniform vec2 uRes;'+(lit?'attribute vec2 aLit;varying float vFd;':''))
     .replace('#include <project_vertex>',`#include <project_vertex>
      vec3 nn=-normalize(transformedNormal);${BEND}
      float px=2.*(-mvPosition.z)/(projectionMatrix[1][1]*uRes.y);
      mvPosition.xyz+=nn*clamp(uLine.x,uLine.y*px,uLine.z*px)*(1.-smoothstep(uFar*.7,uFar,-mvPosition.z));gl_Position=projectionMatrix*mvPosition;${lit?'vFd=aLit.y;':''}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uFade;'+(lit?'varying float vFd;':'')).replace('#include <clipping_planes_fragment>',DOTS(lit?'vFd':'uFade'))}
  m.customProgramCacheKey=()=>'line'+lit;return m}
// skin and eyes carry a palette picture; a part named cloth is the bandana, in a material of its own: its colour comes from the card, else from the model
// skin and bandana share one line, so the bandana costs one more draw and not two
function join(a,b){const g=new THREE.BufferGeometry(),n=a.attributes.position.count,m=b.attributes.position.count;for(const k of['position','normal','skinIndex','skinWeight']){const p=a.attributes[k],q=b.attributes[k],z=p.itemSize,v=new(k==='skinIndex'?Uint16Array:Float32Array)((n+m)*z);for(let c=0;c<z;c++){for(let i=0;i<n;i++)v[i*z+c]=p.getComponent(i,c);for(let i=0;i<m;i++)v[(n+i)*z+c]=q.getComponent(i,c)}g.setAttribute(k,new THREE.BufferAttribute(v,z))}
  const x=a.index,y=b.index,I=new Uint16Array(x.count+y.count);for(let i=0;i<x.count;i++)I[i]=x.getX(i);for(let i=0;i<y.count;i++)I[x.count+i]=y.getX(i)+n;g.setIndex(new THREE.BufferAttribute(I,1));return g}
// a pattern for the bandana: small dog faces on white, which takes the colour
function dogTile(){const s=128,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,s,s)
  const face=(x,y,k)=>{g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#33262b';g.beginPath();g.moveTo(-15,-4);g.lineTo(-14,-19);g.lineTo(-4,-12);g.lineTo(4,-12);g.lineTo(14,-19);g.lineTo(15,-4);g.quadraticCurveTo(16,14,0,15);g.quadraticCurveTo(-16,14,-15,-4);g.fill();g.fillStyle='#fff3e2';g.beginPath();g.ellipse(0,7,7,6,0,0,7);g.fill();g.fillStyle='#33262b';g.beginPath();g.arc(0,4,2.6,0,7);g.fill();g.restore()}
  face(32,34,1.25);face(96,98,1.25);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t}
export function dress(root,look,cloth){
  const bend=noBend(),list=[];root.traverse(o=>{if(o.isMesh)list.push(o)});let rag=list.find(o=>o.material.name==='cloth');if(cloth===false&&rag){rag.removeFromParent();list.splice(list.indexOf(rag),1);rag=null}
  for(const o of list){const old=o.material,eyes=/^eye/.test(old.name),mine=old.name==='cloth',map=mine&&look.tile?dogTile():old.map;if(map)map.anisotropy=4
    o.material=toonMaterial({map,color:mine?(cloth?new THREE.Color(cloth):old.color):undefined,flat:eyes,bend,shade:mine?[.80,.76,.82]:look.shade,rim:mine?0:look.rim});o.frustumCulled=false
    if(!eyes&&!mine){const l=new THREE.SkinnedMesh(rag?join(o.geometry,rag.geometry):o.geometry,lineMaterial('#050304',bend));l.bind(o.skeleton,o.bindMatrix);l.frustumCulled=false;l.position.copy(o.position);l.quaternion.copy(o.quaternion);l.scale.copy(o.scale);o.parent.add(l)}}
  return bend}

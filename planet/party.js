// The hidden bones and the party hats: their shapes are made here from plain bodies, nothing is loaded. main.js says when.
import * as THREE from 'three'
import {toonMaterial,lineMaterial} from './toon.js'
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M=()=>new THREE.Matrix4(),CREAM='#FFF6E4'
// several bodies as one, each with a colour, in the form world.js wants: colour with a fourth number, 1 = lit as it is
function merge(list){const P=[],N=[],C=[],I=[],c=new THREE.Color();for(const[g,col]of list){const o=P.length/3,p=g.attributes.position,n=g.attributes.normal;c.set(col);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c.r,c.g,c.b,1)}for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o)}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));b.setAttribute('color',new THREE.Float32BufferAttribute(C,4));b.setIndex(I);return b}
const both=g=>{const l=new THREE.BufferGeometry();l.setAttribute('position',g.attributes.position);l.setAttribute('normal',g.attributes.normal);l.setIndex(g.index);return{fill:g,line:l}}
// a bone that sticks out of the ground, one end up
export function bonePiece(){const l=[[new THREE.CylinderGeometry(.038,.038,.26,10,1,true),CREAM]];for(const y of[-1,1])for(const x of[-1,1])l.push([new THREE.SphereGeometry(.058,12,9).translate(x*.042,y*.145,0),CREAM]);const g=merge(l);g.applyMatrix4(M().makeTranslation(0,.125,0).multiply(M().makeRotationZ(.62)));return both(g)}
// a hat: radius 1, foot at 0. The cone takes the colour, brim, dots and ball stay cream
const TALL=2.5
function hat(){const pr=[[1,0],[.97,.10],[.80,.52],[.55,1.14],[.30,1.76],[.07,TALL*.96],[.001,TALL]].map(p=>new THREE.Vector2(...p)),cone=new THREE.LatheGeometry(pr,20),brim=new THREE.TorusGeometry(.99,.13,8,22).rotateX(Math.PI/2).translate(0,.07,0),ball=new THREE.SphereGeometry(.34,14,10).translate(0,TALL+.10,0),dots=[]
  for(const[h,n,o]of[[.55,5,0],[1.12,4,.6],[1.66,3,.2]]){const r=1.0-h*.394;for(let i=0;i<n;i++)dots.push([new THREE.SphereGeometry(.135,8,6).scale(1,1,.30).rotateX(-.37).translate(0,h,r*.985).rotateY(o+i*2*Math.PI/n),CREAM])}
  const trim=[[brim,CREAM],[ball,CREAM]];return{cone:merge([[cone,'#FFFFFF']]),trim:merge([...trim,...dots]),line:merge([[cone,'#000000'],...trim])}}
// one draw each for cones, trims and lines, however many wear one
export function hats(n,colors){const g=hat(),X=new THREE.Group(),lit=new THREE.InstancedBufferAttribute(new Float32Array(n*2).fill(1),2),mk=(geo,mat)=>{geo.setAttribute('aLit',lit);const m=new THREE.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(35048);m.frustumCulled=false;m.count=0;X.add(m);return m},fill=()=>toonMaterial({lit:true,rim:.01,shade:[.80,.76,.84]}),l=[mk(g.cone,fill()),mk(g.trim,fill()),mk(g.line,lineMaterial('#050304',undefined,true))],c=new THREE.Color();colors.forEach((h,i)=>l[0].setColorAt(i,c.set(h)))
  // list: for each wearer its matrix, or null, and how solid it is drawn
  X.wear=list=>{let k=0;list.forEach((q,i)=>{if(!q)return;for(const m of l)m.setMatrixAt(k,q[0]);l[0].setColorAt(k,c.set(colors[i]));lit.setXY(k,1,q[1]);k++});for(const m of l){m.count=k;m.instanceMatrix.needsUpdate=true}l[0].instanceColor.needsUpdate=lit.needsUpdate=true};return X}
// where a hat sits, from the skin itself, in the pose the bones have now (standing, origin on the ground): on top of the skull a little behind the eyes, between the ears, tilted as the head slopes there.
// Returns the place in the head bone's own space
export function fit(root){const S=[],tri=[],ears=[],v=V(),eyes=V();let ne=0;const head=root.getObjectByName('head');for(const q of['eyeL','eyeR']){const e=root.getObjectByName(q);if(e){eyes.add(e.getWorldPosition(v));ne++}}eyes.divideScalar(ne||1)
  root.traverse(m=>{if(!m.isSkinnedMesh||m.material.side===THREE.BackSide)return;const a=m.geometry.attributes,k=m.skeleton.bones,Q=k.map((b,i)=>M().multiplyMatrices(b.matrixWorld,m.skeleton.boneInverses[i]).multiply(m.bindMatrix)),at=new Map();for(let i=0;i<a.position.count;i++){let w=-1,b=0;for(let j=0;j<4;j++)if(a.skinWeight.getComponent(i,j)>w){w=a.skinWeight.getComponent(i,j);b=a.skinIndex.getComponent(i,j)}const n=k[b].name;if(!/^(head|ear)/.test(n))continue;const p=V().fromBufferAttribute(a.position,i).applyMatrix4(Q[b]);if(p.y<eyes.y)continue;if(/^ear/.test(n))ears.push(p);else{at.set(i,p);S.push(p)}}
    const I=m.geometry.index;for(let i=0;i<I.count;i+=3){const t=[at.get(I.getX(i)),at.get(I.getX(i+1)),at.get(I.getX(i+2))];if(t[0]&&t[1]&&t[2])tri.push(t)}})
  const half=Math.max(...S.map(p=>Math.abs(p.x))),top=Math.max(...S.map(p=>p.y)),inner=Math.min(9,...ears.filter(p=>p.y>top-.25*(top-eyes.y)).map(p=>Math.abs(p.x)))
  // the highest skin above a point
  const h=(x,z)=>{let y=-9;for(const[a,b,c]of tri){const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-9)continue;const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/d,w=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/d;if(u<-.001||w<-.001||u+w>1.001)continue;y=Math.max(y,u*a.y+w*b.y+(1-u-w)*c.y)}return y>-9?y:null}
  const r=Math.min(half*.44,Math.max(half*.31,inner*.95)),z=eyes.z-half*.55,mid=h(0,z)??top,ring=[...Array(12)].map((_,i)=>{const a=i*Math.PI/6,y=h(Math.sin(a)*r*.9,z+Math.cos(a)*r*.9);return y===null?mid-r*.6:Math.max(y,mid-r*.8)}),mean=ring.reduce((a,b)=>a+b)/12,slope=Math.atan2(ring[6]-ring[0],1.8*r)
  const place=M().makeTranslation(0,mean-r*.10,z).multiply(M().makeRotationX(Math.max(-.5,Math.min(.5,slope*.8)))).multiply(M().makeRotationZ(-.13)).multiply(M().makeScale(r,r,r));return head.matrixWorld.clone().invert().multiply(place)}

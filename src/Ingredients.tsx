import * as T from 'three'
import {useRef,useLayoutEffect} from 'react'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {gsap} from 'gsap'
import {colors} from './store'
import {wholeBerry} from './blueberry'

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const cube=new RoundedBoxGeometry(1.76,1.55,1.68,3,.14)
const corners=cube.attributes.position
for(let i=0;i<corners.count;i++){
 const x=corners.getX(i),y=corners.getY(i),z=corners.getZ(i)
 corners.setXYZ(i,x+.061*y*z,y+.053*x-.044*z+.02*Math.sin(5*x+z),z+.043*x*y)
}
cube.computeVertexNormals()
const crumb=new T.DodecahedronGeometry(1)
const cp=crumb.attributes.position
for(let i=0;i<cp.count;i++){
 const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i)
 cp.setXYZ(i,x*(1+.32*y),y*(.85+.29*z),z+.27*x*y)
}
crumb.computeVertexNormals()
const fruit=new T.SphereGeometry(1,18,12)
function seeds(){
 const el=document.createElement('canvas')
 el.width=el.height=128
 const g=el.getContext('2d')!
 g.fillStyle='white';g.fillRect(0,0,128,128)
 for(let i=0;i<350;i++){
  g.fillStyle=i%3?'#ad6e8933':'#fff6';g.beginPath()
  g.arc(i*59%128,i*23%127,1+i%5,0,7);g.fill()
 }
 for(let i=0;i<17;i++){
  g.fillStyle='#181018';g.beginPath()
  g.ellipse((i*47+9)%128,(i*i*13+i*29+7)%128,3.2,5,i,0,7);g.fill()
 }
 const texture=new T.CanvasTexture(el)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}
const pitaya=seeds()
function orchard(cherry:boolean,half=false){
 const g=new T.SphereGeometry(1,40,28,0,half?Math.PI:2*Math.PI)
 const p=g.attributes.position, rgb=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const pit=Math.exp(-11*(x*x+z*z))
  const width=cherry?1+.12*y-.048*Math.exp(-40*x*x):.9-.052*y
  p.setXYZ(i,x*width,cherry?.934*y-(y>0?.29:-.08)*pit:y*1.08,z*width*.98)
  const tone=new T.Color(cherry?'#42071a':'#73a82d').lerp(new T.Color(cherry?'#b21833':'#d4ed58'),.45+.32*y+.14*x+.04*Math.sin(15*x+9*z))
  rgb.push(tone.r,tone.g,tone.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals()
 return g
}
const cherry=orchard(true),grape=orchard(false),splitGrape=orchard(false,true)
const stalk=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,.61,0),new T.Vector3(.015,1.74,.15),new T.Vector3(.65,2.47,.27)),18,.038,7)
// Two batches share the same footprint. The local +Z hemisphere is
// turned down on cut pieces and up on the glossy skin pieces.
function grapeFace(){
 const g=new T.RingGeometry(.0001,1,32,14)
 const p=g.attributes.position,rgb=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y)
  const tone=new T.Color('#dfef93').lerp(new T.Color('#a5c64e'),Math.exp(-12*x*x-2*y*y))
  tone.lerp(new T.Color('#ffffce'),Math.exp(-380*x*x-1.6*y*y))
  tone.lerp(new T.Color('#83ad2f'),Math.max(0,(r-.88)/.12))
  rgb.push(tone.r,tone.g,tone.b)
  p.setX(i,x*(.9-.052*y));p.setY(i,y*1.08)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
const face=grapeFace()
export function Filling({id}:{id:number}){
 if(id===27)return <><Batch id={id} cut/><Batch id={id}/></>
 return <Batch id={id}/>
}
function Batch({id,cut=false}:{id:number,cut?:boolean}){
 const mesh=useRef<T.InstancedMesh>(null!)
 const slices=useRef<T.InstancedMesh>(null!)
 const rings=id===29?[980]:id===7?[35,29,23,17,11,5,1]:[30,24,18,12,6,1]
 const count=rings.reduce((a,b)=>a+b,0)
 useLayoutEffect(()=>{
  const m=mesh.current,part=new T.Object3D()
  let i=0,placed=0
  rings.forEach((n,row)=>{
   for(let j=0;j<n;j++,i++){
    if(id===27&&((i+row)%2===0)!==cut)continue
    const a=id===29?i*2.39996:j/n*Math.PI*2+row*.8
    const r=id===29?Math.sqrt((i+.5)/count)*1.105:id===7?(6-row)*.178:(5-row)*.211
    const random=Math.abs(Math.sin(i*12.9898)*43758.5453)%1
    const s=id===29?.023+.062*random**3:id===7?.085+.003*Math.sin(i):.104+.003*Math.sin(i)
    part.position.set(r*Math.sin(a),id===29?.289+.13*s:.271+.005*Math.cos(i*7),r*Math.cos(a))
    part.rotation.set(.21*Math.sin(i),a+Math.sin(i*17)*.24,.18*Math.cos(i*3))
    const dice=id===25||id===26
    part.scale.set(id===29?s*(1.1+.46*Math.cos(i)):s,dice?.077+.012*Math.cos(i*8):id===7?.074:id===29?s*.81:.067,dice?s*(.93+.14*Math.sin(i*9)):s)
    if(id===27){
     part.position.y=cut?.319:.222
     part.rotation.set((cut?1:-1)*Math.PI/2+.08*Math.sin(i),a+.18*Math.cos(i),0,'YXZ')
     part.scale.set(.113,.099,.102)
    }
    part.updateMatrix();m.setMatrixAt(placed,part.matrix)
    if(cut)slices.current.setMatrixAt(placed,part.matrix)
    const shade=.5+.5*Math.sin(i*19)
    m.setColorAt(placed++,id===25?new T.Color('#ff9605').lerp(new T.Color('#ffdc22'),shade):
     id===26?new T.Color('#cc044f').lerp(new T.Color('#ff3886'),shade):new T.Color().setScalar(.75+.24*shade))
   }
  })
  m.count=placed
  if(cut){slices.current.count=placed;slices.current.instanceMatrix.needsUpdate=true}
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
  const anim=gsap.fromTo(m.parent!.position,{y:.19},{y:0,duration:reduced?0:.42,ease:'bounce.out'})
  return ()=>{anim.kill()}
 },[id,cut])
 const geo=id===7?wholeBerry:id===29?crumb:id===25||id===26?cube:id===27?splitGrape:id===28?cherry:fruit
 return <group><instancedMesh ref={mesh} args={[geo,undefined,count]} castShadow receiveShadow>
  <meshPhysicalMaterial color={id===29?colors[id]:'white'} vertexColors={!!geo.attributes.color} map={id===26?pitaya:null} roughness={id===29?.92:id===7?.58:.34} clearcoat={id===25||id===26?.36:0} clearcoatRoughness={.25}/>
 </instancedMesh>
 {cut&&<instancedMesh ref={slices} args={[face,undefined,count]} receiveShadow><meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.36}/></instancedMesh>}
 </group>
}
export function Topper({id}:{id:number}){
 if(id===31)return <group>
  <mesh geometry={cherry} castShadow><meshPhysicalMaterial vertexColors roughness={.28} clearcoat={.42} clearcoatRoughness={.21}/></mesh>
  <mesh geometry={stalk}><meshStandardMaterial color="#66752a"/></mesh>
 </group>
 if(id===30)return <mesh geometry={grape} rotation-x={.17} castShadow><meshPhysicalMaterial vertexColors roughness={.32} clearcoat={.34} clearcoatRoughness={.22}/></mesh>
 if(id===32)return <group rotation-x={-Math.PI/2}>
  {[-1,0,1].map(i=><mesh key={i} position-y={i*.16} castShadow>
   <cylinderGeometry args={[i?1:.94,i?1:.94,.16,40,1,false,-Math.PI/2,Math.PI]}/>
   <meshStandardMaterial color={i?'#302022':'#fff8dd'}/>
  </mesh>)}
 </group>

 return null
}

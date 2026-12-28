import * as T from 'three'
import {useLayoutEffect,useMemo} from 'react'
import gsap from 'gsap'
import {border,flowerForms} from './flowers'
import {heightOf,radiusOf,sideZones,edgeZone,edgeOffset,shoulder} from './store'

const tau=Math.PI*2
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function fluted(fan=false){
 const g=new T.LatheGeometry([[0,0],[.68,0],[.91,.18],[.94,.44],[.81,.75],[.56,1.08],[.24,1.37],[.08,1.58],[0,1.8]].map(([x,y])=>new T.Vector2(x,y)),56)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const rib=1+.17*Math.sin(7*Math.atan2(x,z)+y*3)
  p.setXYZ(i,x*rib+.064*y*y,fan?y*.75:y,z*rib*(fan?.52:1))
 }
 g.computeVertexNormals()
 return g
}
const forms=flowerForms(fluted(),fluted(true).translate(0,-.53,0).rotateX(-Math.PI/2).translate(0,.31,0))

export function pipingModel(zone:number,shape:number){
 const side=sideZones.includes(zone)
 const edge=zone===edgeZone
 const radius=edge?shoulder.radius+edgeOffset-.009:side?1.245:radiusOf(zone)
 const y=edge?shoulder.height+edgeOffset-.009:side?heightOf(zone):1.51
 const tilt=edge?Math.PI/4:side?Math.PI/2:0
 const count=side?32:Math.max(5,Math.round(radius*28))
 const root=new T.Group()
 const material=new T.MeshStandardMaterial({color:'#fff6e3',roughness:.56,side:T.DoubleSide})
 const pieces:{mesh:T.Mesh,start:number,size:number,path:boolean}[]=[]
 function add(geo:T.BufferGeometry,start:number,size:number,path=false){
  const mesh=new T.Mesh(geo,material)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.scale.setScalar(size)
  root.add(mesh)
  pieces.push({mesh,start,size,path})
  return mesh
 }
 if([4,6,11,15].includes(shape)){
  border(shape,radius,side,y).forEach((geo,i)=>add(geo,i*.28,1,true))
 }else{
  const n=shape===12?Math.round(count*.64):shape===10?Math.round(count*.48):count
  const size=Math.min(side?1:.082,shape===1?.14:shape===3||shape===10?.139:shape===12?.085:shape===8?.085:.112)
  const rows=shape===8?2:1
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++){
   const angle=tau*(i+row*.5)/n
   const start=i*.047+row*(n*.047+.24)
   const mesh=add(forms[shape],start,size)
   const d=radius+(side?0:(row-.5)*.135*(rows-1))
   mesh.position.set(d*Math.sin(angle),side?(row-.5)*.135*(rows-1):0,d*Math.cos(angle))
   mesh.rotation.set(tilt,angle,0,'YXZ')
   if(shape===5&&i%2)mesh.scale.z*=-1
   if(shape===2)mesh.scale.multiplyScalar(1.25)
   if(shape===9||shape===10){
    const beads=shape===10?4:1
    for(let j=0;j<beads;j++){
     const bead=add(forms[1],shape===10?n*.047+.25+i*.04+j*.065:start+.1,shape===10?.039-j*.004:.06)
     const a=angle+(shape===9?Math.PI/n:0)
     const distance=radius+(side?.025:0)
     bead.position.set(distance*Math.sin(a),shape===10?-.12-j*.066:0,distance*Math.cos(a))
     bead.rotation.set(tilt,a,0,'YXZ')
    }
   }
  }
 }
 return {root,pieces,material,y}
}
export function Piping({zone,shape,color}:{zone:number,shape:number,color:string}){
 const model=useMemo(()=>pipingModel(zone,shape),[zone,shape])
 useLayoutEffect(()=>{model.material.color.set(color)},[model,color])
 useLayoutEffect(()=>{
  const tl=gsap.timeline()
  for(const {mesh,start,size,path} of model.pieces){
   if(reduced)continue
   if(path||[2,5,7,8,9,13,14].includes(shape)&&mesh.geometry!==forms[1]){
    const geo=path?mesh.geometry:mesh.geometry=mesh.geometry.clone()
    const total=geo.index!.count
    const progress={value:0}
    geo.setDrawRange(0,0)
    tl.to(progress,{value:1,duration:path?1.25:.29,ease:'power1.out',onUpdate:()=>geo.setDrawRange(0,Math.floor(progress.value*total/3)*3)},start)
    continue
   }
   const scale=mesh.scale
   mesh.visible=false
   scale.setScalar(0)
   tl.set(mesh,{visible:true},start)
   tl.to(scale,{x:size*.87,y:size*.94,z:size*.87,duration:.09,ease:'power2.out'},start)
     .to(scale,{x:size*1.16,y:size*.56,z:size*1.16,duration:.075,ease:'sine.inOut'},start+.09)
     .to(scale,{x:size*.94,y:size*1.14,z:size*.94,duration:.12,ease:'power2.out'},start+.165)
     .to(scale,{x:size,y:size,z:size,duration:.085,ease:'sine.inOut'},start+.285)
  }
  return ()=>{
   tl.kill()
   model.material.dispose()
   for(const {mesh} of model.pieces)if(!forms.includes(mesh.geometry))mesh.geometry.dispose()
  }
 },[model,shape])
 return <primitive object={model.root} position-y={model.y}/>
}

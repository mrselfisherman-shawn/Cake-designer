import * as T from 'three'
import {useLayoutEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {colors} from './store'

// Rasterise from above in cake coordinates so only the highest surface catches powder.
const res=256,unit=res/2.5
function heights(root:T.Object3D){
 const map=new Float32Array(res*res).fill(1.525)
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 const point=new T.Vector3()
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh)||obj.userData.base)return
  const g=obj.geometry,p=g.attributes.position,index=g.index
  const mat=new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld)
  const verts=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(mat)
   verts[i*3]=(point.x+1.25)*unit
   verts[i*3+1]=(point.z+1.25)*unit
   verts[i*3+2]=point.y
  }
  for(let i=0;i<(index?.count??p.count);i+=3){
   const a=(index?index.getX(i):i)*3,b=(index?index.getX(i+1):i+1)*3,c=(index?index.getX(i+2):i+2)*3
   const ax=verts[a],ay=verts[a+1],bx=verts[b],by=verts[b+1],cx=verts[c],cy=verts[c+1]
   const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
   if(Math.abs(det)<.00001||Math.max(verts[a+2],verts[b+2],verts[c+2])<1.525)continue
   const right=Math.min(255,Math.max(ax,bx,cx)),end=Math.min(255,Math.max(ay,by,cy))
   for(let y=Math.max(0,Math.ceil(Math.min(ay,by,cy)));y<=end;y++)
    for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));x<=right;x++){
     const u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det
     const v=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/det
     if(u>=0&&v>=0&&u+v<=1)map[y*res+x]=Math.max(map[y*res+x],verts[a+2]*(1-u-v)+verts[b+2]*u+verts[c+2]*v)
    }
  }
 })
 return map
}
export function Powder({id,pattern,layout}:{id:number,pattern:number,layout:string}){
 const dots=useRef<T.Points>(null!)
 const data=useMemo(()=>{
  const points=[]
  for(let i=0;i<23500;i++){
   const r=Math.sqrt(Math.random()),angle=Math.random()*Math.PI*2
   const density=pattern===1?r**3:pattern===2?(1-r)**1.6:.63
   if(Math.random()>density)continue
   const x=r*1.197*Math.sin(angle),z=r*1.197*Math.cos(angle)
   points.push({x,z,start:Math.random()*.91,phase:angle*4,cell:Math.round((x+1.25)*unit)+res*Math.round((z+1.25)*unit)})
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(points.length*3),3))
  return {geometry,points}
 },[id,pattern])
 const state=useRef({start:0,refresh:0,dirty:true,map:new Float32Array(0)})
 useLayoutEffect(()=>{
  state.current.start=performance.now()-(matchMedia('(prefers-reduced-motion: reduce)').matches?3000:0)
 },[data])
 useLayoutEffect(()=>{
  state.current.refresh=performance.now()+1900
  state.current.dirty=true
 },[layout,data])
 useFrame(()=>{
  const s=state.current,now=performance.now(),t=(now-s.start)/1000
  if(s.dirty||s.refresh&&now>=s.refresh){
   s.map=heights(dots.current.parent!)
   if(now>=s.refresh)s.refresh=0
   s.dirty=false
  }else if(t>1.65)return
  const pos=data.geometry.attributes.position
  data.points.forEach(({x,z,start,phase,cell},i)=>{
   const f=Math.max(0,Math.min(1,(t-start)/.58))
   const sway=(1-f)*(.17*Math.sin(t*23)+.053*Math.sin(phase+f*9))
   const floor=s.map[cell]+.006
   pos.setXYZ(i,x+sway,t<start?-5:floor+(1-f*f)*(2.56+.065*Math.cos(phase+t*26)-floor),z+sway*.4)
  })
  pos.needsUpdate=true
 })
 return <points ref={dots} geometry={data.geometry} frustumCulled={false} renderOrder={4}>
  <pointsMaterial color={colors[id]} size={.017} transparent opacity={.88} depthWrite={false}/>
 </points>
}

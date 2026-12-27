import {useMemo,useState,useEffect} from 'react'
import * as T from 'three'
import {available,heightOf,radiusOf,sideZones,topZones,type Selection} from './store'

export type GuideProps={selection:Selection,place:(zone:number)=>void,active?:number,blocked:number[]}
const gray='#bcbfc2',green='#199553'
function Guide({zone,selection,place,active}:GuideProps&{zone:number}){
 const [hover,setHover]=useState(false)
 const side=selection.side
 const radius=side?1.265:radiusOf(zone)
 const y=side?heightOf(zone):1.54
 const dashes=useMemo(()=>{
  const coordinates=[]
  const count=Math.max(12,Math.round(radius*52))
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,b=a+Math.PI/count
   const point=(angle:number,offset:number)=>{
    const r=radius+(side?0:offset)
    return [r*Math.sin(angle),side?offset:0,r*Math.cos(angle)]
   }
   const start=point(a,-.006),end=point(b,-.006),upper=point(a,.006),last=point(b,.006)
   coordinates.push(...start,...end,...upper,...upper,...end,...last)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coordinates,3))
  return g
 },[radius,side])
 const target={
  onPointerOver:(e:{stopPropagation:()=>void})=>{e.stopPropagation();setHover(true);document.body.style.cursor='pointer'},
  onPointerOut:()=>{setHover(false);document.body.style.cursor=''},
  onClick:(e:{stopPropagation:()=>void,delta:number})=>{
   e.stopPropagation()
   if(e.delta<6)place(zone)
  }
 }
 return <group position-y={y}>
  <mesh geometry={dashes} renderOrder={10}>
   <meshBasicMaterial color={hover||active===zone?green:gray} side={T.DoubleSide} depthWrite={false}/>
  </mesh>
  <mesh {...target} rotation-x={side?0:-Math.PI/2}>
   {side?<cylinderGeometry args={[radius,radius,.22,96,1,true]}/>:<ringGeometry args={[radius-.088,radius+.088,96]}/>}
   <meshBasicMaterial visible={false} side={T.DoubleSide}/>
  </mesh>
 </group>
}
export function Guides(props:GuideProps){
 useEffect(()=>()=>{document.body.style.cursor=''},[])
 const {selection}=props
 return <>{(selection.side?sideZones:topZones).filter(zone=>selection.shape===undefined||available(zone).includes(selection.shape)&&!props.blocked.includes(zone)).map(zone=>
  <Guide key={zone} zone={zone} {...props}/>)}</>
}

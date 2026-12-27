import {useEffect,useState} from 'react'
import * as T from 'three'
import {pipingModel} from './Piping'
import {available,pipingCatalog,styleGroups,styles,sideZones,topZones} from './store'

const previews=new Map<string,string>()
function preview(renderer:T.WebGLRenderer,shape:number,side:boolean){
 const key=shape+':'+side
 const cached=previews.get(key)
 if(cached)return cached
 const {root,pieces,material}=pipingModel(side?40:16,shape)
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-.55,.55,.32,-.32,.1,10)
 camera.position.set(0,side?.48:2.8,side?4:3)
 const focus=side?1.31:1.115
 camera.lookAt(0,shape===10||shape===15?-.07:.07,focus)
 camera.far=camera.position.distanceTo(new T.Vector3(0,0,focus))+.34
 camera.updateProjectionMatrix()
 const light=new T.DirectionalLight('#fff8ef',2.6)
 light.position.set(-3,4,2)
 scene.add(root,light,new T.HemisphereLight('#fff8ed','#ceb794',1.6))
 renderer.render(scene,camera)
 const url=renderer.domElement.toDataURL()
 previews.set(key,url)
 material.dispose()
 for(const {mesh,path} of pieces)if(path)mesh.geometry.dispose()
 return url
}
export function FlowerPicker({side,value,select}:{side:boolean,value:number,select:(shape:number)=>void}){
 const [category,setCategory]=useState(0)
 const [images,setImages]=useState<Record<number,string>>({})
 const choices=[...new Set((side?sideZones:topZones).flatMap(available))].sort((a,b)=>a-b)
 useEffect(()=>{
  if(!document.createElement('canvas').getContext('webgl2'))return
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(220,128)
  try{
   const images:Record<number,string>={}
   for(const shape of choices)images[shape]=preview(renderer,shape,side)
   setImages(images)
  }finally{
   renderer.dispose()
   renderer.forceContextLoss()
  }
 },[side])
 return <>
  <div className="tabs categories">
   {styleGroups.map((label,i)=><button key={i} aria-pressed={category===i}
    disabled={i!==0&&!choices.some(shape=>pipingCatalog[shape][1]===i)}
    onClick={()=>setCategory(i)}>{label}</button>)}
  </div>
  <div className="grid flowers">
   {choices.filter(shape=>!category||pipingCatalog[shape][1]===category).map(shape=>
    <button key={shape} aria-pressed={value===shape} onClick={()=>select(shape)}>
     {images[shape]&&<img src={images[shape]} alt=""/>}
     {styles[shape]}
    </button>)}
  </div>
 </>
}

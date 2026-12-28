import {createRoot} from 'react-dom/client'
import {Canvas} from '@react-three/fiber'
import {Suspense,useMemo} from 'react'
import {Disk,Jam,Ring,StrawberryWedges} from '../src/Scene'
import {Filling} from '../src/Ingredients'
import {pipingModel} from '../src/Piping'
import {colors,creamFlavors,fillings,fruits} from '../src/store'

function Cream({id}:{id:number}){
 const model=useMemo(()=>pipingModel(16,0),[])
 const flower=model.pieces[0].mesh
 return <mesh geometry={flower.geometry} scale={.46} rotation-y={.6}>
  <meshStandardMaterial color={colors[id]} roughness={.55}/>
 </mesh>
}
function Sample({id}:{id:number}){
 if(id>=0&&id<=2)return <group scale={.5}><Disk r={1.2} h={.32} y={0} color={colors[id]} grain/></group>
 if(creamFlavors.includes(id))return <Cream id={id}/>
 if(fruits.includes(id))return <Ring id={id} n={1} r={0} y={0} s={id===31?.29:id===32?.48:id===21?.56:.4}/>
 if(id===8)return <group scale={.45}><Jam/></group>
 return <group position-y={-.25}>
  {id===6?<StrawberryWedges/>:<Filling id={id}/>}
 </group>
}
const id=Number(new URLSearchParams(location.search).get('id'))
const close=fillings.includes(id)
const half=close?.44:.86
const root=document.createElement('div')
root.style.cssText='width:320px;height:190px'
document.body.replaceChildren(root)
createRoot(root).render(<Canvas orthographic dpr={1} gl={{preserveDrawingBuffer:true,alpha:true}}
 camera={{position:[0,close?4:2.3,3],zoom:160/half,near:.1,far:20}}>
 <hemisphereLight intensity={1.6} groundColor="#ecd1ba"/>
 <directionalLight position={[-3,5,3]} intensity={2.3}/>
 <directionalLight position={[4,2,-2]} intensity={1.15}/>
 <Suspense fallback={null}>
  <group position-y={close||id<=2?0:creamFlavors.includes(id)?-.39:id===8?-.12:id===31?-.48:-.38}>
   <Sample id={id}/>
  </group>
 </Suspense>
</Canvas>)

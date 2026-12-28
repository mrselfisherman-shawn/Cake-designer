import {Filling,Topper} from './Ingredients'
import {Piping} from "./Piping"
import {Powder} from "./Powder"
import {radiusOf,fruitScale,shoulder as icingEdge,type Placement} from './store'
import {Guides,type GuideProps} from './Guides'
import {dropDuration,dropStart,impact,zoomStart} from './assembly'
import {wholeBerry} from './blueberry'
import {sponge,butter} from './surfaces'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {OrbitControls,Clone,useGLTF} from '@react-three/drei'
import {useLayoutEffect as effect,useMemo,useRef,Suspense} from 'react'
import * as T from 'three'
import gsap from 'gsap'
import {colors,useCake} from './store'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const low=innerWidth<760||navigator.hardwareConcurrency<6
function canvasTexture(draw:(ctx:CanvasRenderingContext2D)=>void){
 const el=document.createElement('canvas');el.width=el.height=512
 draw(el.getContext('2d')!)
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t
}
const shadow=canvasTexture(ctx=>{
 const g=ctx.createRadialGradient(256,256,90,256,256,255)
 g.addColorStop(0,'#54433580');g.addColorStop(1,'#54433500');ctx.fillStyle=g;ctx.fillRect(0,0,512,512)
})
export function Disk({r,h,y,color,grain=false,ripple=false,opacity=1}:{r:number,h:number,y:number,color:string,grain?:boolean,ripple?:boolean,opacity?:number}){
 const food=grain||ripple
 const geo=useMemo(()=>{
 const profile=[new T.Vector2(0,-h/2)]
 const bevel=Math.min(ripple?.095:.046,h*.48)
 for(let j=0;j<=32;j++){
 const a=j/32*Math.PI-Math.PI/2
 const height=Math.sin(a)*h/2
 const d=Math.max(0,Math.abs(height)-h/2+bevel)
 profile.push(new T.Vector2(r-bevel+Math.sqrt(Math.max(0,bevel**2-d**2))+(ripple?.012*Math.sin(height*58):0),height))
 }
 profile.push(new T.Vector2(0,h/2))
 profile.splice(1,0,profile[1].clone())
 profile.splice(profile.length-1,0,profile[profile.length-2].clone())
 const segments=low?80:160
 const g=new T.LatheGeometry(profile,segments)
 const p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
 const angle=Math.atan2(x,z)
 if(food&&!grain&&!ripple)p.setY(i,y+.002*Math.sin(x*19)*Math.cos(z*28))
 const wave=Math.sin(angle*9+y*13)*.006+Math.sin(angle*23+y*17)*.004
 if(grain||ripple){
  const variation=grain?wave+.005*Math.sin(angle*67+y*95):wave*1.6
  p.setXYZ(i,x*(1+variation),y+.008*Math.sin(x*12)*Math.cos(z*17),z*(1+variation))
 }
 uv.setXY(i,Math.floor(i/profile.length)/segments*6,y*.82+.5)
 if(i%profile.length<2||i%profile.length>=profile.length-2)uv.setXY(i,.5+x*.8,.5+z*.8)
 }
 g.computeVertexNormals();return g
 },[r,h,grain,ripple,food])
 return <mesh geometry={geo} position-y={y} castShadow receiveShadow><meshStandardMaterial color={color} map={grain?sponge:food?butter:null} bumpMap={grain?sponge:food?butter:null} bumpScale={grain?.058:.095} transparent={opacity<1} opacity={opacity} roughness={grain?.92:food?.63:.35}/></mesh>
}
const ripeModels=new WeakMap<T.Group,T.Group>()
function ripeBerry(source:T.Group){
 const cached=ripeModels.get(source)
 if(cached)return cached
 const berry=source.clone()
 const palette=['#840d20','#b41224','#d32c32','#e95649','#ffae91','#fff3de'].map(hex=>new T.Color(hex))
 const stops=[0,.22,.50,.69,.81,.93]
 berry.traverse(part=>{
  if(!(part instanceof T.Mesh)||part.material.name!=='strawberry-flesh')return
  const geometry=part.geometry=part.geometry.clone()
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox!
  const p=geometry.attributes.position
  const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
  const color=new T.Color()
  for(let i=0;i<p.count;i++){
   // The model is inverted on the cake. Local +Y points toward the leaves.
   const t=(p.getY(i)-min.y)/(max.y-min.y)
   const angle=Math.atan2(p.getZ(i),p.getX(i))
   const h=t+.022*Math.sin(angle*5+t*6)*Math.sin(Math.PI*t)
   let j=0
   while(j<stops.length-2&&h>stops[j+1])j++
   color.lerpColors(palette[j],palette[j+1],T.MathUtils.clamp((h-stops[j])/(stops[j+1]-stops[j]),0,1))
   rgb.setXYZ(i,color.r,color.g,color.b)
  }
  geometry.setAttribute('color',rgb)
  part.material=part.material.clone()
  part.material.color.set(0xffffff)
  part.material.vertexColors=true
 })
 ripeModels.set(source,berry)
 return berry
}
function Model({name}:{name:string}){
 const {scene}=useGLTF(import.meta.env.BASE_URL+name+'.glb')
 return <Clone object={name==='berry'?ripeBerry(scene):scene} castShadow receiveShadow/>
}
// Bake the cut faces into one coloured mesh per filling.
function wedgeGeometry(){
 const pos:number[]=[],rgb:number[]=[],indices:number[]=[]
 // Narrow tip, broad shoulder and a light core on the upper cut face.
 for(const [row,count] of [24,18,12,6,1].entries()){
  for(let j=0;j<count;j++){
   const k=j+row*24,a=j*2*Math.PI/count+row*.79

   const r=1.035-row*.258+.009*Math.sin(k*17)
   const rotation=new T.Euler(.11*Math.sin(k*31),a+.23*Math.sin(k*15)+(k%2)*Math.PI,.1*Math.cos(k))
   const origin=new T.Vector3(Math.sin(a)*r,.271+.005*Math.sin(k),Math.cos(a)*r)
   const length=.269+.019*Math.sin(k*7)
   const widths=[.012,.054,.091,.115,.109,.085]
   const start=pos.length/3
   for(let i=0;i<widths.length;i++){
    const t=i/5,w=widths[i]*(1+.1*Math.cos(k*7)),h=.032+.029*Math.sin(t*2.5)
    const core=new T.Color('#ffdfbd').lerp(new T.Color('#db4942'),(1-t)**2)
    const flesh=new T.Color(k%3?'#e85c50':'#f17c62')
    const skin=new T.Color(k%2?'#ae1925':'#ba2632')
    const section:[number,number,T.Color][]=[
     [-1,.52,skin],[-.77,.9,flesh],[0,1,core],[.77,.9,flesh],[1,.52,skin],[.85,-.45,skin],[0,-1,skin],[-.85,-.45,skin]]
    for(const [x,y,color] of section){
     const v=new T.Vector3(x*w,y*h,(t-.5)*length).applyEuler(rotation).add(origin)
     pos.push(v.x,v.y,v.z);rgb.push(color.r,color.g,color.b)
    }
    if(i)for(let m=0;m<8;m++){
     const u=start+(i-1)*8+m,v=start+(i-1)*8+(m+1)%8
     indices.push(u,u+8,v,v,u+8,v+8)
    }
   }
   for(let m=1;m<7;m++)indices.push(start,start+m,start+m+1,start+40,start+41+m,start+40+m)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}
const wedges=wedgeGeometry()
export function StrawberryWedges(){
 const ref=useRef<T.Mesh>(null!)
 effect(()=>{
  const a=gsap.fromTo(ref.current.position,{y:.165},{y:0,duration:reduced?0:.38,ease:"bounce.out"})
  return ()=>{a.kill()}
 },[])
 return <mesh ref={ref} geometry={wedges} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.53}/></mesh>
}
const layerBases=[0,.32,.57,.89,1.14]
const spongeHeight=.32
const wallHeight=icingEdge.height, shoulder=icingEdge.curve
const creamTop=wallHeight+shoulder
const toppingBase=creamTop-(creamTop-layerBases[4]-spongeHeight)/3

// Measure in cake coordinates, including the model's tilt and final scale.
function lowestPoint(piece:T.Object3D,scale:number,berry:boolean){
 const point=new T.Vector3()
 const root=new T.Matrix4().makeRotationFromQuaternion(piece.quaternion)
 root.scale(new T.Vector3(scale,scale,scale))
 let bottom=Infinity
 function visit(node:T.Object3D,parent:T.Matrix4){
  node.updateMatrix()
  const transform=parent.clone().multiply(node.matrix)
  if(node instanceof T.Mesh){
   // The inverted strawberry rests on its flesh, not on its stem or leaves.
   if(berry && node.material.name!=='strawberry-flesh')return
   const positions=node.geometry.attributes.position
   for(let i=0;i<positions.count;i++){
    bottom=Math.min(bottom,point.fromBufferAttribute(positions,i).applyMatrix4(transform).y)
   }
  }
  node.children.forEach(child=>visit(child,transform))
 }
 piece.children.forEach(child=>visit(child,root))
 return Number.isFinite(bottom)?bottom:0
}
export function Ring({id,n,r,y,s,offset=0}:{id:number,n:number,r:number,y:number,s:number,offset?:number}){
 const ref=useRef<T.Group>(null!)
 effect(()=>{
  const tl=gsap.timeline()
  ref.current.children.forEach((piece,i)=>{
   const delay=reduced?0:i*.035
   const target=y-lowestPoint(piece,s,id===19||id===21)
   tl.fromTo(piece.position,{y:target+.35},{y:target,duration:reduced?0:.42,ease:'bounce.out'},delay)
   tl.fromTo(piece.scale,{x:s*.7,y:s*.7,z:s*.7},{x:s,y:s,z:s,duration:reduced?0:.23},delay)
  })
  return ()=>{tl.kill()}
 },[id,y,s,n])
 return <group ref={ref}>{Array.from({length:n},(_,i)=>{
 const a=i/n*2*Math.PI+offset
 return <group key={i} position={[r*Math.sin(a),y,r*Math.cos(a)]} scale={s} rotation={id===32?[0,a,0]:[(id===19||id===21?Math.PI:0)+.12*Math.cos(i*17),a,Math.sin(i*31)*.22]}>
 {id===21?<FruitCluster/>:id>=30?<Topper id={id}/>:id===20?<mesh geometry={wholeBerry} rotation-x={.56+.48*Math.sin(i*17)} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.59}/></mesh>:<Model name="berry"/>}
 </group>})}</group>
}
function FruitCluster(){
 return <>
  <group position={[-.51,0,.16]} scale={.58}><Model name="berry"/></group>
  <group position={[.51,0,-.16]} scale={.56}><Model name="berry"/></group>
  <mesh geometry={wholeBerry} position={[.14,-.27,.65]} scale={.36} rotation-x={Math.PI} castShadow>
   <meshStandardMaterial vertexColors roughness={.59}/>
  </mesh>
 </>
}
type Props={guide?:GuideProps,open:boolean,step:number,pick:(i:number)=>void,reset:number,assembling:boolean}
// Rounded meniscus, a shallow wave behind the advancing edge and a slow settle.
export function Jam(){
 const ref=useRef<T.Group>(null!)
 const geo=useMemo(()=>{
  const profile=[new T.Vector2(0,-.021),new T.Vector2(1.12,-.021),new T.Vector2(1.146,-.012),new T.Vector2(1.151,.002),new T.Vector2(1.143,.018),new T.Vector2(1.122,.028)]
  for(let i=32;i>=0;i--)profile.push(new T.Vector2(i/32*1.1,.027))
  return new T.LatheGeometry(profile,low?64:112)
 },[])
 effect(()=>{
  const pos=geo.attributes.position,base=pos.array.slice()
  const flow={t:0}
  const draw=()=>{
   const t=flow.t
   const spread=1-(1-t)**4
   ref.current.scale.set(.05+.95*spread,1+.18*(1-t),.05+.95*spread)
   for(let i=0;i<pos.count;i++){
    const x=base[i*3],y=base[i*3+1],z=base[i*3+2],r=Math.hypot(x,z)
    const a=Math.atan2(x,z)
    const edge=(.012*Math.sin(7*a)+.009*Math.cos(11*a)+.035*(1-t)*Math.sin(5*a+8*t))*r
    const ripple=.003*Math.sin(13*x+4*z)*Math.sin(z*17)+.015*(1-t)*Math.sin(16*r-19*t)
    pos.setXYZ(i,x*(1+edge),y+(y>0?reduced?0:ripple:0),z*(1+edge))
   }
   pos.needsUpdate=true
   geo.computeVertexNormals()
  }
  draw()
  const tween=gsap.to(flow,{t:1,duration:reduced?0:1.65,ease:'none',onUpdate:draw})
  return ()=>{tween.kill()}
 },[geo])
 return <group ref={ref} position-y={.266}>
  <mesh geometry={geo} receiveShadow>
   <meshPhysicalMaterial color="#ae082a" roughness={.22} clearcoat={1} clearcoatRoughness={.12} transparent opacity={.86} specularIntensity={1.6}/>
  </mesh>
 </group>
}
function Layer({i,open,pick,assembling}:Props&{i:number}){
 const c=useCake(s=>s.cake),v=c.layers[i],cream=i%2===1
 const ref=useRef<T.Group>(null!),top=useRef<T.Group>(null!)
 const base=layerBases[i]
 // Start each new layer in its own slot. Only assembly moves between slots.
 const initialY=useRef(base+(open?i*.56:0))
 effect(()=>{
 const tl=gsap.timeline()
 const node=ref.current
 if(assembling&&!open&&!reduced){
  // Each impact acts on the landed stack only. Accumulate the actual
  // compressed heights below this layer so all interfaces stay in contact.
  const heights=[.32,.25,.32,.25,.32]
  if(i>0){
   tl.fromTo(node.position,{y:base+i*.56},{y:base,duration:dropDuration,ease:'power2.in'},dropStart(i))
   tl.to(top.current.scale,{y:.73,duration:dropDuration},dropStart(i))
  }
  for(let hit=Math.max(1,i);hit<=4;hit++){
   const strain=(j:number)=>(j%2?.26:.185)*Math.pow(.88,hit-j)
   const shift=heights.slice(0,i).reduce((sum,h,j)=>sum+h*strain(j),0)
   const pulse={value:0}
   const deform=()=>{
    const sy=1-strain(i)*pulse.value
    const width=1/Math.sqrt(sy)
    node.scale.set(width,sy,width)
    node.position.y=base-shift*pulse.value
   }
   const last=hit===4
   tl.to(pulse,{value:1,duration:.075,ease:'power2.out',onUpdate:deform},impact(hit))
     .to(pulse,{value:-.45,duration:.115,ease:'sine.inOut',onUpdate:deform})
     .to(pulse,{value:.16,duration:.085,ease:'sine.inOut',onUpdate:deform})
     .to(pulse,{value:0,duration:last?.17:.095,ease:'sine.inOut',onUpdate:deform})
  }
 }else{
  node.scale.setScalar(1)
  const duration=reduced?0:.42
  tl.to(node.position,{y:base+(open?i*.56:0),duration,ease:'power2.inOut'},0)
  tl.to(top.current.scale,{y:open?1:.73,duration},0)
 }
 return ()=>{tl.kill()}
 },[open,assembling])
 effect(()=>{
 const piece=ref.current.children[0]
 const tl=gsap.timeline()
 if(cream){
  tl.fromTo(piece.position,{y:.22},{y:0,duration:reduced?0:.38,ease:'power2.out'})
  tl.fromTo(piece.scale,{x:.74,y:1.08,z:.74},{x:1,y:1,z:1,duration:reduced?0:.42,ease:'back.out(1.15)'},0)
 }else{
  // Stretch up from a compressed sponge with its bottom anchored to this layer.
  tl.fromTo(piece.scale,{x:1.035,y:.52,z:1.035},{x:1,y:1,z:1,duration:reduced?0:.46,ease:'back.out(2.4)'})
  tl.fromTo(piece.position,{y:0},{y:.048,duration:reduced?0:.19,repeat:1,yoyo:true,ease:'sine.inOut'},0)
 }
 return ()=>{tl.kill()}
 },[v])
 return <group ref={ref} position-y={initialY.current} onClick={e=>{if(e.delta<5&&open){e.stopPropagation();pick(i)}}}>
 <group><Disk r={cream?1.185:1.2} h={cream?.25:spongeHeight} y={cream?.125:.16} color={colors[v]} grain={!cream} ripple={cream}/></group>
 <group ref={top}>{c.extras[i].map(id=>id===6?<StrawberryWedges key={id}/>:id===8?<Jam key={id}/>:<Filling key={id} id={id}/>)}</group>
 </group>
}
function Label({value}:{value:string}){
 const t=useMemo(()=>canvasTexture(ctx=>{ctx.fillStyle='#a92743';ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.fillText(value,256,276,490)}),[value])
 return <mesh position={[0,.76,1.275]}><planeGeometry args={[1.56,1.56]}/><meshBasicMaterial map={t} transparent depthWrite={false}/></mesh>
}
// Follow one continuous cross-section up the wall, around the shoulder
// and across the top. The trailing surface stays fixed as the lip advances.
const coatDuration=2.48
// Stable radial order regardless of the sequence of clicks.
function FruitPlacement({placement:p,cream,size}:{placement:Placement,cream?:number,size:number}){
 const id=p.fruit!,r=radiusOf(p.zone)
 const s=fruitScale(id,size)
 const support=cream===undefined?0:[.12,.112,.105,.1,.1,.063,.056,.085,.074,.08,.1,.1,.07,.073,.08,.1][cream]
 return <Ring id={id} r={r} y={toppingBase+support} s={s} n={p.count??1}/>
}
function Finish({editing,guide}:{editing:boolean,guide?:GuideProps}){
 const c=useCake(s=>s.cake)
 const surface=useMemo(()=>{
  const segments=low?80:144, rows=112, lip=6
  const profile=Array.from({length:rows+lip+1},()=>new T.Vector2())
  const geo=new T.LatheGeometry(profile,segments)
  const {position,uv}=geo.attributes
  const wall=wallHeight,corner=shoulder,arc=corner*Math.PI/2,top=icingEdge.radius
  const length=wall+arc+top
  const ring=Array.from({length:segments+1},(_,i)=>{
   const a=i/segments*Math.PI*2
   return [Math.sin(a),Math.cos(a)]
  })
  function update(progress:number){
   const end=length*progress
   for(let j=0;j<profile.length;j++){
    const distance=end*Math.min(j/rows,1)
    const angle=T.MathUtils.clamp((distance-wall)/corner,0,Math.PI/2)
    const remaining=Math.max(0,distance-wall-arc)
    const edge=Math.max(0,j-rows)/lip*Math.PI/2
    const radius=Math.min(.052,end*.45,(length-end)*.46)
    const offset=radius*(1-Math.cos(edge))
    const advance=radius*Math.sin(edge)
    const texture=c.finish===11?.01*Math.sin(distance*58)*Math.min(1,(length-distance)*4):0
    const r=Math.max(0,top+(corner+texture-offset)*Math.cos(angle)-remaining-advance*Math.sin(angle))
    const y=Math.min(wall,distance)+(corner+texture-offset)*Math.sin(angle)+advance*Math.cos(angle)
    for(let k=0;k<=segments;k++){
     const index=k*profile.length+j
     const [x,z]=ring[k]
     position.setXYZ(index,r*x,y,r*z)
     uv.setXY(index,k/segments*6,distance*.82)
    }
   }
   position.needsUpdate=uv.needsUpdate=true
   geo.computeVertexNormals()
   geo.computeBoundingSphere()
  }
  return {geo,update}
 },[c.finish])
 effect(()=>{
  const state={progress:0}
  if(reduced||!editing){surface.update(1);return}
  surface.update(0)
  const tween=gsap.to(state,{progress:1,duration:coatDuration,ease:'sine.inOut',
   onUpdate:()=>surface.update(state.progress)})
  return ()=>{tween.kill()}
 },[surface,c.tint,editing])
 return <group>
 <mesh userData={{base:true}} geometry={surface.geo} receiveShadow castShadow>
  <meshStandardMaterial color={colors[c.tint]} map={butter} bumpMap={butter} bumpScale={.095}
   roughness={.63} transparent={c.finish===12} opacity={c.finish===12?.46:1}/>
 </mesh>
 {/* Keep GLB loading local so it cannot suspend and restart the coating. */}
 {c.decor.map(id=><Powder key={id} id={id} pattern={c.pattern} layout={JSON.stringify(c.placements)}/>)}
 {c.placements.map(p=>p.shape!==undefined?<Piping key={p.zone} zone={p.zone} shape={p.shape} color={colors[p.tint??13]}/>:
  <Suspense fallback={null} key={p.zone+':'+p.fruit}><FruitPlacement placement={p} size={c.size} cream={c.placements.find(q=>q.zone===p.zone&&q.shape!==undefined)?.shape}/></Suspense>)}
 {guide&&<Guides {...guide}/>}
 {c.text&&<Label value={c.text}/>}
 </group>
}
function Studio(p:Props){
 const c=useCake(s=>s.cake),spin=useRef<T.Group>(null!),frame=useRef<T.Group>(null!)
 const {size,camera}=useThree()
 const view=p.guide?.selection.side
 effect(()=>{
  if(view===undefined)return
  camera.position.set(0,view?1.8:7.3,view?8.1:4.4)
  camera.lookAt(0,0,0)
 },[view,camera])
 const high=p.step!==0&&p.open&&c.layers.slice(2).some(v=>v>=0)
 effect(()=>{
 const zoom=Math.min(1,size.width/size.height*1.32)*(high?.747:1.035)
 const tl=gsap.timeline({delay:p.assembling&&!reduced?zoomStart:0})
 tl.to(frame.current.scale,{x:zoom,y:zoom,z:zoom,duration:reduced?0:.46},0)
 tl.to(frame.current.position,{y:high?-1.36:-.58,duration:reduced?0:.46},0)
 return ()=>{tl.kill()}
 },[high,size.width,size.height,p.assembling])
 effect(()=>{camera.position.set(0,3,8);camera.lookAt(0,0,0);spin.current.rotation.y=0},[p.reset])
 effect(()=>{if(p.step===2&&!p.open&&c.finish>=0&&!reduced){const a=gsap.to(spin.current.rotation,{y:Math.PI*2,duration:coatDuration,ease:"sine.inOut",onComplete:()=>{spin.current.rotation.y=0}});return ()=>{a.kill()}}},[p.step===2,p.open,c.finish,c.tint])
 useFrame((_,dt)=>{if(p.step===4&&!p.open&&!reduced)spin.current.rotation.y+=dt*.22})
 return <>
 <hemisphereLight intensity={1.59} groundColor="#f7e7d1"/><directionalLight position={[-4,5,3]} color="#fff5df" intensity={2.32} shadow-radius={low?4:6} shadow-blurSamples={8} shadow-normalBias={.012} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} castShadow shadow-mapSize-width={low?512:1024} shadow-mapSize-height={low?512:1024} shadow-bias={-.0004}/>
 <directionalLight position={[3,4,-4]} intensity={1.2} color="#fffaf2"/><directionalLight position={[4,2,5]} color="#ebf3ff" intensity={.61}/>
 <group ref={frame}>
 <mesh rotation-x={-Math.PI/2} position={[.54,-.575,-.18]}><planeGeometry args={[5.8,4.1]}/><meshBasicMaterial map={shadow} transparent opacity={.48}/></mesh>
 <mesh rotation-x={-Math.PI/2} position-y={-.57}><planeGeometry args={[3.9,3.9]}/><meshBasicMaterial map={shadow} transparent/></mesh>
 <Disk r={1.22} h={.12} y={-.49} color="#e3dfda"/><Disk r={.68} h={.34} y={-.3} color="#f8f4ef"/>
 <group ref={spin}><Disk r={1.7} h={.16} y={-.085} color="#faf8f5"/><Disk r={1.701} h={.018} y={-.12} color="#be9e73"/>
 <group scale={[c.size===6?.94:1.25333,1,c.size===6?.94:1.25333]}>
 {p.step===0?<group position-y={.004} rotation-x={-Math.PI/2}>
 {Array.from({length:48},(_,i)=><mesh key={i} rotation-z={i*Math.PI/24}>
  <ringGeometry args={[1.188,1.212,6,1,0,.085]}/><meshBasicMaterial color="#cd7436" side={T.DoubleSide}/>
 </mesh>)}</group>:c.layers.map((v,i)=>v>=0&&<Layer key={i} i={i} {...p}/>)}
 {p.step!==0&&!p.open&&c.finish>=0&&!p.assembling&&<Finish editing={p.step===2} guide={p.guide}/>}
 </group></group></group>
 <OrbitControls key={p.reset} enablePan={false} minDistance={5} maxDistance={12} minPolarAngle={.26} maxPolarAngle={1.51}/>
 </>
}
export default function Scene(p:Props){
 return <Canvas shadows={low?true:{type:T.VSMShadowMap}} dpr={[1,low?1.1:1.65]} gl={{preserveDrawingBuffer:true,alpha:true}} camera={{position:[0,3,8],fov:31}}><Suspense fallback={null}><Studio {...p}/></Suspense></Canvas>
}

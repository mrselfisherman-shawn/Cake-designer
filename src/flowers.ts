import * as T from 'three'

const tau=Math.PI*2
const vector=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
export function stroke(path:(t:number)=>T.Vector3, radius:(t:number)=>number, ribs=0, steps=40){
 const curve=new T.CatmullRomCurve3(Array.from({length:steps+1},(_,i)=>path(i/steps)))
 const sides=ribs?24:12
 const tube=new T.TubeGeometry(curve,steps,1,sides,false)
 const p=tube.attributes.position
 for(let i=0;i<=steps;i++){
  const center=curve.getPointAt(i/steps)
  for(let j=0;j<=sides;j++){
   const index=i*(sides+1)+j
   const width=radius(i/steps)*(1+.13*Math.cos(tau*ribs*j/sides))
   const v=vector(0,0,0).fromBufferAttribute(p,index).sub(center).multiplyScalar(width).add(center)
   p.setXYZ(index,v.x,v.y,v.z)
  }
 }
 tube.computeVertexNormals()
 return tube
}
const pearl=new T.SphereGeometry(.89,24,16).translate(0,.63,0)
const shell=(direction:number,teeth:number)=>stroke(t=>vector(
 2.4*(t-.5),.44+.28*Math.sin(Math.PI*t),direction*.34*Math.sin(tau*t)),
 t=>.04+.8*Math.sin(Math.PI*t**.58)**.72,teeth)
const swirl=stroke(t=>vector(.77*t*Math.sin(tau*2.1*t),.58-.34*t,.77*t*Math.cos(tau*2.1*t)),
 t=>.24*(1-.85*t**8),6,84)
const drop=stroke(t=>vector(2.2*(t-.5),.4+.2*Math.sin(Math.PI*t),0),
 t=>.025+.73*Math.sin(Math.PI*t**.54)**.8)
const curl=stroke(t=>vector(2.2*(t-.5),.46,.48*Math.sin(tau*t)),t=>.35-.32*t**9,6)
const reverse=shell(-1,6),fine=shell(1,10).rotateY(.42)
const fan=stroke(t=>vector(1.9*(t-.5),.37,.16*Math.cos(tau*t)),t=>.07+.56*Math.sin(Math.PI*t)**.65,6)
const thread=stroke(t=>vector(2*(t-.5),0,0),()=>.04)
export function flowerForms(tip:T.BufferGeometry,scallop:T.BufferGeometry){
 return [tip,pearl,swirl,scallop,tip,curl,thread,reverse,reverse,fan,scallop,tip,pearl,drop,fine,thread]
}

// Continuous piping paths are drawn in cake coordinates, including their folds.
export function border(shape:number,r:number,side:boolean,level:number){
 const rings:T.BufferGeometry[]=[]
 const point=(a:number,d:number,h:number)=>vector(d*Math.sin(a),h,d*Math.cos(a))
 if(shape===6){
  rings.push(stroke(t=>{
   const wave=.068*Math.sin(tau*12*t)
   return point(tau*t,side?r+.024:r+wave,side?wave:.04)
  },()=>.044,6,384))
 }else if(shape===15){
  for(let i=0;i<3;i++){
   rings.push(stroke(t=>point(tau*t,r+.018, .085-(.11+i*.08)*Math.abs(Math.sin(Math.PI*8*t))),()=>.015,0,256))
  }
 }else{
  for(let layer=0;layer<(shape===11?2:1);layer++){
   const g=new T.PlaneGeometry(1,1,288,12)
   const p=g.attributes.position
   const height=shape===11?.15:.23
   for(let i=0;i<p.count;i++){
    const a=p.getX(i)*tau,t=.5-p.getY(i)
    const fold=Math.sin(48*a)
    const y=height*(.5-t)+.055*Math.cos(10*a)+t*.02*fold+(layer-.5)*.13*(shape===11?1:0)
    const vertex=point(a,r-.013+t*(.13+.045*fold)+layer*.025,Math.max(.008-level,y))
    p.setXYZ(i,vertex.x,vertex.y,vertex.z)
   }
   const indices=Array.from(g.index!.array),ordered:number[]=[]
   for(let col=0;col<288;col++)for(let row=0;row<12;row++){
    const first=(row*288+col)*6
    ordered.push(...indices.slice(first,first+6))
   }
   g.setIndex(ordered)
   g.computeVertexNormals()
   rings.push(g)
  }
 }
 return rings
}

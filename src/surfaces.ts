import * as T from 'three'

// Reproducible surfaces keep the exported cake identical after a reload.
let seed=716
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function surface(cream:boolean){
 const c=document.createElement('canvas')
 c.width=c.height=512
 const g=c.getContext('2d')!
 g.fillStyle=cream?'#fffdf8':'#ffebd7'
 g.fillRect(0,0,512,512)
 for(let i=0;i<31000;i++){
  const x=rand()*512,y=rand()*512,r=.26+rand()**5*(cream?1.45:3.4)
  g.fillStyle=rand()>.42?'#632b0b':'#ffffff'
  g.globalAlpha=rand()*(cream?.13:.39)
  g.beginPath();g.ellipse(x,y,r,r*.76,rand()*3,0,7);g.fill()
  if(r>1.25){
   g.fillStyle='#fff';g.globalAlpha=cream?.11:.42
   g.beginPath();g.arc(x,y,r,0,2.9);g.strokeStyle=g.fillStyle;g.stroke()
  }
 }
 if(cream){
  for(let i=0;i<310;i++){
   const x=rand()*512,y=rand()*512,r=.45+rand()**3*1.9
   g.globalAlpha=.32;g.fillStyle='#fff'
   g.beginPath();g.arc(x,y+1,r,0,7);g.fill()
   g.fillStyle='#956a41';g.beginPath();g.arc(x,y,r,0,7);g.fill()
  }
 }
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
export const sponge=surface(false),butter=surface(true)

export const studio=document.createElement('canvas')
studio.width=1800;studio.height=1100
const ctx=studio.getContext('2d')!
const wall=ctx.createLinearGradient(0,0,1800,210)
wall.addColorStop(0,'#fffefb');wall.addColorStop(.42,'#e8e5df');wall.addColorStop(1,'#c6c5c1')
ctx.fillStyle=wall;ctx.fillRect(0,0,1800,1100)
ctx.filter='blur(36px)'
ctx.fillStyle='#fff9e975'
ctx.transform(1,0,-.5,1,0,0)
for(const x of [320,590])ctx.fillRect(x,-120,205,670)
ctx.resetTransform()
ctx.filter='blur(9px)'
const floor=ctx.createLinearGradient(0,430,0,1100)
floor.addColorStop(0,'#e4e4e2');floor.addColorStop(.19,'#f5f5f4');floor.addColorStop(1,'#fffefa')
ctx.fillStyle=floor;ctx.fillRect(-50,426,1900,750)
ctx.filter='blur(1.8px)'
for(let j=0;j<17;j++){
 ctx.strokeStyle='rgba(120,111,102,'+rand()*.085+')'
 ctx.beginPath()
 const y=520+rand()*850
 for(let x=0;x<1820;x+=6)ctx.lineTo(x,y-x*.24+18*Math.sin(x/110+j)+5*Math.sin(x/23)+rand()*4)
 ctx.stroke()
}
ctx.filter='none'
document.documentElement.style.setProperty('--studio','url('+studio.toDataURL('image/jpeg',.96)+')')

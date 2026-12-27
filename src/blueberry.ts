import * as T from 'three'

// Cross-sections run from the base to the recessed flower end.
type Row=[number,number,string,number?,number?]
const crown:Row[]=[
 [1,0,'#344060'],[.966,.23,'#445170'],[.86,.45,'#526080'],
 [.70,.625,'#68779b'],[.50,.72,'#7d8eb0'],[.395,.726,'#899bb9'],
 [.328,.72,'#53638a'],[.278,.79,'#344064',.055,.105],
 [.242,.785,'#39223d',.053,.1],[.205,.661,'#201b33'],
 [.125,.617,'#19172b'],[.064,.625,'#67494a'],[0,.63,'#322237']]
const full:Row[]=[[0,-.837,'#2d3452'],[.27,-.813,'#242b4a'],[.51,-.743,'#293254'],
 [.72,-.596,'#293252'],[.87,-.42,'#313b60'],[.97,-.219,'#374365'],...crown]
const cut:Row[]=[[0,-.83,'#273453'],[.38,-.78,'#303e64'],[.67,-.62,'#43537b'],
 [.9,-.38,'#526185'],[1,-.05,'#55678d'],[.995,0,'#322441'],
 [.94,.018,'#803763'],[.79,.02,'#b9939a'],[.64,.022,'#d0c599'],
 [.41,.021,'#dad5ac'],[.29,.017,'#a39975'],[.19,.02,'#ddd9b9'],[0,.018,'#e3dfb8']]

function fruit(rows:Row[],segments:number){
 const pos:number[]=[],rgb:number[]=[],indices:number[]=[]
 rows.forEach(([radius,y,hex,flare=0,height=0],j)=>{
  for(let i=0;i<segments;i++){
   const a=i*2*Math.PI/segments
   const petal=Math.sin(5*a+.24)
   const r=radius*(1+.018*Math.cos(3*a+y))+flare*petal
   pos.push(r*Math.sin(a),y+height*petal,r*Math.cos(a))
   const bloom=1+radius*(.11*Math.sin(4*a+j)+.08*Math.cos(7*a-j*3))
   const color=new T.Color(hex).multiplyScalar(bloom)
   rgb.push(color.r,color.g,color.b)
   if(j){
    const u=(j-1)*segments+i,v=(j-1)*segments+(i+1)%segments
    indices.push(u,v,u+segments,v,v+segments,u+segments)
   }
  }
 })
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 return geometry
}
export const wholeBerry=fruit(full,50)
export const halfSkin=fruit([[0,0,'#342743'],...crown],30)
export const halfCut=fruit(cut,30)

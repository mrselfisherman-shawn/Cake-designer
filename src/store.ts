import {create} from 'zustand'
export const names=['底部蛋糕胚','第一层夹心','中间蛋糕胚','第二层夹心','顶部蛋糕胚']
export const groups=[
 ['香草戚风','巧克力戚风','抹茶戚风'],['香草奶油','巧克力奶油','草莓奶油'],
 ['草莓切块','整颗蓝莓','莓果酱',''],['光滑','手工纹理','半裸'],
 ['奶白','樱粉','浅绿'],['顶面外圈','侧面底部','顶面中圈'],['整圈草莓','整圈蓝莓','水果堆'],
 ['','',''], // retired decoration IDs
 ['芒果丁','红心火龙果丁','阳光玫瑰切块','去核车厘子','奥利奥碎'],
 ['阳光玫瑰','带梗车厘子','半块奥利奥',''],
 ['巧克力粉','抹茶粉','糖粉'],['','','','侧面中部','侧面顶部','顶面内圈']]
export const colors=['#efba74','#693928','#a7b969','#fff6df','#885042','#ffc3cc','#ed4343','#424673','#bf2541','#d18d49','#fffaf1','#ffedda','#d7b494','#fff9ed','#ffc9d5','#c9e0b6',
 '#fff2dc','#fff2dc','#fff2dc','#c42f38','#424673','#dc5961','','','',
 '#ffb723','#e30962','#b4cb55','#7c1132','#332727','#b6ce66','#8c0e30','#35292b','#493431','#744027','#8b9d44','#fff']
export const price=[0,0,0,0,6,6,12,12,5,6,0,10,0,0,0,0,10,10,12,20,20,26,0,0,0,12,10,15,18,8,20,26,12,8,6,6,4,0,0,0,12,10,10]
export const items=groups.flat()
// Keep the original ingredient IDs intact for saved designs.
export const creamFlavors=[49,50,51,4,3,5]
for(const [id,name,color] of [
 [49,'原味奶油','#fff9ed'],[50,'树莓奶油','#e99aa9'],[51,'抹茶奶油','#a9bd83']
] as const){
 items[id]=name
 colors[id]=color
 price[id]=id===49?0:6
}
export const pipingPalette=[
 [13,'奶白','#fff9ed'],[62,'香草白','#f6e9cf'],[52,'燕麦','#e2d3bb'],[53,'奶咖','#bf9f89'],[60,'可可灰','#9f8b83'],[63,'深可可','#72574b'],
 [64,'浅桃','#ffe5d6'],[54,'杏桃','#e5baa3'],[65,'蜜橘','#e5a47e'],[66,'珊瑚','#d57e69'],[67,'陶土','#bc6651'],[68,'砖红','#95463c'],
 [69,'樱花粉','#f8dce3'],[70,'蜜桃粉','#ecc0c9'],[14,'灰玫瑰','#d8aeb3'],[55,'藕粉','#c7a1aa'],[71,'蔷薇','#b66e83'],[72,'莓红','#923c5c'],
 [73,'浅丁香','#ece2f4'],[74,'薰衣草','#d9cae6'],[56,'雾紫','#b9aec8'],[75,'灰紫','#9d8ab0'],[76,'葡萄紫','#83648e'],[77,'桑葚紫','#62456c'],
 [78,'冰蓝','#e0eef7'],[79,'晴空蓝','#c4dcef'],[57,'雾蓝','#a9bdce'],[80,'石板蓝','#859fbb'],[81,'雨蓝','#5e7d9e'],[82,'深海蓝','#38577a'],
 [83,'薄荷白','#e3f0dd'],[84,'嫩绿','#cedeb8'],[15,'鼠尾草','#b4c3aa'],[58,'灰青','#9fbfbd'],[59,'橄榄绿','#a5aa85'],[85,'松绿','#537b68']
] as const
const pipingTints=new Set<number>(pipingPalette.map(([id])=>id))
export const palette=pipingPalette.filter(([id])=>id<61).sort(([a],[b])=>a-b)
for(const [id,name,color] of pipingPalette){
 items[id]=name
 colors[id]=color
 price[id]=0
}
export const ids=(g:number):number[]=>g===1?creamFlavors:g===4?palette.map(([id])=>id):groups[g].filter(Boolean).map(x=>items.indexOf(x))
export const fillings=[6,7,...ids(8)]
export const powders=ids(10)
export const coverage=['整体','外圈','内圈']
export const sideZones=[17,43,44,40,45,41]
export const topZones=[16,46,18,47,42,48]
export const edgeZone=61
export const zones=[...sideZones,edgeZone,...topZones]
export const creamZones=(side:boolean)=>side?[...sideZones,edgeZone]:[edgeZone,...topZones]
export const shoulder={radius:1.17,height:1.445,curve:.08}
export const edgeOffset=shoulder.curve/Math.sqrt(2)
export const fruits=[19,20,30,31,32,21]
export const fruitNames:Record<number,string>={19:'草莓',20:'蓝莓',30:'阳光玫瑰',31:'带梗车厘子',32:'半块奥利奥',21:'水果堆'}
export const zoneName=(zone:number)=>zone===edgeZone?'顶缘':sideZones.includes(zone)?'侧面第 '+(sideZones.indexOf(zone)+1)+' 层':'顶面第 '+(topZones.indexOf(zone)+1)+' 圈'
export const radiusOf=(zone:number)=>1.1-topZones.indexOf(zone)*.18
export const heightOf=(zone:number)=>.12+sideZones.indexOf(zone)*.242
// Physical fruit sizes are independent of the chosen ring.
export const fruitScale=(id:number,size:number)=>({19:.14,20:.101,30:.102,31:.104,32:.145,21:.14}[id]??.1)*6/size
export function capacity(zone:number,id:number,size:number){
 const diameter=fruitScale(id,size)*(id===19||id===21?1.85:2.12)
 const r=radiusOf(zone)
 return diameter>=2*r?1:Math.max(1,Math.floor(Math.PI/Math.asin(diameter/(2*r))))
}
export type Placement={zone:number,shape?:number,fruit?:number,count?:number,tint?:number}
export type Selection={side:boolean,shape?:number,fruit?:number,tint?:number}
// IDs 0–4 are stored in existing drafts. Positions follow the order in zones.
export const styleGroups=['全部','经典','贝壳','曲线','复古']
export const pipingCatalog=[
 ['基础尖花',1,'111111'],['圆珠串边',1,'111111'],['螺旋圆花',3,'011111'],
 ['扇贝花边',2,'111000'],['波浪裙边',4,'111000'],['交替卷纹长边',3,'111110'],
 ['细棱 S 形波浪边',3,'111110'],['反向卷纹贝壳边',2,'101111'],
 ['双排交错贝壳边',2,'101100'],['贝壳串珠边',2,'111110'],
 ['扇贝垂珠边',4,'011000'],['双层波浪褶边',4,'111000'],
 ['独立圆珠',1,'111111'],['水滴串边',1,'111111'],
 ['斜叠细齿贝壳边',2,'111110'],['三层弧形吊线边',4,'011000']
] as const
export const styles=pipingCatalog.map(([name])=>name)
export const available=(zone:number)=>{
 if(zone===edgeZone)return [0,1,2,5,6,7,9,12,13,14]
 const side=sideZones.indexOf(zone)
 const index=side>=0?side===0?0:side===5?2:1:3+Math.floor(topZones.indexOf(zone)/2)
 return pipingCatalog.flatMap(([, ,mask],i)=>mask[index]==='1'?[i]:[])
}
export const placementName=(p:Placement)=>zoneName(p.zone)+' · '+(p.shape!==undefined?styles[p.shape]+' · '+items[p.tint??13]:fruitNames[p.fruit!]+' × '+p.count)
export function place(current:Placement[],selection:Selection,zone:number){
 if(!zones.includes(zone)||zone!==edgeZone&&selection.side!==sideZones.includes(zone))return current
 if(zone===edgeZone&&selection.shape===undefined)return current
 if(selection.shape!==undefined&&!available(zone).includes(selection.shape))return current
 if(selection.fruit!==undefined&&(!fruits.includes(selection.fruit)||selection.side))return current
 const fruit=current.find(p=>p.zone===zone&&p.fruit!==undefined)
 if(selection.shape!==undefined&&fruit)return current
 const next:Placement=selection.shape!==undefined?{zone,shape:selection.shape,tint:selection.tint??13}:{zone,fruit:selection.fruit,count:fruit&&fruit.fruit===selection.fruit?fruit.count:1}
 return [...current.filter(p=>p.zone!==zone||selection.fruit!==undefined&&p.shape!==undefined),next]
}
export function toggleDecor(current:number[],id:number){
 if(current.includes(id))return current.filter(v=>v!==id)
 return powders.includes(id)?[id,...current.filter(v=>!powders.includes(v))]:[...current,id]
}
export type CakeConfig={placements:Placement[],pattern:number,id:string,size:number,layers:number[],extras:number[][],finish:number,tint:number,decor:number[],text:string}
export const fresh=():CakeConfig=>({placements:[],pattern:0,id:Date.now().toString(36).toUpperCase(),size:6,layers:Array(5).fill(-1),extras:names.map(()=>[]),finish:-1,tint:13,decor:[],text:''})
export const mixFee=(size:number)=>size===6?50:80
export const basePrice=(size:number)=>size===6?168:238
export function spongeChoice(layers:number[],index:number,id:number,all=false){
 return layers.map((v,i)=>i===index||(!(i%2)&&v>=0&&(all||index===0&&v===layers[0]))?id:v)
}
export function rows(c:CakeConfig){
 const line=(label:string,values:number[])=>({label,value:values.map(i=>items[i]).join(' + '),cost:values.reduce((a,i)=>a+price[i],0)})
 const mixed=new Set(c.layers.filter((v,i)=>i%2===0&&v>=0)).size>1
 const base=basePrice(c.size)
 return [{label:'圆形蛋糕',value:c.size+' 英寸',cost:base},
 ...mixed?[{label:'混搭蛋糕胚',value:c.size+' 英寸 · 一次',cost:mixFee(c.size)}]:[],...c.layers.flatMap((v,i)=>v<0?[]:[line(names[i],[v,...c.extras[i]])]),...c.finish<0?[]:[line('抹面',[c.finish,c.tint])],
 ...c.placements.map((p,i)=>({label:'装饰',value:placementName(p),cost:p.fruit===undefined?(price[p.zone]??10):c.placements.slice(0,i).some(q=>q.fruit===p.fruit)?0:price[p.fruit]})),
 ...c.text?[{label:'祝福',value:c.text,cost:0}]:[],...c.decor.map(v=>line(coverage[c.pattern]+'撒粉',[v]))]
}
export function toggleExtra(current:number[],id:number){
 if(current.includes(id))return current.filter(v=>v!==id)
 return id===8?[...current,id]:[id,...current.filter(v=>v===8)]
}
export const key='dear-3d-v1'
function load(){
 try{const c=JSON.parse(localStorage.getItem(key)||'null')
 if(Array.isArray(c?.decor)){
  if(!c.placements){
   c.placements=[]
   for(const zone of zones.filter(id=>c.decor.includes(id))){
    const shape=c.piping?.[zone]??0
    c.placements.push({zone,shape:available(zone).includes(shape)?shape:0})
   }
   for(const fruit of fruits.filter(id=>c.decor.includes(id))){
    const zone=topZones.find(z=>!c.placements.some((p:Placement)=>p.zone===z))
    if(zone!==undefined)c.placements.push({zone,fruit})
   }
   delete c.piping
  }
  const normalized:Placement[]=[]
  for(const p of c.placements){
   if(!zones.includes(p.zone))continue
   if(available(p.zone).includes(p.shape))normalized.push({zone:p.zone,shape:p.shape,tint:pipingTints.has(p.tint)?p.tint:13})
   if(topZones.includes(p.zone)&&fruits.includes(p.fruit)){
    const previous=normalized.find(q=>q.zone===p.zone&&q.fruit!==undefined)
    const count=p.count??(p.slot===undefined?capacity(p.zone,p.fruit,c.size):1+(previous?.count??0))
    if(previous)normalized.splice(normalized.indexOf(previous),1)
    normalized.push({zone:p.zone,fruit:p.fruit,count:Math.min(capacity(p.zone,p.fruit,c.size),Math.max(1,Math.floor(count)))})
   }
  }
  c.placements=normalized
  if(!coverage[c.pattern])c.pattern=0
  c.decor=c.decor.filter((id:number)=>powders.includes(id))
 }
 if(Array.isArray(c?.extras))c.extras=c.extras.map((a:number[])=>a.filter(id=>id!==9).reduce<number[]>((list,id)=>toggleExtra(list,id),[]))
 if(c&&[6,8].includes(c.size)&&c.layers.length===5&&names.every((_,i)=>(c.layers[i]===-1||ids(i%2).includes(c.layers[i]))&&c.extras[i].every((v:number)=>v===8||fillings.includes(v)))&&[-1,...ids(3)].includes(c.finish)&&ids(4).includes(c.tint)&&c.decor.every((v:number)=>v>=16&&v<items.length)&&typeof c.text==='string')return c as CakeConfig}catch{}
 return fresh()
}
export const useCake=create<{cake:CakeConfig,change:(patch:Partial<CakeConfig>)=>void}>(set=>({cake:load(),change:patch=>set(s=>({cake:{...s.cake,...patch}}))}))

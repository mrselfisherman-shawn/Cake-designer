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
export const ids=(g:number)=>groups[g].filter(Boolean).map(x=>items.indexOf(x))
export const fillings=[6,7,...ids(8)]
export const powders=ids(10)
export const coverage=['整体','外圈','内圈']
export const sideZones=[17,43,44,40,45,41]
export const topZones=[16,46,18,47,42,48]
export const zones=[...sideZones,...topZones]
export const fruits=[19,20,30,31,32,21]
export const fruitNames:Record<number,string>={19:'草莓',20:'蓝莓',30:'阳光玫瑰',31:'带梗车厘子',32:'半块奥利奥',21:'水果堆'}
export const zoneName=(zone:number)=>sideZones.includes(zone)?'侧面第 '+(sideZones.indexOf(zone)+1)+' 层':'顶面第 '+(topZones.indexOf(zone)+1)+' 圈'
export const radiusOf=(zone:number)=>1.1-topZones.indexOf(zone)*.18
export const heightOf=(zone:number)=>.12+sideZones.indexOf(zone)*.242
// Physical fruit sizes are independent of the chosen ring.
export const fruitScale=(id:number,size:number)=>({19:.14,20:.101,30:.102,31:.104,32:.145,21:.14}[id]??.1)*6/size
export function capacity(zone:number,id:number,size:number){
 const diameter=fruitScale(id,size)*(id===19||id===21?1.85:2.12)
 const r=radiusOf(zone)
 return diameter>=2*r?1:Math.max(1,Math.floor(Math.PI/Math.asin(diameter/(2*r))))
}
export type Placement={zone:number,shape?:number,fruit?:number,count?:number}
export type Selection={side:boolean,shape?:number,fruit?:number}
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
 const side=sideZones.indexOf(zone)
 const index=side>=0?side===0?0:side===5?2:1:3+Math.floor(topZones.indexOf(zone)/2)
 return pipingCatalog.flatMap(([, ,mask],i)=>mask[index]==='1'?[i]:[])
}
export const placementName=(p:Placement)=>zoneName(p.zone)+' · '+(p.shape!==undefined?styles[p.shape]:fruitNames[p.fruit!]+' × '+p.count)
export function place(current:Placement[],selection:Selection,zone:number){
 if(selection.side!==sideZones.includes(zone)||!zones.includes(zone))return current
 if(selection.shape!==undefined&&!available(zone).includes(selection.shape))return current
 if(selection.fruit!==undefined&&(!fruits.includes(selection.fruit)||selection.side))return current
 const fruit=current.find(p=>p.zone===zone&&p.fruit!==undefined)
 if(selection.shape!==undefined&&fruit)return current
 const next:Placement=selection.shape!==undefined?{zone,shape:selection.shape}:{zone,fruit:selection.fruit,count:fruit&&fruit.fruit===selection.fruit?fruit.count:1}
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
   if(available(p.zone).includes(p.shape))normalized.push({zone:p.zone,shape:p.shape})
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

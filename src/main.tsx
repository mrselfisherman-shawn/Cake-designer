import {assemblyDuration} from './assembly'
import {FlowerPicker} from './FlowerPicker'
import {palette,pipingPalette,creamZones} from './store'
import {studio} from './surfaces'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import Scene from './Scene'
import {sideZones,topZones,available,capacity,place,placementName,zoneName,fruitNames,fruits,type Selection,styles,coverage,fillings,powders,toggleDecor,toggleExtra,mixFee,basePrice,spongeChoice,useCake,items,names,colors,price,ids,rows,key,fresh} from './store'
import './style.css'
const webgl=!!document.createElement('canvas').getContext('webgl2')
const steps=['选择尺寸','逐层搭配','奶油抹面','添加装饰','确认设计']
function Flat({open,guide=false}:{open:boolean,guide?:boolean}){
 const c=useCake(s=>s.cake)
 return <svg viewBox="0 0 480 460" xmlns="http://www.w3.org/2000/svg">
 <ellipse cx="240" cy="400" rx="170" ry="38" fill="#ddd"/>
 {guide&&<ellipse cx="240" cy="400" rx={c.size===6?106:141} ry={c.size===6?24:32} stroke="#c27436" fill="none" strokeWidth="3" strokeDasharray="10 7"/>}
 {!guide&&c.layers.map((v,i)=>v>=0&&<g key={i} transform={'translate(240 '+(365-i*(open?73:33))+')'}>
 <rect x="-130" width="260" height="34" fill={colors[v]}/><ellipse cy="34" rx="130" ry="25" fill={colors[v]}/><ellipse rx="130" ry="25" fill={colors[v]} stroke="#0002"/>
 {c.extras[i].map((id,j)=><circle key={id} cx={j*35-54} r="12" fill={colors[id]}/>)}</g>)}
 {!guide&&!open&&c.finish>=0&&<g fill={colors[c.tint]}><rect x="105" y="222" width="270" height="180" rx="28" opacity={c.finish===12?.5:1}/><ellipse cx="240" cy="222" rx="135" ry="34"/><text x="240" y="228" textAnchor="middle" fill="#633">{c.placements.map(placementName).join(' · ')}</text><text x="240" y="312" textAnchor="middle" fill="#633">{c.text}</text></g>}</svg>
}
class Safe extends React.Component<{children:React.ReactNode,open:boolean,guide:boolean}>{
 state={failed:!webgl}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<Flat open={this.props.open} guide={this.props.guide}/>:this.props.children}
}
function IngredientImage({id}:{id:number}){
 const version=ids(1).includes(id)?'?v=tip':''
 return <img className="ingredient" src={import.meta.env.BASE_URL+'ingredients/'+id+'.webp'+version} alt="" width="320" height="190"/>
}
function Swatches({value,select,compact=false}:{value:number,select:(id:number)=>void,compact?:boolean}){
 return <div className={compact?'swatches compact':'swatches'}>{(compact?pipingPalette:palette).map(([id,name,color])=>
  <button key={id} aria-label={name} aria-pressed={value===id} onClick={()=>select(id)}>
   <i style={{backgroundColor:color}}/>{!compact&&name}
  </button>)}</div>
}
function App(){
 const {cake:c,change:commit}=useCake()
 const [history,setHistory]=useState<{cake:typeof c,step:number,layer:number,side:boolean}[]>([])
 const [step,S]=useState(0),[layer,L]=useState(0),[open,O]=useState(true),[busy,B]=useState(false),[reset,R]=useState(0),[full,F]=useState(false),[msg,M]=useState(''),[detail,D]=useState(false)
 const [side,setSide]=useState(false)
 const [selection,setSelection]=useState<Selection>()

 const [active,setActive]=useState<number>()
 const [pipingTint,setPipingTint]=useState(13)
 const [recolor,setRecolor]=useState<number>()
 const selectedFruit=c.placements.find(p=>p.zone===active&&p.fruit===selection?.fruit&&p.fruit!==undefined)
 const [fold,foldTo]=useState(false)
 const timer=useRef(0),panel=useRef<HTMLElement>(null)
 const missing=c.layers.indexOf(-1),lines=rows(c),total=lines.reduce((a,v)=>a+v.cost,0)
 function save(show=false){try{localStorage.setItem(key,JSON.stringify(c));if(show)M('已保存到本机')}catch{M('无法保存，请检查浏览器存储设置')}}
 useEffect(()=>save(),[c])
 useEffect(()=>{const t=setTimeout(()=>M(''),2500);return ()=>clearTimeout(t)},[msg])
 useEffect(()=>{panel.current?.scrollTo(0,0);D(false)},[step,layer])
 function change(patch:Partial<typeof c>){
  const cake=useCake.getState().cake
  if(Object.entries(patch).every(([key,value])=>JSON.stringify(cake[key as keyof typeof c])===JSON.stringify(value)))return
  setHistory(previous=>[...previous.slice(-2),{cake,step,layer,side}])
  commit(patch)
 }
 function undo(){
  const last=history.at(-1)
  if(!last)return
  setHistory(previous=>previous.slice(0,-1))
  commit(last.cake)
  clearTimeout(timer.current)
  timer.current=0
  B(false);D(false);foldTo(false)
  setSelection(undefined);setActive(undefined);setRecolor(undefined)
  S(last.step);L(last.layer);setSide(last.side);O(last.step<2)
  M('已撤销上一步')
 }
 function resetDecorations(){
  change({placements:[],decor:[],text:'',pattern:0})
  setSelection(undefined);setActive(undefined);setRecolor(undefined)
  setPipingTint(13);O(false)
  M('已重置装饰，可撤销')
 }
 function go(s:number,i=0){
 clearTimeout(timer.current);timer.current=0;B(false);F(false)
 if(s>1&&missing>=0){M('请先选择'+names[missing]);s=1;i=missing}
 if(s>2&&c.finish<0){M('请先选择抹面');s=2}
 if(s===1&&i>0&&i%2===0&&c.layers[i]<0&&c.layers[0]>=0)
  commit({layers:spongeChoice(c.layers,i,c.layers[0])})
 setRecolor(undefined);setActive(undefined);setSelection(undefined);foldTo(false);S(s);L(i);O(s<2)
 }
 function apply(zone:number){
  if(!selection)return
  const placements=place(c.placements,selection,zone)
  if(placements===c.placements){M('请先移除这一圈的水果');return}
  change({placements})
  setActive(selection.fruit===undefined?undefined:zone)
 }
 function adjust(delta:number){
  if(!selectedFruit)return
  const limit=capacity(selectedFruit.zone,selectedFruit.fruit!,c.size)
  const count=Math.min(limit,Math.max(1,selectedFruit.count!+delta))
  if(count!==selectedFruit.count)change({placements:c.placements.map(p=>p===selectedFruit?{...p,count}:p)})
 }
 useEffect(()=>{
  const canvas=document.querySelector<HTMLCanvasElement>('main canvas')
  if(!canvas||!selectedFruit||step!==3||open)return
  const wheel=(event:WheelEvent)=>{
   event.preventDefault()
   event.stopImmediatePropagation()
   if(event.deltaY)adjust(event.deltaY<0?1:-1)
  }
  canvas.addEventListener('wheel',wheel,{capture:true,passive:false})
  return ()=>canvas.removeEventListener('wheel',wheel,true)
 },[selectedFruit,step,open,c.size])
 function choose(next:Selection){
  setRecolor(undefined);setActive(undefined);setSelection(next);O(false)
 }
 function assemble(){
 if(missing>=0)return go(1,missing)
 O(false);B(true)
 timer.current=window.setTimeout(()=>go(2),matchMedia('(prefers-reduced-motion: reduce)').matches?0:assemblyDuration*1000)
 }
 function select(g:number,id:number){
 if(g<2){change({layers:spongeChoice(c.layers,layer,id)});O(true)}
 else if(g===2){const extras=c.extras.slice(),a=extras[layer];extras[layer]=toggleExtra(a,id);change({extras});O(true)}
 else if(g===3){change({finish:id});O(false)}
 else if(g===4){change({tint:id});O(false)}
 else {change({decor:toggleDecor(c.decor,id)});O(false)}
 }
 function options(g:number,choices=ids(g)){
 return <div className="grid">{choices.map(id=>{
 const fee=g===0&&layer>0&&id!==c.layers[0]?mixFee(c.size):price[id]
 const on=g<2?c.layers[layer]===id:g===2?c.extras[layer].includes(id):g===3?c.finish===id:g===4?c.tint===id:c.decor.includes(id)
 return <button key={id} aria-pressed={on} onClick={()=>select(g,id)}>
  {g<=2?<IngredientImage id={id}/>:<i style={{backgroundColor:colors[id]}}/>}
  {items[id]}<small>{fee?'＋ ¥'+fee:'已含'}</small>
 </button>
 })}</div>
 }
 function download(url:string,ext:string){const a=document.createElement('a');a.href=url;a.download='DearLayers-'+c.id+'.'+ext;a.click()}
 function picture(){
 const el=document.querySelector('main canvas') as HTMLCanvasElement
 if(!el)return download('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(document.querySelector('main svg')!.outerHTML),'svg')
 const out=document.createElement('canvas');out.width=el.width;out.height=el.height
 const ctx=out.getContext('2d')!;ctx.drawImage(studio,0,0,out.width,out.height);ctx.drawImage(el,0,0)
 download(out.toDataURL(),'png')
 }
 const bill=<>{lines.map(l=><p className="line" key={l.label+l.value}><span>{l.label} · {l.value}</span><b>¥{l.cost}</b></p>)}<strong>预计合计　¥{total}</strong></>
 return <div className={full?'full':''}>
 <header><strong>Dear Layers <em>蒂蕾</em></strong><div><button onClick={()=>save(true)}>保存设计</button><button onClick={()=>{if(confirm('清空当前设计？')){go(0);commit(fresh());setHistory([]);setPipingTint(13);R(reset+1)}}}>重置</button></div></header>
 <section className={fold?"fold":""}>
 <nav>{steps.map((n,i)=><button key={n} aria-current={step===i} onClick={()=>go(i,i===1?Math.max(0,missing):0)}>0{i+1}　{n}</button>)}</nav>
 <main><Safe open={open} guide={step===0}><Scene guide={step===3&&selection&&!open?{selection,place:apply,active,blocked:c.placements.filter(p=>p.fruit!==undefined).map(p=>p.zone)}:undefined} open={open} pick={i=>go(1,i)} step={step} reset={reset} assembling={busy}/></Safe>
 {step===3&&selection&&!open&&<div className="placementHint">
  {selectedFruit?<><button aria-label="减少数量" disabled={selectedFruit.count===1} onClick={()=>adjust(-1)}>−</button>
   {fruitNames[selectedFruit.fruit!]} {selectedFruit.count} / {capacity(selectedFruit.zone,selectedFruit.fruit!,c.size)}
   <button aria-label="增加数量" disabled={selectedFruit.count===capacity(selectedFruit.zone,selectedFruit.fruit!,c.size)} onClick={()=>adjust(1)}>＋</button></>:selection.fruit!==undefined?'点选圆环，滚轮调数量':'点击虚线放置 '+styles[selection.shape!]}
  <button onClick={()=>setSelection(undefined)}>完成放置</button>
 </div>}
 <div className="controls">
  <button className="undo" aria-label="撤销上一步" title={'撤销上一步 · 可撤销 '+history.length+' 步'} disabled={!history.length} onClick={undo}>
   <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>
   </svg>
  </button>
  {step!==0&&c.layers.some(v=>v>=0)&&<button onClick={()=>busy?go(1,4):O(!open)}>{open?'合拢预览':'展开查看'}</button>}<button onClick={()=>R(reset+1)}>复位</button><button onClick={()=>F(!full)}>{full?'退出全屏':'全屏'}</button>
 </div>
 </main>
 <aside ref={panel}><button className="handle" onClick={()=>foldTo(!fold)}>{fold?"展开选项":"收起选项"}</button><small>STEP　0{step+1}　/　05</small><h2>{busy?'正在组装…':step===1?names[layer]:steps[step]}</h2>
 {busy?<button onClick={()=>go(1,4)}>返回修改</button>:step===0?<><p>选择圆形蛋糕的直径</p><div className="grid">{[6,8].map(v=><button key={v} aria-pressed={v===c.size} onClick={()=>change({size:v,placements:c.placements.map(p=>p.fruit===undefined?p:{...p,count:Math.min(p.count!,capacity(p.zone,p.fruit,v))})})}>{v} 英寸<small>¥{basePrice(v)}</small></button>)}</div><p>三片蛋糕胚 · 两层夹心</p><button onClick={()=>{change({layers:[0,3,0,3,0],extras:[[],[6],[],[6],[]]});go(1,1)}}>试搭草莓示例 →</button></>:step===1?<><div className="tabs">{names.map((n,i)=><button key={n} disabled={missing>=0&&i>missing} aria-label={n} aria-pressed={i===layer} onClick={()=>go(1,i)}>{i+1}</button>)}</div><h4>{layer%2?'奶油':'蛋糕胚'} · 单选</h4>{(layer===2||layer===4)&&<p>混搭费用整单只收一次。</p>}{options(layer%2)}{layer%2?<><h4>水果或奥利奥碎 · 最多一种</h4>{options(2,fillings)}<h4>果酱 · 可单独添加</h4>{options(2,[8])}</>:<button disabled={c.layers[layer]<0} onClick={()=>change({layers:spongeChoice(c.layers,layer,c.layers[layer],true)})}>所有蛋糕胚使用此口味</button>}</>:step===2?<><h4>抹面效果</h4>{options(3)}<h4>抹面颜色</h4><Swatches value={c.tint} select={id=>select(4,id)}/></>:step===3?<>
 <div className="decor-tools">
  <div className="tabs">{['顶部','侧面'].map((name,i)=><button key={i} aria-pressed={side===!!i} onClick={()=>{setSide(!!i);setActive(undefined);setSelection(undefined);O(false)}}>{name}</button>)}</div>
  <button disabled={!c.placements.length&&!c.decor.length&&!c.text} onClick={resetDecorations}>重置装饰</button>
 </div>
 <h4>奶油裱花</h4>{!side&&<small>先裱花，再放水果。已有水果的圆环不可裱花。</small>}
 {selection?.shape!==undefined&&<>
  <h4>裱花颜色</h4>
  <Swatches compact value={pipingTint} select={tint=>{setPipingTint(tint);setSelection({...selection,tint})}}/>
 </>}
 <FlowerPicker key={String(side)} side={side} value={selection?.shape??-1} select={shape=>choose({side,shape,tint:pipingTint})}/>
 {!side&&<><h4>水果与饼干</h4><div className="grid">{fruits.map(id=>
  <button key={id} aria-pressed={selection?.fruit===id} onClick={()=>choose({side:false,fruit:id})}>
   <IngredientImage id={id}/>{fruitNames[id]}<small>＋ ¥{price[id]}</small>
  </button>)}</div></>}
 {selection&&<details><summary>按编号放置</summary><div className="zones">
  {(selection.shape===undefined?topZones:creamZones(side)).filter(z=>selection.shape===undefined||available(z).includes(selection.shape)&&!c.placements.some(p=>p.zone===z&&p.fruit!==undefined)).map(z=>
   <button key={z} onClick={()=>apply(z)}>{zoneName(z)}</button>)}
 </div></details>}
 {c.placements.length>0&&<><h4>已放置</h4>{c.placements.map((p,i)=>
  <div key={p.zone+':'+p.fruit}>
   <div className="line"><span>{placementName(p)}</span>
    {p.shape!==undefined&&<button aria-expanded={recolor===p.zone} onClick={()=>setRecolor(recolor===p.zone?undefined:p.zone)}>改色</button>}
    <button onClick={()=>change({placements:c.placements.filter((_,j)=>i!==j)})}>移除</button>
   </div>
   {p.shape!==undefined&&recolor===p.zone&&<Swatches compact value={p.tint??13} select={tint=>change({placements:c.placements.map(q=>q===p?{...q,tint}:q)})}/>}
  </div>)}</>}
 {!side&&<>
 <h4>撒粉 · 最多一种</h4>{options(10)}
 {c.decor.some(v=>powders.includes(v))&&<div className="tabs">{coverage.map((label,i)=><button key={i} aria-pressed={c.pattern===i} onClick={()=>change({pattern:i})}>{label}</button>)}</div>}
 </>}<input placeholder="写下祝福" value={c.text} maxLength={16} onChange={e=>change({text:e.target.value})}/></>:<>{bill}<p>示意图与实物可能略有差异</p><button onClick={()=>download('data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({version:3,cake:c,lines,total},null,2)),'json')}>导出配置</button><button onClick={()=>window.print()}>打印制作单</button></>}
 </aside></section>
 {msg&&<output>{msg}</output>}{detail&&<article>{bill}<button onClick={()=>D(false)}>关闭</button></article>}
 <footer><button onClick={()=>D(!detail)}>预计 <b>¥{total}</b>　<small>示例明细 ⌃</small></button><div>{step>0&&<button onClick={()=>step===1&&layer?go(1,layer-1):go(step-1,step===2?4:0)}>上一步</button>}
 <button className="next" disabled={busy||step===1&&c.layers[layer]<0||step===2&&c.finish<0} onClick={()=>step===4?picture():step===1?layer===4?assemble():go(1,layer+1):go(step+1)}>{['开始设计',layer===4?'开始组装':'下一层','添加装饰','确认设计',open?'下载分层图':'下载成品图'][step]} →</button></div></footer>
 <div className="print"><h1>Dear Layers · 蛋糕制作单</h1>{c.id} · V1 · {new Date().toLocaleDateString()}<h3>按以下顺序从底向上组装，再抹面、装饰</h3>{bill}<p>示例报价。克重、温度、时间与过敏原信息待店内配方确认。</p><Flat open={true}/><Flat open={false}/></div>
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)

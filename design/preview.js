// Visual prototype only; prices and ingredients are illustrative.
const root = document.querySelector('.desktop');
const preview = root.querySelector('.preview');
const image = preview.querySelector('svg use');
const tag = preview.querySelector('.tag');
const heading = root.querySelector('.options h2');
const progress = root.querySelector('.options > small');
const names = ['底部蛋糕胚','第一层夹心','中间蛋糕胚','第二层夹心','顶部蛋糕胚'];
let layer = 1;
let expanded = true;
const selections = Array.from({length:5}, () => ({cream:'香草奶油', extras:['草莓']}));
const panel = root.querySelector('.options');
function renderLayer(){
  heading.textContent = names[layer];
  progress.textContent = `从底部向上 · 第 ${layer+1} / 5 层`;
  const filling = layer % 2 === 1;
  panel.querySelector('b').textContent = filling ? '奶油 · 必选 1 种' : '蛋糕胚 · 必选 1 种';
  const cards = panel.querySelectorAll('.choice');
  const labels = filling ? ['香草奶油','巧克力奶油'] : ['香草蛋糕胚','巧克力蛋糕胚'];
  cards.forEach((card,index) => {
    if(index < 2){const value=labels[index];card.innerHTML=`${selections[layer].cream===value?'✓ ':''}${value}<br><small>${index?'示例加价 ¥8':'已含基础价'}</small>`;card.classList.toggle('selected', selections[layer].cream===value);}
    else {card.classList.toggle('selected',selections[layer].extras.includes(card.dataset.value));card.hidden=!filling;}
  });
  panel.querySelectorAll('b')[1].hidden = !filling;
  panel.querySelector('p').hidden = !filling;
}
panel.querySelectorAll('.choice').forEach((card,index)=>{
  card.dataset.value=card.childNodes[0].textContent.replace('✓','').trim();
  card.tabIndex=0; card.setAttribute('role','button');
  const select=()=>{if(index<2){selections[layer].cream=(layer%2===1?['香草奶油','巧克力奶油']:['香草蛋糕胚','巧克力蛋糕胚'])[index];}else{const values=selections[layer].extras;const i=values.indexOf(card.dataset.value);i<0?values.push(card.dataset.value):values.splice(i,1);}renderLayer();};
  card.addEventListener('click',select);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});
});
preview.querySelectorAll('button').forEach((button,index)=>button.addEventListener('click',()=>{
  expanded=index===0;
  image.setAttribute('href', expanded?'#exploded':'#finished');
  tag.textContent=expanded?'内部结构 · 展开视图':'合拢示意 · 外观预览';
  preview.querySelector('svg path').style.display=expanded?'':'none';
  preview.querySelector('svg text').style.display=expanded?'':'none';
}));
const nav=root.querySelectorAll('footer button');
nav[0].addEventListener('click',()=>{layer=Math.max(0,layer-1);renderLayer();});
nav[1].addEventListener('click',()=>{layer=(layer+1)%5;renderLayer();});
preview.querySelector('svg').addEventListener('click',e=>{if(!expanded)return;const box=e.currentTarget.getBoundingClientRect();const y=(e.clientY-box.top)/box.height*340;layer=Math.max(0,Math.min(4,4-Math.round((y-38)/56)));renderLayer();});
renderLayer();

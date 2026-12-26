// 菜单、图鉴、工坊与统一输入。
const heroes=[
 ['流沙旅人',0,'自在','经典操作，无额外加成。','#a44d38'],
 ['逐风少女',0,'乘风','连续两次空翻落地，加速延长 0.5 秒。','#13958c'],
 ['沙海守卫',40,'迅起','每局第一次摔倒，起身时间缩短 60%。','#c37232'],
 ['拾光猫姬',90,'拾光','每拾取 10 枚金币，结算多得 1 枚，并额外加 10 分。','#c65278'],
 ['星幕祭司',150,'星幕','集齐一串金币时，护盾由 2 秒延长至 2.6 秒。','#7764ba']
]
let preview=0
try{
 const saved=Number(localStorage.sandHero)
 if(Number.isInteger(saved)&&heroes[saved]&&wallet>=heroes[saved][1])hero=saved
}catch{}
function dialog(m){
 $('roster').hidden=m!=='heroes'
 $('go').disabled=false
 mode=m;release();hud();$('closet').hidden=m!=='gear';$('panel').hidden=false;$('grid').hidden=m!=='book'
 $('title').textContent={heroes:'选择角色',book:'坐骑图鉴',paused:'已暂停',over:recordRun?'刷新纪录！':'沙尘暴追上了你'}[m]
 $('desc').textContent=m==='gear'||m==='heroes'?'':m==='book'?'贴地追上骑乘，跳跃跳过。轻点跳跃，按住连续空翻，松开收身。集齐一串金币获得护盾。空翻、换乘、下陡坡可提速。巨龟挡两次，其余挡一次。':m==='paused'?'空格或轻点跳跃，按住连续空翻，松开收身。摔倒后连点起身。':Math.floor(X/10)+' 米 · '+score()+' 分 · '+rushes+' 次狂飙 · 最高 ×'+peakGear+' · '+coins+' 金币'+(hero===3?'（另奖 '+extraCoins()+' 枚）':'')+' · '+flips+' 圈空翻 · 最高 '+peak+' 连击 · 骑乘 '+used.toString(2).replaceAll('0','').length+'/'+mounts.length+' · 累计 '+wallet+' 金币'
 $('go').textContent=m==='paused'?'继续冒险':m==='over'?'再来一局':'开始冒险'
}
const choices=heroes.map(([name,cost,skill,rule,color],i)=>{
 const b=document.createElement('button')
 b.style.borderTopColor=color
 b.onclick=()=>selectHero(i)
 $('picks').append(b)
 return b
})
function selectHero(i){
 preview=i
 const [name,cost,skill,rule]=heroes[i],locked=wallet<cost
 $('who').textContent=name
 $('rank').textContent='旅 人  /  0'+(i+1)
 $('talent').textContent=skill
 $('rule').textContent=rule
 $('progress').textContent='累计 '+wallet+' 金币 · '+(locked?'还差 '+(cost-wallet)+' 枚解锁':'达标自动解锁，不扣金币')
 choices.forEach((b,k)=>{
  b.className=k===i?'picked':''
  b.ariaPressed=String(k===i)
  b.innerHTML=heroes[k][0]+'<small>'+(k===hero?'已选用':wallet<heroes[k][1]?heroes[k][1]+' 金币':'可选')+'</small>'
 })
 $('go').disabled=locked
 $('go').textContent=locked?'尚未解锁':'选用并开始'
}
$('heroes').onclick=()=>{
 dialog('heroes');selectHero(hero)
}
function paintHero(){
 const ctx=c
 c=$('actor').getContext('2d');c.clearRect(0,0,520,370)
 c.lineJoin=c.lineCap='round'
 at(280,323,1.83,-.035+.025*sin(t*3))
 oval(0,3,77,'#39243955',null,0,7)
 girl(true,.14+.13*sin(t*3),false,preview)
 end();c=ctx
}
const cards=[]
function paintCard(i){
 const ctx=c
 c=cards[i].getContext('2d');c.clearRect(0,0,320,190);c.lineJoin=c.lineCap='round'
 if(i>=6)at(166,148,1.52);else at([194,137,184,158,211,160][i],[133,178,152,159,107,126][i],[1.54,1.32,.84,1.55,1.01,1.58][i]);beast(i);end();c=ctx
}
for(let i=0;i<mounts.length;i++){
 let el=document.createElement('div');el.innerHTML='<canvas width="320" height="190"></canvas>'+mounts[i][0]+'<small>'+mounts[i][1]+'</small>';$('grid').append(el)
 cards.push(el.firstChild);paintCard(i)
}
$('gear').onclick=()=>{
 dialog('gear');$('title').textContent='滑板工坊'
 $('desc').textContent='累计 '+wallet+' 金币 · 达标自动解锁，换装不消耗金币'
 let panel=$('closet');panel.replaceChildren()
 boards.forEach(([name,base,scarf,need],i)=>{
 let b=document.createElement('button');b.disabled=wallet<need
 b.innerHTML='<i style="background:linear-gradient(110deg,'+base+' 60%,'+scarf+' 60%)"></i>'+name+' · '+(i===chosen?'已装备':b.disabled?'还差 '+(need-wallet):'装备')
 b.onclick=()=>{chosen=i;try{localStorage.sandBoard=i}catch{}tone(520);$('gear').click()}
 panel.append(b)
 })
}
function resume(){mode='run';$('panel').hidden=true;hud()}
$('play').onclick=start;$('book').onclick=()=>dialog('book');$('pause').onclick=()=>dialog('paused')
$('go').onclick=()=>{
 if(mode==='heroes'){
  if(wallet<heroes[preview][1])return
  hero=preview
  try{localStorage.sandHero=hero}catch{}
 }
 mode==='paused'?resume():start()
}
$('home').onclick=()=>{mode='menu';X=0;$('panel').hidden=true;hud()}
screenCanvas.onpointerdown=e=>{e.preventDefault();press()}
onpointerup=onpointercancel=release
screenCanvas.oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
 if(mode==='heroes'){
  if(e.code==='Escape')$('home').click()
  else if(['ArrowLeft','ArrowRight'].includes(e.code)){
   selectHero((preview+(e.code==='ArrowLeft'?-1:1)+heroes.length)%heroes.length)
   choices[preview].focus?.()
  }else if(e.code==='Space'||e.code==='Enter'){
   if(e.target===$('home'))return
   if(choices.includes(e.target)&&e.target!==choices[preview])return
   if(!e.repeat)$('go').click()
  }else return
  e.preventDefault();return
 }
 if(mode==='menu'&&e.code==='KeyC'){$('heroes').click();return}
 if(mode==='menu'&&e.code==='Space'&&e.target?.tagName==='BUTTON')return
 if(e.repeat){if(e.code==='Space'||e.code==='ArrowUp')e.preventDefault();return}
 if(['KeyP','Escape'].includes(e.code)){if(mode==='run')dialog('paused');else if(mode==='paused')resume();else $('home').click()}
 if(['Space','ArrowUp'].includes(e.code)){e.preventDefault();if(mode==='run')press();else if(mode==='paused')resume();else start()}
}
onkeyup=e=>{if(['Space','ArrowUp'].includes(e.code))release()}
onblur=()=>{if(mode==='run'){dialog('paused');wind()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run'){dialog('paused');wind()}})
let lastCard=0,last=0,lastWind=0,clean=false
function frame(ms){
 let dt=min(.1,(ms-last)/1000);last=ms
 if(mode!=='paused'&&mode!=='over')t+=dt
 while(dt>0){let d=min(dt,1/120);tick(d);if(mode==='run'||mode==='menu'||mode==='heroes')updateTravelerAnim(traveler,d);dt-=d}
 if(ms-lastWind>90){wind();lastWind=ms}
 if(!clean||mode==='run'||mode==='menu')draw()
 if(mode==='heroes'&&ms-lastCard>32){lastCard=ms;paintHero()}
 if(mode==='book'&&ms-lastCard>55){lastCard=ms;cards.forEach((card,i)=>paintCard(i))}
 clean=mode==='paused'||mode==='over'||mode==='book'||mode==='gear'||mode==='heroes'
 requestAnimationFrame(frame)
}
hud();requestAnimationFrame(frame)

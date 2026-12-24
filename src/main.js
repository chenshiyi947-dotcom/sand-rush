// 菜单、图鉴、工坊与统一输入。
function dialog(m){
 mode=m;release();hud();$('closet').hidden=m!=='gear';$('panel').hidden=false;$('grid').hidden=m!=='book'
 $('title').textContent={book:'坐骑图鉴',paused:'已暂停',over:recordRun?'刷新纪录！':'沙尘暴追上了你'}[m]
 $('desc').textContent=m==='gear'?'':m==='book'?'贴地追上骑乘，跳跃跳过。轻点跳跃，按住连续空翻，松开收身。集齐一串金币获得两秒护盾。空翻、换乘、下陡坡可提速。巨龟挡两次，其余挡一次。':m==='paused'?'空格或轻点跳跃，按住连续空翻，松开收身。摔倒后连点起身。':Math.floor(X/10)+' 米 · '+score()+' 分 · '+rushes+' 次狂飙 · 最高 ×'+peakGear+' · '+coins+' 金币 · '+flips+' 圈空翻 · 最高 '+peak+' 连击 · 骑乘 '+used.toString(2).replaceAll('0','').length+'/'+mounts.length+' · 累计 '+wallet+' 金币'
 $('go').textContent=m==='paused'?'继续冒险':m==='over'?'再来一局':'开始冒险'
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
$('go').onclick=()=>mode==='paused'?resume():start()
$('home').onclick=()=>{mode='menu';X=0;$('panel').hidden=true;hud()}
screenCanvas.onpointerdown=e=>{e.preventDefault();press()}
onpointerup=onpointercancel=release
screenCanvas.oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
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
 while(dt>0){let d=min(dt,1/120);tick(d);if(mode==='run'||mode==='menu')updateTravelerAnim(traveler,d);dt-=d}
 if(ms-lastWind>90){wind();lastWind=ms}
 if(!clean||mode==='run'||mode==='menu')draw()
 if(mode==='book'&&ms-lastCard>55){lastCard=ms;cards.forEach((card,i)=>paintCard(i))}
 clean=mode==='paused'||mode==='over'||mode==='book'||mode==='gear'
 requestAnimationFrame(frame)
}
hud();requestAnimationFrame(frame)

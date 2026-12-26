// 游戏状态与地形
let X=0,h,v,held,rot,speed,gap,ride,timeLeft,objects,next,idx,hits,coins,flips,inv,msg,ttl,opening,stun,used
let air,boost,burst,spinAge,queued,gameTime,chain
const ground=x=>48*sin(x/262)+26*sin(x/156)+34*sin(x/694)
const scale=()=>min(H/790,W/910)
function hud(){
 $('actions').hidden=$('record').hidden=mode!=='menu'
 $('pause').hidden=$('status').hidden=mode!=='run'
 $('best').textContent='最远 '+best+' m'
}
const FOX=6,MOUSE=7,TURTLE=8,CHEETAH=9,SNAKE=10,BEETLE=11
const duration=i=>i===5?3.6:i===TURTLE?3.5:i===SNAKE?3:i>=FOX?3.2:2.96
let deck,lastMount,shellHits,doubleJump,glide,sprint,foxDash,foxReady,hint
function setRide(i){
 ride=i;timeLeft=i<0?0:duration(i)
 shellHits=i===TURTLE?2:1
 doubleJump=i===MOUSE;glide=i===BEETLE?1.2:0
 sprint=foxDash=foxReady=0
}
function drawMount(){
 if(!deck.length){
  deck=Array.from({length:mounts.length},(_,i)=>i)
  if(lastMount<0)deck.shift()
  for(let i=deck.length-1;i>0;i--){
   let j=Math.floor(Math.random()*(i+1))
   ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  if(lastMount<0)return lastMount=0
  if(deck.at(-1)===lastMount)deck.push(deck.shift())
 }
 return lastMount=deck.pop()
}
// 角色技能只在开局重置，换乘不影响技能状态。
let hero=0,quickUsed,skillText,skillTime
const extraCoins=()=>hero===3?Math.floor(coins/10):0
const shieldDuration=()=>hero===4?2.6:2
function flashSkill(text){
 skillText=text;skillTime=1.15
}
function start(){
 quickUsed=false;skillTime=0;skillText=''
 deck=[];lastMount=-1;hint=true;setRide(-1)
 gear=peakGear=1;shield=rushes=bonus=groups=notes=dive=fire=afterglow=slopeTime=rushTime=0;coinTime=-4;fx=[]
 X=h=v=rot=idx=hits=coins=flips=inv=ttl=stun=used=air=boost=burst=spinAge=queued=gameTime=chain=0
 stormX=-715;stormV=505;buried=tilt=landPulse=spinRate=pan=peak=shake=night=windTimer=0;zoom=1;goal=5000;recordRun=false
 held=false;gap=715;speed=560;next=1120;objects=[];opening=1.05;mode='run';$('panel').hidden=true;hud();tone(250)
}
function tell(s){msg=s;ttl=1.28}
// 速度档位与收集判定均使用世界坐标。可独立配置磁力范围。
// 每档为基础速度加成，物理步长上限 1/120 秒。
const tuning={attractRadius:82,stormCore:160,gearStep:.072}
let gear,shield,rushes,bonus,groups,fx,coinTime,notes,dive,fire,afterglow,slopeTime,peakGear,rushTime
function raiseSpeed(){
 gear=min(8,gear+1);peakGear=max(gear,peakGear)
}
function sprayFX(kind,x,y,n,txt=''){
 fx.push({kind,x,y,born:gameTime,n,txt,life:kind==='wave'?.74:.52})
}
function score(){return Math.floor(X/10)+coins*10+flips*60+bonus}
function mint(x,kind,count,span){
 let group={kind,total:count,taken:0,id:groups++}
 for(let j=0;j<count;j++){
 let f=j/(count-1),pos=x+span*f
 let height=kind==='low'?45+11*sin(f*2*pi):kind==='sky'?208+62*sin(f*2*pi):53+740*f*(1-f)
 objects.push({x:pos,y:height,coin:true,group})
 }}
function pickup(o){
 if(o.done)return
 o.done=true;coins++
 if(hero===3&&coins%10===0){
  bonus+=10;flashSkill('拾光 · 额外金币 +1')
 }
 notes=gameTime-coinTime>.49?0:min(11,notes+1);coinTime=gameTime
 let hz=586*2**(notes/12)
 tone(hz,.106);tone(hz*2,.042)
 sprayFX('coin',o.x,o.y,9,'+10')
 if(++o.group.taken===o.group.total){
 raiseSpeed();rushes++;shield=shieldDuration()
 if(hero===4)flashSkill('星幕 · 护盾 +0.6 秒')
 rushTime=1.36;bonus+=150;burst=.4
 tone(1568,.35);sprayFX('gold',X,h+36,25,'+150')
 }}
function spawn(){
 while(next<X+max(3400,(W/scale()+260)/.42)){
 const m=drawMount()
 const ratio=[.55,.43,.58,.48,.5,.56,.54,.49,.41,.58,.46,.52][m]
 objects.push({x:next*(1-ratio)+X*ratio,m,ratio,pace:0})
 let kind=[2,5,BEETLE].includes(m)?'sky':[0,4,TURTLE,CHEETAH].includes(m)?'low':'arc'
 if(idx>=6&&m===1)kind=idx%2?'arc':'low'
 if(kind==='low')mint(next+130,kind,7,465)
 else if(kind==='arc')mint(next+460,kind,9,802)
 else mint(next+535,kind,10,960)
 objects.push({x:next+861,rock:true})
 if(idx>=5)objects.push({x:next+1870,rock:true})
 next+=idx++<5?2230:2630+Math.random()*610
 }
 objects=objects.filter(o=>o.x>X-400&&!o.done)
}
function descent(dt,slope){
 let steep=h===0&&slope>.212&&stun<=0
 let falling=h>0&&v<-250&&Math.atan2(-v,speed)>.31
 if(steep){
 slopeTime+=dt
 if(slopeTime>=.28){raiseSpeed();slopeTime=-10}
 }else slopeTime=0
 if(steep||falling){
 dive+=dt
 fire=dive>.258?3:dive>.158?2:dive>.067?1:0
 afterglow=.115
 }else{
 dive=0;afterglow-=dt
 if(afterglow<=0||stun>0)fire=0
 }}
function contact(o){
 o.done=true
 if(shield>0||fire>0){
 let reward=shield>0?200:100
 bonus+=reward;sprayFX('rock',o.x,21,24,'+'+reward);burst=.36;tone(190)
 }else if(ride>=0){
 let prev=ride
 if(--shellHits>0){inv=.77;tell('岩甲巨龟 · 还可抵挡一次');return}
 setRide(-1);inv=.77;burst=.34
 sprayFX('rock',o.x,26,prev===3?32:14)
 tell(mounts[prev][0]+' · 挡下撞击');tone(206)
 }else{hits++;crash(true)}
}
const incline=x=>Math.atan((ground(x+3)-ground(x-3))/6)
const tau=2*Math.PI
let stormX,stormV,buried,tilt,landPulse,spinRate,zoom,pan,goal,peak,shake,night,windTimer,recordRun
function jump(){
 doubleJump=ride===MOUSE;glide=ride===BEETLE?1.2:0;sprint=0
 v=(ride===3?1205:ride===2?715:924)-speed*Math.sin(incline(X))*.39
 tilt=incline(X)
 air=rot=spinAge=queued=spinRate=0;tone(320)
}
function press(){
 if(mode!=='run')return
 if(opening>0){opening=.001;queued=.2;held=true;return}
 if(stun>0){stun=max(0,stun-.23);speed+=108
 if(stun===0){boost=.75;speed=max(speed,stormV+95);tell('重新出发！')}
 return}
 held=true
 if(ride===4||ride===5)return
 if(ride===MOUSE&&doubleJump&&h>0){
  doubleJump=false;v=650;spinRate=air=0
 }else if(ride===2&&h>0){v=715;tilt=0;spinRate=0;air=0;tone(400)}
 else if(h===0)jump()
 else if(v<0&&h<80)queued=.13
}
function release(){held=false}
function crash(long){
 gear=max(1,gear-3);dive=fire=0;stun=long?(X<12500?.44:.69):.42;inv=1.06;setRide(-1);chain=boost=rot=0;speed*=long?.4:.58
 if(hero===2&&!quickUsed){quickUsed=true;stun*=.4;flashSkill('迅起 · 恢复时间 −60%')}
 shake=.23;tell('连点起身！');tone(96,.23)
}
function flight(dt,delta){
 if(ride===4&&held){h=max(-65,h-820*dt);v=0;rot=0;return}
 if(ride===5){h=max(0,min(310,h+(held?405:-330)*dt));v=rot=0;tilt=0;return}
 if(h<0){sprayFX('wave',X,0,54);shake=.23;boost=.52;h=0;v=960;air=rot=spinAge=0;tone(270)}
 if(h===0&&v<=0){tilt=incline(X);return}
 const floating=ride===BEETLE&&v<0&&held&&glide>0
 if(floating)glide=max(0,glide-dt)
 const g=floating?1001:1820
 h+=delta+v*dt-g*dt*dt*.5;v-=g*dt;air+=dt
 if(h>425){v=min(v,0);h=425}
 // 估算与真实坡面相交的时间，决定是否还能完成下一圈
 let left=max(0,(v+Math.sqrt(max(0,v*v+2*g*h)))/g)
 for(let i=0;i<3;i++){
 let height=h+ground(X+speed*left)-ground(X)
 left=max(0,(v+Math.sqrt(max(0,v*v+2*g*height)))/g)
 }
 let face=incline(X+speed*left)
 tilt+=(face-tilt)*min(1,dt*(left<.25?16:4))
 if(held&&air>.155&&ride!==4&&ride!==BEETLE&&queued<=0){
 if(!spinRate&&left>.34){
 let count=min(3,max(1,Math.round(left/(ride===3?.39:ride===0?.42:.465))))
 spinRate=tau*count/max(.34,left-.022)
 }
 if(spinRate){
 let n=Math.floor(rot/tau),frac=rot/tau-n
 if(frac<.06&&left<.27){rot=n*tau;spinRate=0}
 else{rot+=spinRate*dt;spinAge+=dt}
 }
 }else if(rot>0){
 let target=Math.floor(rot/tau+.57)*tau
 rot+=Math.sign(target-rot)*min(Math.abs(target-rot),dt*16)
 spinRate=0
 }
 if(h>0)return
 let n=Math.round(rot/tau),error=Math.abs(tilt-rot+n*tau-incline(X))
 if(error>1.28){chain=0;if(ride>=0&&error<2.35){setRide(-1);inv=.72;tell('坐骑缓冲了落地冲击')}else crash(false)}
 else if(n){
 flips+=n;chain++;peak=max(peak,chain);raiseSpeed();sprayFX('gold',X,0,17)
 boost=.52+.24*n+min(.45,chain*.09);speed+=76;burst=.38
 if(hero===1&&chain%2===0){boost+=.5;flashSkill('乘风 · 加速 +0.5 秒')}
 tell((n===1?'漂亮落地':n+' 圈空翻')+(chain>1?'  ·  '+chain+' 连击':'  ·  加速！'));tone(810)
 }else chain=0
 if(ride===FOX&&error<=1.28&&air>.12&&foxReady<=0){foxDash=.45;foxReady=.8;burst=.35}
 rot=h=v=air=spinAge=spinRate=0;tilt=incline(X);landPulse=.19
 if(queued>0&&stun<=0)jump()
}
function tick(dt){
 if(mode!=='run')return
 spawn()
 if(opening>0){opening-=dt;if(opening<=0){tell('轻点起跳 · 按住空翻 · 松开收身');tone(410);if(queued>0)jump()}return}
 skillTime-=dt;gameTime+=dt;shield-=dt;rushTime-=dt;fx=fx.filter(f=>gameTime-f.born<f.life);inv-=dt;ttl-=dt;stun-=dt;timeLeft-=dt;burst-=dt;boost-=dt;queued-=dt
 landPulse-=dt;shake-=dt;windTimer-=dt
 if(timeLeft<=0&&ride>=0){setRide(-1);if(h>0){v=min(v,0);air=0}}
 let cruise=min(892,560+X/126),slope=incline(X)
 descent(dt,slope)
 foxReady-=dt;foxDash-=dt
 sprint=ride===CHEETAH&&h===0?min(1.5,sprint+dt):0
 let target=cruise*(ride===TURTLE?.95:1)*(1+tuning.gearStep*(gear-1))+fire*36+(ride===0?126:0)+(boost>0?175:0)+(h===0?Math.sin(slope)*170:0)
 target+=sprint*120+(foxDash>0?150:0)
 speed+=((stun>0?165:target)-speed)*dt*(stun>0?5:h>0?1.75:3.6)
 let old=X;X+=speed*dt
 flight(dt,ground(X)-ground(old))
 // 风墙有自己的位置、速度和惯性，失速后距离自然缩短
 const chase=cruise-35+min(518,gameTime*5.9)+max(0,gap-740)*.56+max(0,gear-3)*19
 stormV+=(chase-stormV)*dt*1.8
 stormX+=stormV*dt;gap=X-stormX
 if(gap<220&&windTimer<=0){windTimer=.8;tone(135,.21)}
 buried=min(1,max(0,-gap/tuning.stormCore))
 zoom+=(1-min(.155,max(0,speed-555)*.00028+max(0,h)*.00018)-zoom)*dt*4
 pan+=((max(0,h-122)*.32)-pan)*dt*7
 night=(1-Math.cos(X/3700))*.5
 if(X>=goal){tell(goal/10+' 米  ·  '+(night>.5?'星夜古城':'日落沙海'));goal+=5000;tone(610)}
 for(let o of objects){
 if(o.m!=null){o.pace=speed*o.ratio;o.x+=dt*o.pace}
 let dx=o.x-X
 if(o.coin){
 let dy=o.y-h-40
 if(Math.hypot(dx,dy)<(ride===SNAKE?135:tuning.attractRadius)||Math.abs(dx)<29&&Math.abs(dy)<50)pickup(o)
 }
 if(o.m!=null&&!o.skipped){
  if(hint&&dx>38&&dx<340){hint=false;tell('贴地骑乘 · 跳跃跳过')}
  if(dx>=38||dx<=-55)continue
  // 首次接触即确定选择。跳过的伙伴继续奔跑，落地后不会再吸附。
  if(h!==0||rot!==0||stun>0){o.skipped=true;continue}
  raiseSpeed();setRide(o.m);used|=1<<ride;rot=0;o.done=true;speed+=40;burst=.35;tell(mounts[ride].join(' · '));tone(520)}
 if(o.rock&&Math.abs(dx)<36&&h<40&&h>-28&&inv<=0){
 contact(o)
 }}
 if(gap<=-tuning.stormCore){
 recordRun=Math.floor(X/10)>best;best=max(best,Math.floor(X/10));wallet+=coins+extraCoins()
 try{localStorage.sandRushBest=best;localStorage.sandGold=wallet}catch{}
 dialog('over')
 }
}

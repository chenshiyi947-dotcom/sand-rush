const fs=require('fs'),assert=require('assert')
let src=fs.readFileSync(fs.existsSync('dist/index.html')?'dist/index.html':'index.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(src)
let seed=101;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
eval(src.slice(src.indexOf('let X=0'),src.indexOf('function wall('))+`
function $(id){return {}}
let wallet=0,mode,sound=false,best=0,localStorage={},mounts=Array(12).fill(['a']),W=1000,H=600
function hud(){} function tone(){} function dialog(m){mode=m}
const {min,max,sin}=Math,pi=Math.PI
function run(n){for(let i=0;i<n*120;i++)tick(1/120)}
start();run(100);console.log('idle',X,used,mode);assert(used&1);assert.equal(mode,'over')
start();run(1.1);press();run(1);assert.equal(flips,2);release()
for(let i=0;i<6;i++){
 start();run(1.4);ride=i;timeLeft=3;press();run(.32);console.log(i,h,speed);assert([speed>310,h>0,h>0,h>180,h<0,h>0][i]);release()
}
start();run(1.4);ride=1;timeLeft=2;objects=[{x:X,rock:true}];run(.1);assert(!hits)
start();run(1.1);press();run(.10);assert(h>0&&rot===0);release();run(1);assert.equal(flips,0)
start();run(1.1);ride=3;timeLeft=3;press();run(1.4);assert.equal(flips,3)
start();run(1.2);let rider=objects.find(o=>o.m===0),initial=rider.x
run(.2);assert(rider.x>initial&&rider.pace>0&&rider.pace<speed)
mode='paused';let frozen=X;run(1);assert.equal(X,frozen)
start();assert.equal(X,0);assert.equal(used,0)
run(2.65);press();run(1.1);assert.equal(flips,2);assert.equal(ride,-1);assert.equal(used,0)
// 首轮角蜥开场，之后逐轮不重样，轮与轮之间也不能连出同一只。
start();let previous=-1
for(let round=0;round<100;round++){
 let picks=new Set()
 for(let i=0;i<12;i++){
  let m=drawMount()
  if(!round&&!i)assert.equal(m,0)
  assert.notEqual(m,previous);previous=m;picks.add(m)
 }
 assert.equal(picks.size,12)
}
function isolate(i){
 start();opening=0;next=50000;setRide(i)
}
function encounter(m){
 let o={x:X+12,m,ratio:.5}
 objects.push(o);tick(1/120);return o
}
for(let i=0;i<12;i++){
 isolate(-1);assert(encounter(i).done);assert.equal(ride,i)
 assert.equal(used,1<<i);assert.equal(gear,2)
}
for(let i of [-1,0,2,4,5]){
 isolate(i);h=i===4?-40:1;v=-4;held=i===4||i===5
 if(i===5)h=60
 let o=encounter(1);assert(o.skipped);release();run(.18)
 assert.equal(used,0);assert.equal(ride,i);assert.equal(gear,1)
}
isolate(-1);stun=.25;assert(encounter(0).skipped)
isolate(-1);press();release();assert(encounter(3).skipped);run(1.3)
assert.equal(ride,-1);assert(encounter(7).done);assert.equal(ride,MOUSE)
press();release();run(.2);press();release();assert.equal(v,650)
run(.05);let vy2=v;press();assert.equal(v,vy2)
isolate(TURTLE);shield=1;contact({x:X});assert.equal(shellHits,2)
shield=0;contact({x:X});assert.equal(ride,TURTLE);assert.equal(shellHits,1)
inv=0;contact({x:X});assert.equal(ride,-1)
isolate(CHEETAH);run(1.6);assert.equal(sprint,1.5);press();assert.equal(sprint,0)
isolate(FOX);press();release();run(1.2);assert(foxDash>0)
setRide(0);assert.equal(foxDash,0)
for(let i of [-1,SNAKE]){
 isolate(i);objects.push({x:120,y:40,coin:true,group:{taken:0,total:3}})
 tick(1/120);assert.equal(coins,i===SNAKE?1:0)
}
isolate(BEETLE);held=true;h=210;v=-20;flight(.1,0)
assert(Math.abs(v+120.1)<.001);assert.equal(rot,0)
release();flight(.1,0);assert(Math.abs(v+302.1)<.001)
for(let i=6;i<12;i++){isolate(i);timeLeft=.001;tick(.01);assert.equal(ride,-1)}
start();run(1.3);let before=gap;crash(true);run(.4);assert(gap<before-65)
let stopped=stormX;mode='paused';run(1);assert.equal(stopped,stormX)
start();run(1.3);let g0=gap;boost=1;run(.66);assert(gap>g0)
stormX=X+5;gap=-5;run(.23);assert.equal(mode,'run');assert(gap>0)
start();run(1.3);stormX=X+170;run(.03);assert.equal(mode,'over')
let earned=wallet;run(.5);assert.equal(earned,wallet)
start();run(1.25);press();run(.24);let altitude=h-ground(X),vy=v
run(.1);assert(Math.abs(h-ground(X)-altitude-vy*.1+9.1)<.0001)
for(let frame of [30,60,120]){
 start();run(1.1);press()
 for(let j=0;j<frame;j++)for(let k=0;k<120/frame;k++)tick(1/120)
 assert.equal(flips,2);assert.equal(stun>0,false)
}
// 三条相互独立的金币串，最后一枚只允许结算一次
start();opening=0;objects=[];mint(0,'low',7,600);mint(900,'arc',9,800);mint(2200,'sky',10,900)
for(let i=0;i<6;i++)pickup(objects[i])
pickup(objects[7]);assert.equal(rushes,0)
pickup(objects[6]);pickup(objects[6]);assert.equal(rushes,1);assert.equal(gear,2)
assert.equal(shield,2);assert.equal(coins,8)
ride=3;contact({x:X});assert.equal(ride,3);assert.equal(bonus,350)
for(let i=0;i<15;i++)raiseSpeed()
assert.equal(gear,8)
shield=0;fire=0;contact({x:X});assert.equal(ride,-1);assert(stun<=0)
contact({x:X});assert(stun>0);let oldSpeed=speed;press();press();assert(stun<=0&&speed>oldSpeed)
start();run(1.2);objects=[];next=50000;shield=2;run(2.02);assert(shield<=0)
start();opening=0;h=200;v=-800
for(let i=1;i<=3;i++){for(let step=0;step<12;step++)descent(1/120,0);assert.equal(fire,i)}
contact({x:X});assert(stun<=0);assert.equal(bonus,100)
h=.5;rot=pi;tilt=incline(X);flight(1/120,0);assert(stun>0)
start();opening=0;let prior=gear
for(let j=0;j<50;j++)descent(1/120,.3)
assert.equal(gear,prior+1)
start();run(1.18);stormX=X+30;gap=-30;crash(true);press();press();run(.5)
assert(mode==='run'&&gap>0)
// 使用相同的动作对比各角色；技能状态不随换乘重置。
function landFlip(){
 h=.1;v=-200;rot=tau;tilt=incline(X);flight(1/120,0)
}
for(hero=0;hero<5;hero++){
 isolate(-1);landFlip();assert.equal(skillTime,0)
 setRide(0);landFlip();assert.equal(chain,2)
 assert(Math.abs(boost-(.94+(hero===1?.5:0)))<1e-6)
 isolate(-1);crash(true);assert(Math.abs(stun-(hero===2?.176:.44))<1e-6)
 setRide(1);crash(true);assert.equal(stun,.44)
 isolate(-1);assert(!quickUsed);let priorWallet=wallet
 mint(100,'low',10,450)
 for(let o of objects)pickup(o)
 assert.equal(shield,hero===4?2.6:2)
 assert.equal(bonus,hero===3?160:150)
 stormX=300;run(.02);assert.equal(wallet-priorWallet,hero===3?11:10)
 run(.2);assert.equal(wallet-priorWallet,hero===3?11:10)
}
hero=0;start();assert.equal(skillTime,0)
console.log('Hero powers and settlement OK')
console.log('Gameplay, collectible, storm, flame and recovery checks passed')
`)

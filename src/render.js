// 风墙和粒子使用世界坐标换算后的屏幕位置。
function wall(px,k){
 // 将远处距离压缩到画面边缘，接近时风墙与碰撞线重合
 let d=px*.92,r=min(H*.16,W*.23),front=px-d*Math.tanh(gap*k/d)+buried*r*.51
 let edge=y=>front-r*.42*Math.abs(y/H-.71)+r*.075*sin(6*t+y/r*2)
 for(let layer=0;layer<4;layer++){
 let p=new Path2D();p.moveTo(-4,-10)
 for(let y=-10;y<H+18;y+=9)p.lineTo(edge(y)-r*(layer*.22-.09),y)
 p.lineTo(-4,H+20);paint(p,['#fea44555','#d59253','#a9513d','#593140'][layer])
 for(let i=-1;i<=Math.ceil(H/r*1.7)+1;i++){
 let y=i*r*.6+r*.08*sin(i*6+t*(2+layer*.64)),size=r*(.61+.105*sin(t*3.8+i*87+layer))
 let x=edge(y)-r*(.42+layer*.24)
 oval(x,y,size,['#ffd17c55','#d1864d','#a95340','#613742'][layer])
 at(x,y,size/100,-t*(.83+layer*.38)+i)
 path('M-65 20Q-32 95 44 48Q86 10 44 -22Q66 10 29 33Q-17 58 -65 20',layer<2?'#ffe18a77':'#e4944c69',null);end()
 }}
 for(let i=0;i<24;i++){
 let y=wrap(i*107-t*(94+i%5*31),H),x=edge(y)
 at(x-16*k,y,k*(.6+i%4*.13),-.32-.15*sin(i+t))
 line('M-97 12C-58 15 29 1 56 -19Q80 -37 59 -41','#ffe5af77',1.4);end()}
 for(let i=0;i<115;i++){
 let y=wrap(i*193-t*(28+i%5*13),H),a=wrap(i*.618+t*1.3,1)
 oval(edge(y)+(a-.61)*r*2,y,(1-a)*k*(i%13+1),i%4?'#ffde8bb3':'#81303499',null,0,1.6)}
 if(gap<260){
 c.save();c.globalAlpha=min(.31,(260-gap)*.001);c.fillStyle='#552c37';c.fillRect(0,0,W,H);c.restore()
 let haze=c.createRadialGradient(0,H*.57,0,0,H*.57,W*(.79+.06*sin(t*8)))
 haze.addColorStop(0,'#812736ab');haze.addColorStop(1,'#ff851000')
 c.save();c.globalAlpha=min(.86,(260-gap)/320);c.fillStyle=haze;c.fillRect(0,0,W,H);c.restore()
 }
}
function coinArt(o){
 const a=t*4.25+o.x*.004
 at(0,-o.y+3*sin(a));glow(0,0,27,'#f2c14e99')
 c.scale(.24+.76*Math.abs(cos(a)),1)
 const d='M-6 -16H6L16 -6V6L6 16H-6L-16 6V-6Z'
 at(-2,1);path(d,'#925234','#794332',1);end()
 path(d,metal(-15,15),'#f2c14e',1.6)
 at(0,0,.78);path(d,grad(-13,14,'#af6231','#f2c14e','#b47837'),'#77472d',1.3);end()
 sunmark(0,0,10.8,9,'#975832');sunmark(.6,-1,10,9,'#ffe4a3')
 line('M-14 -6L-5 -14H5','#fff1cd',1.6)
 end()
}
function effects(px,py,k,base){
 for(let f of fx){
 let a=(gameTime-f.born)/f.life,x=px+(f.x-X)*k,y=base(x)-f.y*k
 if(a>=1)continue
 at(x,y,k);c.globalAlpha=1-a
 if(f.kind==='coin'||f.kind==='gold'){
 let p=new Path2D();p.arc(0,0,12+a*51,0,tau);paint(p,null,ivory,2.7)}
 for(let i=0;i<f.n;i++){
 let u=i*2.39996,reach=f.kind==='wave'?250:68,dist=reach*(.34+.66*(i%9)/8)*a
 let xx=cos(u)*dist,yy=sin(u)*dist-a*103+85*a*a
 if(f.kind==='wave')yy=-Math.abs(sin(u))*dist+67*a*a
 at(xx,yy,1,u+7*a)
 if(f.kind==='wave')oval(0,0,4+i%11,i%2?'#f2ce91cc':'#c48963bb',null,0,3+i%5)
 else path('M-2 0L1 -6L3 1L-2 3Z',i%3?ivory:gold,null)
 end()}
 if(f.txt)label(f.txt,0,-33-73*a,18,ivory,ink,2)
 end()}
}
function flame(x,y,k){
 const colors=['','#dfa144','#a93832','#45a8a9']
 at(x,y,k)
 let len=50+fire*43
 for(let j=0;j<3;j++){
 let tail=len*(1-j*.23)+sin(t*29+j)*18
 let dy=sin(t*23+j)*12,wide=10+fire*3-j*4
 let p=new Path2D()
 p.moveTo(4,-wide);p.bezierCurveTo(-50,-wide*2,-tail*.64,dy,-tail,dy-12)
 p.bezierCurveTo(-tail*.69,dy+6,-37,wide*1.6,4,wide)
 paint(p,j===0?colors[fire]:j===1?'#ffdc93cc':'#fff2d0')
 }
 end()
}
function aura(px,y,k){
 if(shield<=0)return
 at(px,y,k)
 let r=79+3*sin(t*9)
 let g=c.createRadialGradient(0,0,25,0,0,r)
 g.addColorStop(0,'#ffd58400');g.addColorStop(.84,'#f2c14e29');g.addColorStop(1,'#f2c14eab')
 oval(0,0,r,g,'#ffe7ae',1.5)
 let arc=new Path2D();arc.arc(0,0,r+6,-pi/2,-pi/2+2*pi*shield/shieldDuration())
 paint(arc,null,gold,4)
 for(let i=0;i<5;i++)sunmark(r*cos(t*3+i*tau/5),r*sin(t*3+i*tau/5),6,4,cream)
 end()
}
function instruments(){
 let small=W<735,sz=min(1.1,max(.65,W/1020)),y=small?(W<375?94:79):H*.04+22
 at(W/2,y,sz)
 path('M-131 0L-114 -19H114L131 0L114 19H-114Z','#262337db','#ddb776',1.1)
 for(let i=0;i<8;i++){
 at(-72+i*23,0)
 path('M-12 9L-5 -9H13L6 9Z',i<gear?grad(-9,9,ivory,i===7?jade:brass):'#605367',null)
 end()}
 label('×'+gear,-102,0,20,ivory,null)
 end()
 let risk=max(0,min(1,1-gap/590))
 if(gap<800){
 at(W*.04+(small?43:58),H*.04+57,small?.72:1)
 c.globalAlpha=gap>590?.38:.74+.26*cos(t*(5+risk*10))
 let color="rgb("+Math.round(174-risk*23)+","+Math.round(113-risk*70)+","+Math.round(47+risk*9)+")"
 path('M-57 0L-47 -14H43L58 0L44 14H-47Z',color,ivory,1.1)
 line('M-43 -4H-28Q-23 -9 -29 -10M-45 0H-25M-41 4H-31Q-26 10 -33 10',cream,1.6)
 label(gap>0?Math.ceil(gap/10)+' m':'脱险！',10,0,14,ivory,null);end()
 }
 let yy=max(small?(H<450?110:137):79,H*.185)
 if(rushTime>0){
 let z=min(1,W/440)*(1+.08*sin(rushTime*9))
 at(W/2,yy,z)
 glow(0,0,125,'#eeb95099');label('鎏 金 狂 飙',0,0,30,ivory,ink,5)
 label('G O L D   R U S H',0,31,13,gold,ink,3)
 sunmark(-125,0,14,8,ivory);sunmark(125,0,14,8,ivory);end()
 }else if(stun>0||gap<145)label(stun>0?'连点起身！':'风墙逼近 · 空翻加速',W/2,yy,min(24,W/19),cream,wine,5)
 else if(ttl>0)label(msg,W/2,yy,min(21,W/19),cream,ink,3)
 if(skillTime>0)label(skillText,W/2,yy+(rushTime>0?59:31),min(17,W/23),'#ffe49b',ink,4)
}
// 场景、实体、风墙、界面依次合成。
function draw(){
 if(['menu','book','gear','heroes'].includes(mode)){menu();return}
 sky(X)
 if(night>.01){
 c.save();c.globalAlpha=night*.76;c.fillStyle=grad(0,H,'#252338','#393758','#633854');c.fillRect(0,0,W,H)
 c.globalAlpha=night
 let u=min(H,W*1.36);glow(W*.708,H*.345,u*.2,'#acc4cd88');oval(W*.708,H*.345,u*.084,'#fffed9')
 for(let i=0;i<115;i++){let x=wrap(i*138.77-X*.01,W),y=wrap(i*i*3.53,H*.43)
 oval(x,y,1+.7*sin(i*64+t*3),'#fffbea')}
 c.restore()
 }
 const k=scale()*zoom,px=min(W*.268,420*k),py=H*.697+min(1,max(0,1-gap/250))*sin(t*58)*2+ground(X)*k*.33+pan*k+max(0,shake)*sin(t*94)*19,base=x=>py+(ground((x-px)/k+X)-ground(X))*k
 const slope=x=>Math.atan((ground(x+4)-ground(x-4))/8)
 for(let i=Math.floor(X/1280);i<(X+W/k)/1280+2;i++){
 let x=px+(i*1280-X-265)*k;palm(x,base(x),k*1.13);palm(x-54*k,base(x-54*k),k*.7)}
 sand(base)
 if(night>.01){c.save();c.globalAlpha=night*.46;c.fillStyle=grad(H*.52,H,'#4e405b00','#392d55');c.fillRect(0,0,W,H);c.restore()}
 if(X<700){at(px-(X+25)*k,base(px-(X+25)*k),k,.23);tent();end()}
 for(let o of objects){
 let x=px+(o.x-X)*k;if(x>W+220*k||x<-130*k||o.done)continue
 if(o.m!=null){
 let leap=0
 for(let r of objects)if(r.rock&&Math.abs(o.x-r.x)<110)leap=66*(1-((o.x-r.x)/110)**2)
 runner(o.m,x,base(x)-leap*k,k,slope(o.x));continue}
 at(x,base(x),k)
 if(o.coin)coinArt(o)
 else if(o.rock){oval(0,0,43,'#92372770',null,0,7)
 path('M-34 2L-19 -35L2 -50L22 -34L36 2Z','#512b44')
 path('M-19 -35L2 -50L22 -34L8 -36L-10 -11Z','#a46755',null)
 path('M-31 -2L-20 -33L-10 -12L-16 -2Z','#99425a',null)
 path('M2 -50L23 -34L34 -4L13 -31Z','#d7a26a',null)}
 end()}
 effects(px,py,k,base)
 if(opening>.35){label(opening>.79?'Z z z':'沙尘暴来了！',px,py-145*k,22)}
 else{
 oval(px,py,44*k,'#7d2d3866',null,0,5*k)
 if(h<8)spray(px,py,k,30)
 if(boost>0||ride===0||foxDash>0||sprint>1)for(let i=0;i<18;i++){
 let a=wrap(t*2.3+i*.137,1)
 oval(px-k*(90+a*200),py-h*k-k*(5+i*29%98),k*(12+32*a),'#fffadb9c',null,0,1.4)}
 let lift=ride===2||ride===5?15:0
 if(fire>0)flame(px-30*k,py-(h+22)*k,k)
 aura(px,py-(h+48)*k,k)
 let angle=(h>0?tilt:slope(X))+(stun>0?stun*14:0)
 at(px,py-(h+lift)*k,k,angle)
 let pivot=ride>=0?50:37
 c.translate(0,-pivot);c.rotate(-rot);c.translate(0,pivot)
 if(ride>=0){
 beast(ride,true,angle)
 let seat=[-34,-88+models[1].bob,-32,-36,-52,models[5].grid[12][6][1],-44,-41,-52,-45,-32,-48][ride]
 c.translate(ride===4?15:-6,seat)
 }
 if(inv>0&&sin(t*32)<0)c.globalAlpha=.55
 at(0,0,.55);girl(ride<0,min(1,max(0,landPulse*5)+Math.abs(sin(rot*.5))*.91),true);end();end()
 if(h<0||ride===4){
 let dune=new Path2D();dune.moveTo(px-255*k,base(px-255*k))
 for(let i=-255;i<=120;i+=4)dune.lineTo(px+i*k,base(px+i*k)-2*k*sin(t*13+i*.1))
 dune.lineTo(px+120*k,py+130*k);dune.lineTo(px-255*k,py+130*k)
 paint(dune,grad(py-15*k,py+130*k,'#e6b771','#d29962aa','#b07b5500'))
 spray(px+64*k,py,k*1.46,31)
 }
 if(rot>=2*pi)label('×'+Math.floor(rot/(2*pi)),px+62*k,py-(h+73)*k,24,gold)
 if(burst>0)for(let i=0;i<16;i++){let a=i*2.4,r=(.5-burst)*225*k;oval(px+cos(a)*r,py-(h+50)*k+sin(a)*r,burst*8,cream)}
 }
 wall(px,k)
 const info=Math.floor(X/10)+' m　✧ '+coins+'　'+score()+' 分'
 if($('status').textContent!==info)$('status').textContent=info
 instruments()
 if(ride>=0){
 let w=min(W*.52,248),y=H*.902
 label(mounts[ride].join(' · '),W/2,y,min(20,W/20))
 c.fillStyle='#58253799';c.fillRect((W-w)/2,y+16,w,5)
 c.fillStyle='#fff4a4';c.fillRect((W-w)/2,y+16,w*max(0,timeLeft)/duration(ride),5)
 }
}

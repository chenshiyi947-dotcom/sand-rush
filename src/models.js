// 材质库。一次生成可平铺纹理，绘制时复用。
const brass='#c59151',ivory='#f4dcad',jade='#419891',wine='#932e36',dusk='#343044'
function material(kind){
 const tile=document.createElement('canvas');tile.width=tile.height=64
 const b=tile.getContext('2d')
 let seed=219,random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<64;j+=2){
 b.strokeStyle='#ffe5af42';b.lineWidth=.55
 if(kind==='linen'){
 b.stroke(new Path2D('M0 '+j+'h64 M'+j+' 0v64'))
 }else if(kind==='scale'&&j%8===0){
 for(let i=-8;i<72;i+=8){let x=i+j%16/2
 b.stroke(new Path2D('M'+x+' '+j+'q4 7 8 0'))}
 }else if(kind==='fur'){
 for(let i=0;i<8;i++)b.stroke(new Path2D('M'+random()*64+' '+j+'l-3 2'))
 }else if(kind==='sand'){
 for(let i=0;i<16;i++){b.fillStyle=random()<.5?'#412c4221':'#ffedbf35';b.fillRect(random()*64,random()*64,random()*2,.8)}
 }else if(kind==='metal'){
 b.strokeStyle='#f6d99a1c';b.stroke(new Path2D('M0 '+j+'l64 -8'))
 }}
 return c.createPattern(tile,'repeat')
}
const mats={}
for(const key of ['linen','scale','fur','sand','metal'])mats[key]=material(key)
function surface(d,f,texture,w=1.8){
 path(d,f,ink,w)
 if(texture)path(d,mats[texture],null)
}
function line(d,color=ivory,w=1){path(d,null,color,w)}
function metal(a,b){return grad(a,b,'#91643e','#ffe3a2','#bd8546','#755036','#e8b66f')}
function armor(a,b){return grad(a,b,'#edbc77','#487072','#24263a','#473945','#ac7843')}
function lens(x,y,s,angle=0,color=jade){
 at(x,y,s,angle);path('M-6 0Q-2 -8 6 -1Q2 7 -6 0Z',color,brass,.9)
 line('M-3 -1L0 -2',cream,.9);end()
}
function sunmark(x,y,r,n=8,color=ivory){
 at(x,y,r)
 let p=new Path2D()
 for(let j=0;j<=2*n;j++){let a=j*pi/n,d=j%2?.49:1;p.lineTo(d*cos(a),d*sin(a))}
 paint(p,color);end()
}
function segment(a,b,w,z,color,edge=ink){
 let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
 at(a[0],a[1],1,Math.atan2(dy,dx))
 path('M0 '+(-w)+' Q'+l*.44+' '+(-w*.93)+' '+l+' '+(-z)+' q'+z*1.6+' '+z+' 0 '+2*z+' Q'+l*.53+' '+w*.7+' 0 '+w+' q'+(-w*1.4)+' '+(-w)+' 0 '+(-2*w),color,edge,1)
 line('M0 '+(-w*.78)+' L'+l+' '+(-z*.72),'#f9d79499',.85);end()
}
function rim(d,width=1.5){
 c.save();c.shadowColor='#ffcb7ca8';c.shadowBlur=3;c.shadowOffsetX=1;c.shadowOffsetY=-1
 line(d,'#ffe1a5',width);end()
}
// 旅人。十二段围巾由弹簧和定长约束驱动
function createTravelerModel(){
 return {links:Array.from({length:13},(_,i)=>({x:-11*i,y:0,vx:0,vy:0})),lean:0,curl:0,breath:0,tail:0}
}
const traveler=createTravelerModel()
function updateTravelerAnim(m,dt){
 const moving=mode==='run',turn=moving?rot:0,wind=moving?speed/680:.68
 m.lean+=((moving?.17*wind:.08)-m.lean)*dt*10
 m.breath=1.6*sin(t*3);m.tail+=(sin(t*7)*.13+sin(turn)*.25-m.tail)*dt*12
 for(let j=1;j<m.links.length;j++){
 let a=m.links[j-1],p=m.links[j],bend=.21*sin(7*t-j*.63)+.1+sin(turn-j*.29)*.65*(turn>0?1:0)
 p.vx+=((a.x-11*cos(bend)-p.x)*340-31*p.vx-80*wind)*dt
 p.vy+=((a.y-11*sin(bend)-p.y)*320-25*p.vy+38)*dt
 p.x+=p.vx*dt;p.y+=p.vy*dt
 let d=Math.hypot(p.x-a.x,p.y-a.y)||1
 p.x=a.x+11*(p.x-a.x)/d;p.y=a.y+11*(p.y-a.y)/d
 }
}
function scarf(color=boards[chosen][2]){
 const points=traveler.links
 function edge(side){
 const a=new Path2D()
 a.moveTo(1,side*6)
 for(let j=1;j<12;j++){
 let b=points[j],d=points[j+1]
 a.quadraticCurveTo(b.x,b.y+side*6,(b.x+d.x)/2,(b.y+d.y)/2+side*6)
 }
 a.lineTo(points[12].x,points[12].y+side*6)
 return a
 }
 let ribbon=edge(-1)
 for(let j=12;j>0;j--){
 let a=points[j],b=points[j-1]
 ribbon.quadraticCurveTo(a.x,a.y+6,(a.x+b.x)/2,(a.y+b.y)/2+6)
 }
 ribbon.lineTo(1,6);ribbon.closePath()
 paint(ribbon,color,ink,1)
 c.save();c.clip(ribbon)
 for(let j of [3,10]){
 let b=points[j];at(b.x,b.y,1,.24)
 path('M-5 -15H5V15H-5Z',chosen===1||chosen===3?'#327979':'#b65f42',brass,.9)
 sunmark(0,0,3.5,4,ivory);end()
 }
 paint(ribbon,mats.linen);c.restore();paint(edge(-1),null,ivory,1)
 let tip=points[12]
 for(let i=-2;i<=2;i++)line('M'+tip.x+' '+(tip.y+2*i)+'q-6 '+(i+3*sin(t*10))+' -13 '+i,brass,.9)
}
// 新旅人与原主角共用滑板、围巾约束和身体的收身角度。
const costumes=[
 null,
 ['#244252','#4bbfba','#fb6a4c','#854630','#432238'],
 ['#713347','#b25339','#fdb75a','#443342','#231f35'],
 ['#962f5e','#e96a8c','#ffcd62','#ffb071','#a33e4e'],
 ['#423369','#8566c0','#6ae6db','#f4e8ff','#9390d0']
]
function chibi(id,tuck){
 const [coat,trim,accent,hair,shade]=costumes[id],m=traveler
 const bob=m.breath+17*tuck
 for(let side of [-1,1]){
  const x=side*19
  segment([-6,-43+bob],[x+8,-26+bob*.3],10,8,coat)
  segment([x+8,-26+bob*.3],[x,-10],8,6,shade)
  at(x,-10)
  path('M-8 -9L7 -8L8 -3Q20 0 16 5H-9Z',coat,ink,2)
  line('M-7 -6L7 -5M-7 3H15',brass,2);end()
 }
 at(-5,-45+bob,1,m.lean*.6+tuck*.32)
 at(-6,-32,1,.11*sin(t*5))
 if(id===1)scarf(accent)
 else{
  surface('M0 0Q-41 -2 -75 26L-52 23L-64 33Q-29 38 2 22Z',grad(0,36,trim,coat),'linen')
  line('M-52 30Q-28 30 -7 19',brass,2)
  if(id===3){
   line('M-5 38Q-64 64 -74 28Q-77 13 -66 14',ink,12)
   line('M-5 38Q-64 64 -74 28Q-77 13 -66 14',hair,8)
  }
 }
 end()
 for(let side of [-1,1]){
  at(0,-21,1,side*(tuck*.78+.08*sin(t*4)))
  segment([0,0],[side*37,6],11,8,trim)
  oval(side*42,5,8,coat,ink,2)
  segment([side*29,4],[side*36,5],10,10,id===2?metal(-9,9):accent)
  end()
 }
 surface('M-16 -32Q-14 -6 -25 8Q-4 19 23 9L15 -30Z',grad(-27,15,trim,coat),'linen')
 line('M-20 5Q0 14 20 6M-16 -9L16 -12',brass,3)
 lens(1,-9,1.35,-.6,accent)
 oval(0,-29,25,accent,ink,2,9)
 at(3,-63,1,-m.lean*.7)
 if(id===1){
  at(-25,-22,1,m.tail)
  surface('M4 4C-23 -41 -50 9 -78 -5Q-65 14 -43 10L-56 17Q-38 22 -22 9L-4 16Z',grad(-23,20,hair,shade),'fur')
  line('M-5 1L-12 13',accent,7);end()
 }
 if(id===4)for(let side of [-1,1]){
  at(side*30,1,1,side*.28+.09*sin(t*4))
  path('M-10 0Q-17 34 4 64Q16 35 9 0Z',grad(0,60,hair,shade),ink,2)
  sunmark(4,55,9,4,accent);end()
 }
 oval(0,-3,42,id===2?trim:shade,ink,2.6,40)
 oval(5,3,35,grad(-16,34,'#ffcca1','#fff0cd','#f7bb97'),ink,1.7,31)
 for(let x of [-9,24]){
  oval(x,16,7,'#ff978678',null,0,3.5)
  if(sin(t*2.4)>.985)line('M'+(x-6)+' 7q6 5 12 0',ink,2.8)
  else{
   oval(x,6,7,ink,null,0,11)
   oval(x,9,5,trim,null,0,6)
   oval(x+1,5,3.6,ink);oval(x-2,1,2.8,'white');oval(x+3,11,1.4,ivory)
   line('M'+(x-8)+' -4q8 -4 15 2',ink,2.5)
  }
 }
 line('M4 20Q9 24 14 19',ink,1.8)
 surface('M-36 16Q-51 -33 -9 -42Q31 -50 42 -10Q18 -10 10 -23L15 -8L-3 -19L-6 -9L-18 -15Q-29 -9 -24 19Z',grad(-40,10,hair,shade),'fur')
 if(id===1){
  line('M-39 -13Q0 -40 38 -24',brass,8)
  for(let x of [-10,20]){
   oval(x,-29,15,grad(-42,-18,'#bde5d1','#337e8a',coat),brass,4,12)
   line('M'+(x-8)+' -29l8 -6',ivory,2)
  }
 }else if(id===2){
  surface('M-35 29Q-70 -21 -24 -44L0 -58Q58 -48 42 12Q30 -25 7 -24Q-32 -21 -35 29Z',grad(-52,22,trim,coat),'linen')
  line('M-35 17Q-24 -43 29 -19',brass,4)
  sunmark(0,-38,13,6,accent);lens(0,-38,1.4,0,jade)
 }else if(id===3){
  for(let side of [-1,1]){
   at(side*28,-30,1,side*.31)
   path('M-15 6L0 -30L15 6',hair,ink,2.5)
   path('M-8 2L0 -18L8 2',trim,null);end()
  }
  oval(-32,-10,10,metal(-20,0),ink,2);sunmark(-32,-10,7,4,wine)
 }else{
  path('M-41 -12L-44 -39L-20 -26L0 -57L21 -27L44 -39L38 -14L0 -23Z',metal(-54,-17),ink,2)
  path('M0 -49L9 -33L0 -19L-9 -33Z',accent,coat,2);sunmark(0,-35,7,4,'white')
 }
 end();end()
}
function girl(board=true,tuck=0,active=false,id=hero){
 const m=traveler,hip=[-10+7*tuck,-60+23*tuck]
 if(board){
 surface('M-79 -14Q-65 -3 -39 -4L45 -7Q70 -9 82 -24Q81 -7 55 -3L-40 4Q-68 5 -79 -14Z','#342738','metal')
 rim('M-74 -10Q-60 1 -36 0L50 -5Q73 -7 81 -22',2.7)
 line('M-46 -3L48 -7',boards[chosen][1],2)
 for(let j=-3;j<4;j++)sunmark(j*9,-3-j*.36,2,4,brass)
 }
 if(id)return chibi(id,tuck)
 for(let side of [1,-1]){
 let knee=[side*24+12+tuck*9,-37+tuck*10],foot=[side*23-2,-11]
 segment(hip,knee,12,8,side>0?'#413851':'#302d44')
 segment(knee,foot,8,5,'#764233')
 at(foot[0],foot[1],1,-.04)
 surface('M-7 -7L6 -8Q5 1 17 3L18 7L-8 7Z','#593535','linen',1.2)
 line('M-7 -6L5 -4M-6 -1L4 -1M-7 6H17',brass,1.6);lens(2,-4,.5,0,brass);end()
 }
 at(hip[0],hip[1]+m.breath,1,m.lean+tuck*.31)
 surface('M-12 -45Q-37 -27 -20 5L0 8L12 -30Z',grad(-44,0,'#bb7545','#5b3740'),'linen')
 line('M-24 -23L-12 -14L-10 -25',brass,2)
 line('M-24 -14L-40 -51','#624239',4)
 at(-40,-51);lens(0,0,1.3,1.2,jade);end()
 surface('M-11 -49Q-24 -36 -13 -19L-24 10Q-2 19 16 8L12 -16Q25 -48 -11 -49Z',grad(-45,12,'#514d67','#26283e','#42304a'),'linen')
 path('M-15 -13L14 -17L14 -9L-16 -4Z','#8d5032',ink,1);lens(8,-12,.8,0,brass)
 line('M-11 -29L10 -16','#926240',3)
 at(0,-39,1,-tuck*.65)
 surface('M-8 -6Q-26 -2 -41 6L-55 1L-58 8Q-38 22 -4 8Z','#b58a6e','linen')
 path('M-53 2L-62 -3Q-68 0 -59 9L-53 8Z','#633939',ink,1)
 surface('M6 -4Q17 7 29 12L45 4L49 10Q32 32 10 18L-3 10Z','#efd3a5','linen')
 path('M42 5Q51 -6 55 1L53 8L45 12Z','#51323a',ink,1.3);end()
 surface('M-3 -56C-18 -54 -30 -31 -59 -21Q-38 -14 -21 -21L-28 -12Q-2 -15 17 -29L16 -47Z',grad(-54,-14,'#fff0c7','#e6c69d','#ae7970'),'linen')
 rim('M-57 -21Q-37 -24 -18 -45');line('M-48 -20Q-20 -24 -10 -38','#ae6343',1.6)
 at(-7,-48);scarf();end()
 at(3,-68,1,-m.lean*.7)
 at(-14,-12,1,m.tail)
 surface('M2 0C-21 -26 -38 8 -60 -6Q-49 12 -30 6Q-42 13 -52 11Q-35 22 -15 6L0 8Z',grad(-15,15,'#8b5140','#3b2535','#522c37'),'fur')
 rim('M0 -3C-24 -25 -37 9 -59 -6');line('M-7 -5L-11 6',brass,4);end()
 surface('M-16 -9Q-7 -26 14 -15Q22 -10 19 -1L24 6L20 8Q19 21 8 20L2 27L-11 23Z',grad(-18,21,'#fee0aa','#cd8059'),null)
 surface('M-9 16C-28 10 -25 -17 -9 -22Q12 -29 22 -11Q11 -12 1 3L-5 1Z','#422738','fur')
 rim('M-22 -6Q-20 -26 3 -23Q17 -21 22 -11')
 path('M-21 -8L19 -11L21 -4L-20 -1Z','#774438',brass,1)
 surface('M1 -9Q11 -16 23 -9L22 1Q16 11 5 5Z',grad(-11,6,'#f9dfa0','#bc7633','#6d3930'),'metal')
 line('M2 -9Q14 -16 23 -9L22 1Q15 11 5 5Z',brass,2.4);rim('M7 -6L14 -9M15 -3L19 -6',2)
 line('M13 13Q16 15 19 12',ink,1.3);lens(-9,7,.6,1.3)
 end()
 surface('M-14 -55Q3 -42 18 -53L15 -41Q0 -33 -18 -46Z',boards[chosen][2],'linen')
 lens(8,-45,.84,0,brass);end()
}
const mounts=[['沙漠角蜥','贴地加速'],['商队驼','抵挡撞击'],['金翼秃鹫','连点振翅'],['帝王蝎','弹射高跳'],['星骸沙虫','按住潜沙'],['星纹飞毯','按住升空'],
 ['赤焰沙狐','落地冲刺'],['月影跳鼠','空中再跳'],['岩甲巨龟','抵挡两次'],
 ['流光猎豹','贴地蓄速'],['翡翠灵蛇','远距吸金'],['黄金圣甲虫','按住滑翔']]
function createLizardModel(){return {tail:Array.from({length:14},()=>[0,0]),stride:0}}
function updateLizardAnim(m,s){
 m.stride=s*17
 for(let j=0;j<14;j++)m.tail[j]=[-30-6*j,-19+sin(s*9-j*.55)*j*.91]
}
function drawLizard(m){
 for(let j=13;j>0;j--)segment(m.tail[j-1],m.tail[j],10-j*.66,9.5-j*.66,'#758064','#594838')
 for(let n=0;n<4;n++){
 let x=n%2?24:-29,a=m.stride+n*2.9+(n>1?pi:0),k=[x-13+cos(a)*9,-11],p=[x+sin(a)*14,-3-max(0,cos(a))*7]
 segment([x,-21],k,6,4,'#716447');segment(k,p,4,2,'#ad8652')
 for(let z=-1;z<=1;z++)line('M'+p.join(' ')+'l8 '+z*2,brass,1.5)
 }
 surface('M-55 -18Q-18 -47 23 -30L42 -39L67 -24Q66 -16 43 -14Q-18 -2 -55 -18Z',grad(-38,-9,'#d7ac61','#66795c','#485a51','#f3d7a6'),'scale')
 for(let j=0;j<7;j++){at(-36+j*11,-24-5*sin(j*.48));path('M-4 0L-7 -8L5 0L0 7Z','#594138',brass,.7);end()}
 path('M-22 -33Q-8 -39 11 -32L15 -22L-18 -20Z','#975234',brass,1.4)
 line('M-13 -32L-8 -13M6 -33L10 -13',ivory,1.3)
 rim('M26 -31L33 -42L38 -36L44 -42L65 -25')
 lens(48,-28,1,0,gold);line('M48 -31V-25',ink,2);line('M48 -19L64 -22',ink,1.3)
}
function createCamelModel(){return {bells:new Float32Array(7),pitch:0,bob:0,phase:0}}
function updateCamelAnim(m,s,a){
 m.phase=s*11;m.pitch=.055*sin(m.phase)-a*.25;m.bob=3*cos(m.phase*2)
 for(let i=0;i<7;i++)m.bells[i]=.46*sin(m.phase-i*.37)-.3
}
function drawCamel(m,ridden){
 for(let i=0;i<4;i++){
 let a=m.phase+i*pi+(i>1?1.7:0),x=i<2?-30:23
 let knee=[x+15*sin(a)+(i<2?-5:6),-24+4*cos(a)],foot=[x+22*sin(a-.6),-5-11*max(0,cos(a))]
 let f=i%2?'#a1684b':'#d6a570'
 segment([x,-51+m.bob],knee,7,4,f);segment(knee,foot,4.2,2.5,f)
 at(foot[0],foot[1],1,.18*sin(a))
 path('M-3 -3Q3 -2 9 1L10 5H-5Z','#613b38',ink,1);end()
 }
 at(0,m.bob)
 surface('M-43 -53Q-49 -70 -31 -74C-19 -77 -22 -102 -6 -95C10 -93 7 -75 31 -65L32 -43Q7 -32 -23 -42Q-35 -35 -43 -53Z',grad(-95,-39,'#fae1ac','#d4a470','#945e4b'),'fur')
 at(26,-53,1,m.pitch)
 surface('M-8 -9C15 0 3 -50 23 -57L20 -69Q28 -68 29 -60Q42 -65 47 -55L59 -49Q62 -37 43 -40L31 -43C17 -32 29 13 -3 13Z',grad(-63,6,'#f3d9a5','#d4a070','#965343'),'fur')
 rim('M-4 -8C14 0 3 -51 23 -57L20 -68')
 line('M32 -53Q36 -48 41 -53M52 -45L58 -45',ink,1.8)
 line('M6 -23L22 -17M46 -54L43 -39',wine,3);lens(19,-13,.84,1.3,brass)
 if(ridden)line('M47 -40Q31 -24 -13 -55','#704539',1.9)
 end()
 surface('M-41 -72Q-21 -76 -10 -93L24 -73L23 -48Q-9 -43 -39 -51Z',grad(-85,-45,'#b64c43',wine,'#61273b'),'linen')
 for(let i=0;i<7;i++){
 at(-34+i*8.5,-51+3*sin(i*.47),1,m.bells[i])
 line('M0 0V9',brass,1.3);path('M-3 9Q0 0 3 9L4 12H-4Z',metal(4,13),brass,.7);end()
 sunmark(-34+i*8.5,-61,4,4,brass)}
 rim('M-40 -52Q-10 -44 23 -49',2);line('M-36 -71L-10 -84L17 -71L-10 -64Z',brass,2)
 end()
}
function createVultureModel(){return {wings:[{},{}],fan:0}}
function updateVultureAnim(m,s,a){
 m.fan=.13*cos(s*7)-a*.29
 m.wings.forEach((w,i)=>{w.arm=.46*sin(s*8+i*.55)+.26+i*.38;w.tip=.39*sin(s*8-1)+.04*sin(s*35+i)})
}
function drawVulture(m,ridden){
 for(let j=0;j<7;j++){
 at(-26,-22,.83,m.fan+(j-3)*.12)
 surface('M0 0Q-38 -15 -69 -3Q-54 9 0 4Z','#443139','fur',1)
 rim('M-69 -3L-58 -5',1);end()}
 for(let i=1;i>=0;i--){
 let w=m.wings[i]
 at(-3,-27,i?.86:1,w.arm)
 surface('M12 4Q-16 -47 -54 -28L-69 -4Q-15 25 12 4Z',grad(-34,8,'#b48757','#503941','#272635'),'fur')
 at(-53,-19,1,w.tip)
 surface('M10 -9Q-24 -26 -58 -14L-45 16L3 20Z','#3d3540','fur')
 for(let j=0;j<9;j++){
 at(-17-j*2,4,1-.026*j,(j-4)*.145)
 surface('M5 -8Q-23 -16 -67 -11L-77 -17Q-69 0 -46 0L-12 6Z',grad(-15,5,'#8e6647','#292737','#3b2e37'),'fur',1)
 rim('M-75 -15L-66 -11L-32 -11',.95);end()}
 if(ridden)line('M-98 -29Q-143 -8 -214 27','#ffe5aa88',1.5)
 end();end()
 }
 surface('M-53 -19Q-14 -45 29 -32L46 -24Q4 10 -53 -19Z','#47313a','fur')
 surface('M15 -32Q18 -60 42 -55Q58 -51 50 -32L31 -24Z','#8c5646','fur')
 path('M46 -45Q72 -45 63 -26Q60 -36 46 -35Z',metal(-45,-25),ink,1.6)
 lens(42,-45,.68,0,ivory)
 surface('M11 -37L5 -44L20 -40L22 -47L31 -37L43 -36L38 -29L45 -24L32 -22L29 -14L18 -23L9 -18L13 -28L5 -29Z',grad(-46,-17,cream,'#bfa78d'),'fur',1)
 for(let j of [-9,3]){at(j,-12,1,ridden?.74:0);line('M0 0Q0 12 8 8M3 4L12 5',brass,2.4);end()}
}
function createScorpionModel(){return {tail:[],stride:0,grip:0}}
function updateScorpionAnim(m,s,a){
 m.stride=s*21;m.grip=.18+.16*sin(6*s)
 for(let j=0;j<=7;j++){
 let u=j/7;m.tail[j]=[-32-45*sin(pi*u)+14*u+u*8*sin(s*5-j*.36)-a*u*14,-20-68*sin(u*1.69)]
 }}
function drawScorpion(m){
 for(let i=0;i<8;i++){
 let x=(i%4)*13-25,a=m.stride+i*2.17,y=-30+i%2*7
 let foot=[x-18+sin(a)*8,-2-max(0,cos(a))*8]
 segment([x,-16],[x-13,y],3.4,3,brass)
 segment([x-13,y],[x-25,y+6],3.6,2.1,dusk)
 segment([x-25,y+6],foot,2.5,.64,dusk)
 }
 for(let j=0;j<7;j++){
 let a=m.tail[j],b=m.tail[j+1]
 at(a[0],a[1],1.03-j*.045,Math.atan2(b[1]-a[1],b[0]-a[0]))
 c.scale(Math.hypot(b[0]-a[0],b[1]-a[1])/15,1)
 surface('M-2 -5Q5 -12 16 -6L17 6Q2 10 -2 4Z',armor(-8,7),'metal',1)
 line('M14 -6Q10 0 15 6',brass,1.8);end()
 at(-41+j*10,-20+2*cos(j),1-j*.02)
 surface('M-9 8Q-16 -8 -7 -17L9 -12Q14 1 6 10Z',armor(-17,11),'metal',1)
 rim('M-6 -16L9 -12Q12 -4 9 3',1);end()
 }
 let p=m.tail[7];at(p[0],p[1]);glow(12,3,26,'#52a99ccc')
 path('M-4 -7Q23 -12 19 16Q13 2 0 6Z',armor(-9,13),brass,1.6);lens(9,0,1.2);end()
 for(let j=0;j<2;j++){
 at(17,-22+j*9,j?.94:.83,j?.19:-.4)
 segment([0,0],[18,-10],6,5,dusk);segment([18,-10],[31,0],6,8,brass)
 at(31,0,1,-m.grip)
 surface('M-5 0Q4 -32 44 -13L29 -11L32 -7L13 -3L10 3Z',armor(-19,5),'metal');end()
 surface('M27 -3Q46 9 72 -6Q60 17 33 11Z',armor(-6,14),'metal')
 end()}
 lens(21,-24,.66,0,gold)
}
function createWormModel(){return {spine:[],jaw:0}}
function updateWormAnim(m,s,a){
 m.jaw=.2+.14*sin(s*7)
 for(let j=0;j<18;j++){
 let u=j/17
 m.spine[j]=[42-j*13,-29+u*38+sin(8*s-j*.48)*(2+16*u)+a*17*u]
 }}
function drawWorm(m){
 for(let j=17;j>0;j--)segment(m.spine[j],m.spine[j-1],20-j*.69,19-j*.61,'#473742')
 for(let j=17;j>=0;j--){
 let p=m.spine[j],q=m.spine[max(0,j-1)]
 at(p[0],p[1],1-j*.028,Math.atan2(q[1]-p[1],q[0]-p[0]))
 surface('M-14 -19Q-2 -34 12 -24Q2 -7 11 23Q-5 32 -14 17L-21 -4Z',grad(-28,26,'#ffc77e','#9f7559','#635458','#373245','#906747'),'sand')
 rim('M-12 -20L1 -25L12 -24Q5 -12 8 4',1.5)
 line('M-14 -12L5 -16M-17 0L4 -2M-11 11L3 12','#473343',2);end()}
 at(49,-28);c.scale(.78,1)
 glow(0,0,40,'#b86734dd')
 path('M-25 0Q-23 -31 2 -29Q30 -26 28 1Q23 31 0 29Q-28 24 -25 0',grad(-27,27,'#6a343a','#391d2a','#b46039'),ink)
 glow(0,0,19,'#eb9c45cc')
 for(let j=0;j<4;j++){
 at(0,0,1,j*pi/2)
 at(0,-14-m.jaw*23,1,m.jaw*.43)
 surface('M-19 2Q-15 -17 0 -14Q17 -14 21 1Q2 10 -19 2Z',grad(-14,6,'#d6a46b','#54444b'),'sand',1.3)
 rim('M-16 -3Q0 -23 18 -4',1.6)
 for(let i=-3;i<=3;i++){
 at(4*i,4-i*i*.26,1,i*.12);path('M-2 0Q-3 4 0 9L2 0',ivory,ink,.6);end()}
 end();end()}
 end()
}
function createCarpetModel(){
 return {grid:Array.from({length:25},()=>Array.from({length:13},()=>[0,0])),angle:0,rate:0,fringe:0}
}
function updateCarpetAnim(m,s,a){
 m.rate+=(a*.22-m.angle)*.18-m.rate*.3;m.angle+=m.rate;m.fringe=s*10
 for(let x=0;x<=24;x++)for(let y=0;y<=12;y++){
 let p=m.grid[x][y],u=x/24,z=y/12-.5
 p[0]=152*(u-.5)-18*z
 p[1]=-23+29*z+sin(u*8-s*6+z*.5)*(8-6*u)-17*u**9+sin(u*5+s*5)*2
 }}
function drawCarpet(m){
 const g=m.grid
 at(0,0,1,m.angle)
 glow(0,-8,83,'#57ae9c88');glow(-48,-10,52,'#f6c97888')
 for(let j=0;j<12;j++){
 let d=new Path2D()
 for(let x=0;x<=24;x++)d.lineTo(g[x][j][0],g[x][j][1])
 for(let x=24;x>=0;x--)d.lineTo(g[x][j+1][0],g[x][j+1][1])
 d.closePath()
 let f=[brass,jade,dusk,wine,wine,'#7d2a3a','#7d2a3a',wine,wine,dusk,jade,brass][j]
 paint(d,f,f,1);paint(d,mats.linen)
 }
 for(let i=0;i<=24;i+=2){
 for(let j of [1,11])sunmark(g[i][j][0],g[i][j][1],2.6,4,ivory)
 if(i%4===0){let p=g[i][6];at(p[0],p[1]);line('M-12 0L0 -9L12 0L0 9Z',brass,1.2)
 if(i===12)sunmark(0,0,8,10,ivory)
 else path('M4 -5Q-8 0 4 5Q-3 -1 4 -5',brass,null)
 end()}
 }
 for(let x of [0,24])for(let y of [0,12]){
 let p=g[x][y]
 at(p[0],p[1],1,.19*sin(m.fringe+x+y))
 for(let i=-2;i<=2;i++)line('M0 0Q-8 '+(13+i)+' -23 '+(12+2*i+sin(m.fringe+i)*3),i%2?brass:ivory,1.15)
 lens(0,0,.86,0,brass);end()}
 for(let i=0;i<10;i++){let u=wrap(t*1.9+i*.178,1);sunmark(-67-u*74,-13+sin(i*4)*14,3*(1-u),4,ivory)}
 end()
}
const models=[createLizardModel(),createCamelModel(),createVultureModel(),createScorpionModel(),createWormModel(),createCarpetModel()]
const animateMount=[updateLizardAnim,updateCamelAnim,updateVultureAnim,updateScorpionAnim,updateWormAnim,updateCarpetAnim]
const renderMount=[drawLizard,drawCamel,drawVulture,drawScorpion,drawWorm,drawCarpet]
// 共享步态和鞍饰。图鉴、野外伙伴与骑乘状态使用同一套模型。
function gemEye(x,y){
 oval(x,y,4,brass,ink,1);oval(x+.5,y,2.8,ink);oval(x+1,y-1,1.3,'white')
}
function saddle(y){
 at(-6,y)
 surface('M-17 0Q-18 10 -12 16L1 21L15 14L17 0Z',grad(0,20,'#602639',wine,'#cf673f'),'linen',1.5)
 line('M-14 10L1 17L13 10',brass,2)
 line('M-15 4H15M-14 7L-8 12L-5 7M6 7L9 12L14 7',brass,1)
 for(let j=-2;j<=2;j++)oval(j*5,16-Math.abs(j)*2,1.2,ivory)
 lens(0,9,.85,-.6);end()
}
function desertCat(i,a,ridden){
 const mouse=i===7,cat=i===9
 const fur=mouse?'#e8b276':cat?'#f6b337':'#ed652f',dark=mouse?'#896298':cat?ink:'#963230'
 const stride=ridden&&h>0?.8:sin(a),lift=mouse?5*Math.abs(stride):2*cos(a*2)
 at(0,-lift)
 at(-29,-29,1,.23*sin(a*.5))
 if(mouse||cat){
  const tail='M0 0C-44 9 -37 -38 -65 -24'
  line(tail,ink,cat?10:5);line(tail,fur,cat?6:2)
  oval(-65,-24,5,dark)
 }else{
  surface('M4 4Q-38 23 -66 -26Q-47 -18 -36 -22Q-11 -26 4 4',grad(-22,8,'#ffb955',fur,dark),'fur')
  path('M-65 -25L-38 -21L-45 -15L-33 -14L-47 -5Z','#ffdc86',null)
 }
 end()
 for(let j=0;j<4;j++){
  const side=j%2?1:-1,k=side*stride*(j<2?1:-1)
  at(side*23,-22,1,k*(cat?.94:.65))
  path('M-8 -4Q-9 6 -3 11L-5 21Q1 25 11 21L5 16L7 -3',j<2?dark:fur,ink,2.2)
  end()
 }
 at(0,-28);c.scale(1+(cat?.11:.03)*cos(2*a),1)
 oval(0,0,39,grad(-16,16,'#ffe092',fur,dark),ink,1.8,17);oval(0,0,39,mats.fur,null,0,17);oval(6,7,28,ivory,null,0,8)
 if(cat)for(let j=0;j<13;j++)oval(-30+j*5,-6+8*sin(j*4),2.4,ink)
 end()
 at(38,-45,1,.07*sin(a))
 for(let x of [-10,9]){
  at(x,-10,1,x*.038)
  if(cat){oval(0,0,8,fur,ink);oval(0,0,4,dark)}
  else{
   path(mouse?'M-7 3C-26 -36 8 -42 7 3Z':'M-10 2L-9 -24Q1 -22 8 1Z',fur)
   path('M-5 0L-6 -16L3 0Z',dark,null)
  }
  end()
 }
 oval(0,0,21,grad(-16,17,'#ffdd93',fur,dark),ink,1.8,17);oval(0,0,21,mats.fur,null,0,17)
 path('M-16 4Q-9 21 11 15L27 4L12 2Q1 12 -16 4',ivory,ink,1.8)
 oval(24,3,4,ink);gemEye(8,-3)
 if(cat){line('M7 0L12 9',ink,2);oval(-6,-6,2,ink);oval(-12,-1,2,ink)}
 if(mouse){oval(-2,4,4,'#dc8062');line('M12 6L32 1M11 7L31 9M12 8L28 14',ink,1)}
 else if(!cat)path('M-18 -4L-7 3L-13 4L-2 10L-18 9L-26 3L-19 4Z',ivory,null)
 line('M2 -10Q8 -13 13 -9',dark,1.7)
 end();saddle(-44);end()
}
function drawTortoise(a,ridden){
 for(let j=0;j<4;j++){
  at((j%2?28:-28)+6*sin(a+j*2),-14)
  oval(0,0,10,'#92634c',ink,2,13);end()
 }
 at(44,-20,1,.1*sin(a))
 oval(2,-3,17,'#bf9252',ink,3,13);gemEye(10,-6);line('M7 3L17 1',ink,2);end()
 surface('M-49 -14Q-40 -58 -4 -55Q35 -57 45 -14Z',grad(-55,-15,'#ffdb94','#805441','#483244'),'sand')
 for(let x of [-26,0,26]){
  at(x,-32+(x?5:-5),x?.84:1)
  path('M-15 0L-8 -13H8L15 0L7 12H-8Z',grad(-13,12,'#bf8250','#654044'),'#efbb64',1.5)
  line('M-11 0L-5 -9H5L10 0L5 8H-5Z',brass,1);sunmark(0,0,6,6,brass);end()
 }
 path('M-50 -17Q0 -10 46 -17L42 -9Q0 -3 -49 -10Z',brass)
 if(ridden&&shellHits===1)line('M19 -49L14 -34L23 -30L13 -14',ink,4)
 saddle(-53)
}
function drawCobra(a,ridden){
 for(let j=18;j>=0;j--){
  let radius=14-j*.58
  oval(32-j*6,-16+sin(a-j*.63)*6,radius,j%4?grad(-28,-6,'#a2ecc9','#29867c','#192e48'):metal(-28,-6),ink,1.2)
 }
 surface('M24 -12Q43 -24 23 -44Q10 -68 43 -67Q68 -65 56 -43L45 -16Z',armor(-70,-5),'scale')
 path('M38 -15Q55 -38 37 -55L53 -51L43 -16Z',ivory,null)
 oval(48,-58,21,'#28756c',ink,3,12);gemEye(55,-60)
 path('M29 -63L33 -78L43 -70L50 -80L55 -67Z',brass)
 sunmark(40,-69,5,4,ivory);saddle(-32)
 if(ridden)for(let j=0;j<4;j++)sunmark(62*cos(a+j*1.6),-34+32*sin(a+j*1.6),3,4,'#ffdf65')
}
function drawScarab(a,ridden){
 for(let j=0;j<6;j++){
  at((j%3-1)*26,-19,1,.42*sin(a+j*3))
  line('M0 0L-12 6L-6 17L-13 18',ink,4);end()
 }
 oval(40,-28,19,'#245670',ink,3,14);gemEye(49,-30)
 line('M43 -39Q44 -56 57 -52M49 -38Q60 -48 65 -44',ink,3)
 oval(0,-29,43,metal(-52,-6),ink,2,23)
 path('M-41 -30Q-20 -65 25 -43L30 -22L-9 -12Z',grad(-49,-14,'#7de0d5','#21658a','#332850'),'#ffc862',2)
 line('M-35 -28L-8 -20L25 -29M-29 -35L-9 -27L21 -36',brass,2)
 saddle(-49)
 if(!ridden||h>0){
  at(10,-27,1,.4+.35*sin(a*2))
  path('M0 0Q-39 -44 -91 -13Q-76 11 0 0','#ffecadbb',brass,2)
  line('M-88 -13L-3 -1M-50 -22L-36 -6M-68 -18L-55 -9L-67 -3M-39 -19L-24 -5L-42 1',brass,1);end()
 }
 sunmark(14,-25,8,6,'#ffdd75')
}
function beast(i,ridden=false,slope=0){
 if(i>=6){
  let phase=t*(i===8?9:i===10?6:17)+i
  if(i===8)return drawTortoise(phase,ridden)
  if(i===10)return drawCobra(phase,ridden)
  if(i===11)return drawScarab(phase,ridden)
  return desertCat(i,phase,ridden)
 }
 let m=models[i]
 animateMount[i](m,t+i*1.73,slope)
 renderMount[i](m,ridden)
}

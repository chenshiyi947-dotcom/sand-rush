// 在无网络、无浏览器的环境模拟完整输入和界面状态。不替代浏览器视觉检查。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync(fs.existsSync('dist/index.html')?'dist/index.html':'index.html','utf8')
const src=html.split('<script>')[1].split('</script>')[0]
for(const [w,h] of [[390,844],[844,390],[1440,900]]){
 const noop=()=>{},ctx=new Proxy({},{get(o,k){return o[k]||(()=>ctx)}})
 let nodes={},raf,time=1
 function element(){return {clientWidth:w,clientHeight:h,style:{},append:noop,replaceChildren:noop,getContext:()=>ctx,firstChild:{getContext:()=>ctx},click(){this.onclick()}}}
 const id=n=>nodes[n]??=element()
 let sandbox=vm.createContext({document:{getElementById:id,createElement:element,addEventListener:noop},localStorage:{},Path2D:class{closePath(){}quadraticCurveTo(){}arc(){}bezierCurveTo(){}moveTo(){}lineTo(){}ellipse(){}},devicePixelRatio:2,requestAnimationFrame:f=>raf=f})
 const get=code=>vm.runInContext(code,sandbox)
 get('let seed=101;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)');get(src);const advance=n=>{for(let i=0;i<n;i++)raf(time+=85)}
 advance(2);id('heroes').click();advance(1)
 assert.equal(get('mode'),'heroes')
 for(const [index,need] of [[2,40],[3,90],[4,150]]){
  get('wallet='+(need-1)+';selectHero('+index+')');assert(id('go').disabled)
  get('wallet='+need+';selectHero('+index+')');assert(!id('go').disabled)
  id('go').click();assert.equal(get('wallet'),need);assert.equal(get('hero'),index)
  assert.equal(get('localStorage.sandHero'),index)
  id('home').click();id('heroes').click()
 }
 get('wallet=0;selectHero(0)');id('go').click();id('home').click()
 id('gear').click();advance(1);assert.equal(get('mode'),'gear')
 id('home').click();id('book').click();advance(1);assert.equal(get('cards.length'),12);id('go').click();advance(18)
 id('scene').onpointerdown({preventDefault:noop});advance(13);sandbox.onpointerup()
 assert(get('flips')>=1)
 id('pause').click();let pos=get('X');advance(4);assert.equal(pos,get('X'))
 id('go').click();for(let step=0;step<1500&&get('mode')==='run';step++)advance(1);assert.equal(get('mode'),'over');assert(get('wallet')>0)
 id('go').click();assert.equal(get('X'),0);assert.equal(get('mode'),'run')
 console.log(w,h,'session OK')
}

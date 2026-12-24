import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {File} from 'node:buffer'

const dist=path.join(process.cwd(),'dist','assets')

import {build} from 'esbuild'
async function bundle(prefix) {
  const name=fs.readdirSync(dist).find(f=>f.startsWith(prefix+'-') && f.endsWith('.js'))
  return (await build({entryPoints:[path.join(dist,name)],bundle:true,format:'iife',target:'es2020',write:false,charset:'utf8'})).outputFiles[0].text
}
const prod=await bundle('editor')
const landing=await bundle('home')
const standalone=fs.readFileSync('SyncoHome.html','utf8').match(/<script[^>]*>([\s\S]*)<\/script>/)[1]
let logs=[]
// Minimal in-process component test environment. No browser, network, or disk-backed user data.
class El extends EventTarget {
  constructor(tag,doc){
    super()
    this.doc=doc;this.ownerDocument=doc;this.tagName=tag.toUpperCase();this.nodeType=1;this.childNodes=[];this.attrs={};this.style={setProperty(k,v){this[k]=v}};this.className=''
    this.value='';this._text='';this.offsetHeight=50;this.clientHeight=170
    this.classList={add:(...args)=>{this.className+=' '+args.join(' ')},remove:(...a)=>{this.className=this.className.split(' ').filter(x=>!a.includes(x)).join(' ')}}
    if (tag==='link') this.relList={supports:()=>true}
  }
  get textContent(){return this._text+this.childNodes.map(n=>n.textContent).join('')}
  set textContent(s){this._text=s;this.childNodes=[]}
  get nodeValue(){return this._text}
  set nodeValue(v){this._text=v}
  set innerHTML(str){
   this.childNodes=[]
   this.content = new El('fragment',this.doc)
   if(!str)return
   if(!str.startsWith('<svg>')){ this.content.appendChild(new El('span',this.doc)); return }
   const svg=new El('svg',this.doc)
   this.content.appendChild(svg)
   svg.appendChild(new El('g',this.doc))
 }
  get innerHTML(){return ''}
  get options(){return this.childNodes.filter(e=>e.tagName==="OPTION")} get parentElement(){return this.parentNode} get firstChild(){return this.childNodes[0]}
  get lastChild(){return this.childNodes.at(-1)}
  get nextSibling(){return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this)+1]}
  get previousSibling(){return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this)-1]}
  setAttribute(n,v){this.attrs[n]=String(v);if(n==='class')this.className=String(v)}
  getAttribute(n){return this.attrs[n]??null}
  hasAttribute(n){return n in this.attrs}
  removeAttribute(n){delete this.attrs[n]}
  setAttributeNS(ns,n,v){this.setAttribute(n,v)}
  insertBefore(el,anchor){
    if(el.tagName==='FRAGMENT'){while(el.firstChild)this.insertBefore(el.firstChild,anchor);return} if(el.parentNode)el.parentNode.removeChild(el)
    el.parentNode=this
    if(!anchor)this.childNodes.push(el);else this.childNodes.splice(this.childNodes.indexOf(anchor),0,el)
  }
  removeChild(el){let i=this.childNodes.indexOf(el);if(i!==-1)this.childNodes.splice(i,1);el.parentNode=null}
  appendChild(el){this.insertBefore(el,null)}
  getBoundingClientRect(){return {top:540,bottom:590,left:0,width:200,height:50}}
  getRootNode(){return this.doc}
  focus(){this.doc.activeElement=this}
  scrollIntoView(){}
  showModal(){this.open=true}
  close(){this.open=false;this.dispatchEvent(new Event('close'))}
  click(){this.dispatchEvent(new Event('click',{cancelable:true}))}
  contains(el){return this===el||this.childNodes.some(c=>c.contains(el))}
  all(){return this.childNodes.flatMap(x=>[x,...x.all()])}
  matches(s){
    if(s.startsWith('.'))return this.className.split(/\s+/).includes(s.slice(1))
    if(s.startsWith('#'))return this.attrs.id===s.slice(1)
    if(s.startsWith('[')){let [k,v]=s.slice(1,-1).split('=');return v?this.attrs[k]===v:this.hasAttribute(k)}
    return s.toUpperCase()===this.tagName
  }
  querySelectorAll(s){
    const sel=s.startsWith('[')?[s]:s.split(' ');if(sel.length>1)return this.querySelectorAll(sel[0]).flatMap(c=>c.querySelectorAll(sel.slice(1).join(' ')))
    return this.all().filter(n=>n.matches(s))
  }
  querySelector(s){return this.querySelectorAll(s)[0]??null}
}
class Doc extends El{
  constructor(){super('document');this.head=new El("head",this);this.body=new El('body',this);this.appendChild(this.body);let app=new El('div',this);app.setAttribute('id','app');this.body.appendChild(app)}
  createElement(t){return new El(t,this)}
  createElementNS(ns,t){let el=new El(t,this);el.namespaceURI=ns;return el}
  createTextNode(s){const el=new El('text',this);el.nodeType=3;el.textContent=s;return el}
  createComment(){let e=new El('comment',this);e.nodeType=8;return e}
  getElementById(s){return this.querySelector('#'+s)}
}
class Reader{async readAsDataURL(f){this.result='data:'+f.type+';base64,'+Buffer.from(await f.arrayBuffer()).toString('base64');this.onload()}}
class Img{async decode(){if(!this.src.startsWith('data:image/'))throw Error('wrong file')}}
let dbRecords=new Map(), legacy=new Map(),writes=0
function request(result){let obj={result};queueMicrotask(()=>obj.onsuccess());return obj}
const indexedDB={open:()=>request({transaction(){
  const tx={objectStore(){return {get:k=>request(dbRecords.get(k)),put:(post,k)=>{writes++;dbRecords.set(k,structuredClone(post));queueMicrotask(()=>tx.oncomplete())}}}}
  return tx
}})}
const localStorage={getItem:k=>legacy.get(k)??null,setItem:(k,v)=>legacy.set(k,v)}
async function launch(code,width,search='',editor=true){
 const document=new Doc()
 const global={document,Document:Doc,ShadowRoot:class{},SVGElement:class{},Element:El,HTMLElement:El,URLSearchParams,Intl,Date,Event,EventTarget,
 URL,history:{},location:{search,hash:editor && code===standalone?'#publication':''},innerWidth:width,innerHeight:width<600?844:900,
 ResizeObserver:class{observe(){}disconnect(){}},getComputedStyle:()=>({transitionDelay:'0s',transitionDuration:'0s', animationDelay:'0s',animationDuration:'0s'}),
 requestAnimationFrame:cb=>setTimeout(cb,1),matchMedia:()=>({matches:width<600}),console:{...console,error:e=>{logs.push(e);console.log(String(e.stack).slice(0,250))}},
 addEventListener(){},removeEventListener(){},setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},Image:Img,FileReader:Reader,indexedDB,localStorage}
 global.window=global
 vm.runInNewContext(code,global,{filename:'synco-vue.js'})
 await delay(65)
 const all=s=>document.querySelectorAll(s)
 const get=s=>{let e=document.querySelector(s); assert.ok(e,'Missing '+s);return e}
 const click=async s=>{get(s).click();await delay(24)}
 const fill=async (s,value)=>{let e=get(s);e.value=value;e.dispatchEvent(new Event('input'));await delay(5)}
 const submit=async()=>{get('form').dispatchEvent(new Event('submit',{cancelable:true}));await delay(40)}
 const upload=async file=>{let e=all('input').find(n=>n.attrs.type==='file');e.files=[file];e.dispatchEvent(new Event('change'));await delay(40)}
 return {get,all,click,fill,submit,upload,document}
}
async function run(code,width){
  const mobile=width<600
  dbRecords.clear();legacy.clear();writes=0
  let app=await launch(code,width)
  let {get,click,fill,all,submit,upload}=app
  assert.ok(get('#post').value.includes('шахматы.\n\nНачинаем'))
  assert.match(get('.post-text').textContent,/играли, — подберём/)
  assert.match(get('.summary').textContent,/Завтра в 09:00 \(МСК\) · ФМКН СОГУ/)
  assert.ok(get('.poster img').attrs.src.includes('chess.jpg')||get('.poster img').attrs.src.startsWith('data:image/jpeg;'))
  if(mobile){
    await click('.menu-toggle');assert.match(get('nav').className,/is-open/);await click('.menu-toggle')
    await click('.preview-toggle');assert.match(get('.preview').className,/expanded/)
  }
  await click('.grow-preview')
  assert.ok(get('dialog').open)
  await click('.grow-preview')
  assert.equal(get('dialog').open,false)
  await click('#channel')
  assert.equal(all('[role=option]').length,4)
  assert.equal(all('[role=option]')[0].attrs['aria-selected'],'true')
  all('[role=option]')[1].click();await delay(25)
  assert.match(get('.post-head').textContent,/Студсовет СОГУ/)
  const previous=get('.post-card')
  const txt='Первая строка\n\nВторая строка '+width
  await fill('#post',txt)
  assert.equal(previous,get('.post-card'))
  assert.equal(get('.post-text').textContent,txt)
  const f=new File([fs.readFileSync('public/synco.svg')],'цветной-тест.svg',{type:'image/svg+xml'})
  await upload(f)
  assert.equal(get('.replace').textContent,'цветной-тест.svg')
  assert.match(get('.poster img').attrs.src,/^data:image\/svg\+xml;base64,/)
  const image=get('.poster img').attrs.src
  await click('[aria-label=Открыть календарь]')
  assert.ok(all('.calendar button').length>=28)
  await click('[aria-label=Следующий месяц]')
  all('.calendar button')[9].click();await delay(30)
  const date=get('#date').value; assert.match(date,/^10\./)
  await click('[aria-label=Выбрать время]')
  const wheels=all('.wheel');assert.equal(wheels.length,2)
  wheels[0].querySelectorAll('button')[16].click()
  wheels[1].querySelectorAll('button')[38].click();await delay(10)
  all('.picker-foot button').at(-1).click();await delay(30)
  assert.equal(get('#time').value,'16:38')
  assert.match(get('.post-time').textContent,/16:38/)
  assert.match(get('.summary').textContent,/16:38 \(МСК\) · Студсовет СОГУ/)
  const draft=get('.actions .outline')
  draft.click();draft.click();await delay(40)
  assert.equal(writes,1)
  assert.equal(draft.attrs['aria-busy'],'true')
  assert.ok(draft.hasAttribute('disabled'))
  await delay(510)
  assert.match(get('.status').textContent,/Черновик сохранён/)
  app=await launch(code,width);({get,click,fill,all,submit,upload}=app)
  if(mobile)await click('.preview-toggle')
  assert.equal(get('#date').value,date)
  assert.equal(get('#time').value,'16:38')
  assert.equal(get('#post').value,txt)
  assert.equal(get('.poster img').attrs.src,image)
  assert.match(get('.post-head').textContent,/Студсовет СОГУ/)
  await submit();await delay(510)
  assert.equal(get('.status').textContent,'Расписание сохранено в деморежиме')
  assert.equal(dbRecords.get('synco-scheduled-demo').image,image)
  assert.equal(dbRecords.get('synco-scheduled-demo').channel,'students')
  await fill('#date','10.01.2019');await submit();assert.ok(get('#date-error'))
  await fill('#post','')
  await fill('#date','')
  await fill('#time','')
  await click('#channel')
  await click('.no-channel')
  await click('[aria-label=Удалить изображение]')
  assert.equal(all('.poster').length,0)
  assert.match(get('.empty-post').textContent,/Здесь появится/)
  await submit()
  assert.equal(all('.error').length,4)
  await click('.actions .outline');await delay(510)
  app=await launch(code,width)
  assert.equal(app.get('#post').value,'')
  assert.equal(app.get('#date').value,'')
  assert.equal(app.get('#time').value,'')
  assert.equal(app.all('.file').length,0)
  app=await launch(code,width,'?channels=empty')
  assert.match(app.get('.empty-channels').textContent,/Каналов пока нет/)
  await app.click('#channel')
  assert.match(app.get('#channel').textContent,/ФМКН СОГУ/)
  assert.equal(logs.length,0)
  console.log('PASS',code===prod?'Vite':'offline',mobile?'mobile controls':'desktop controls','save, restore, schedule, validate, empty, reconnect')
}

async function testHome(code, width) {
 const {get, all, fill, click, document}=await launch(code,width,'',false)
 assert.equal(get('h1').textContent.toLowerCase(), 'ваши публикации выходят вовремя')
 assert.equal(all('.feature').length,4)
 assert.equal(all('.steps li').length,4)
 assert.equal(all('.audience-list article').length,4)
 assert.equal(all('.qa').length,6)
 const links=all('a')
 let routes=0
 for(const a of links) {
   const path=a.attrs.href
   if(path===(code===landing?'/editor.html':'#publication')){routes++;continue}
   assert.ok(path.startsWith('#')&&document.getElementById(path.slice(1)), 'Missing '+path)
 }
 assert.equal(routes,4)
 assert.equal(all('img').filter(a=>!a.hasAttribute('alt')).length,0)
 const ids=all('[id]').map(el=>el.attrs.id)
 assert.equal(ids.length,new Set(ids).size)
 for(const el of all('[aria-controls]')) assert.ok(document.getElementById(el.attrs['aria-controls']))
 await click('.nav-toggle');assert.match(get('nav').className,/visible/)
 await click('.nav-toggle');assert.doesNotMatch(get('nav').className,/visible/)
 await click('.start');assert.ok(get('.modal').open)
 await click('.close-modal');assert.equal(get('.modal').open,false)
 await click('.nav-login');assert.ok(get('.modal').open)
 await click('.close-modal')
 for(let i=0;i<6;i++) {
   let q=get('#question-'+i), a=get('#answer-'+i)
   assert.equal(q.attrs['aria-expanded'],'false')
   q.click();await delay(2)
   assert.equal(q.attrs['aria-expanded'],'true')
   assert.equal(a.attrs['aria-hidden'],'false')
   assert.ok(a.textContent.length>16)
   q.click();await delay(2)
   assert.equal(a.attrs['aria-hidden'],'true')
 }
 await fill('#demo-text','Заголовок тестовой публикации')
 assert.match(get('.example-preview').textContent,/Заголовок тестовой публикации/)
 let ch=get('#demo-channel')
 ch.options.forEach((op,i)=>op.selected=(i===1))
 ch.dispatchEvent(new Event('change'))
 await delay(6)
 assert.match(get('.example-preview').textContent,/Студсовет СОГУ/)
 await fill('[type=time]','17:55')
 assert.match(get('.demo-caption').textContent,/17:55/)
 await fill('[type=date]','2026-12-26')
 assert.match(get('.example-bottom').textContent,/26.12.2026/)
 await click('.example-actions .fill');assert.match(get('.example-hint').textContent,/не будет отправлен/)
 await click('.example-actions .line');assert.match(get('.example-hint').textContent,/не сохраняются/)
 assert.equal(all('.agenda-row').length,3)
 await click('[aria-label=Предыдущая неделя]')
 assert.match(get('.agenda').textContent,/18 декабря/)
 await click('[aria-label=Следующая неделя]')
 assert.match(get('.agenda').textContent,/25 декабря/)
 for (const [i,day] of all('.week button').entries()) {
   day.click(); await delay(6)
   assert.equal(day.attrs['aria-pressed'],'true')
   assert.ok(get('.agenda').textContent.includes((21+i)+' декабря'))
   assert.ok(all('.agenda-row').length>0)
 }
 assert.equal(logs.length,0)
 console.log('PASS',code===landing?'Vite':'offline',width, 'links',links.length,'menu, login, 6 FAQs, text + channel + time + date, schedule, 2 weeks')
}
try {
 for(const version of [landing,standalone]) for (let width of [1440,768,390]) await testHome(version,width)
 for(const version of [prod,standalone]) for(let width of [1440,390]) await run(version,width)
} catch(err){ console.log(err.stack.split('\n').filter(l=>l.length<700).join('\n'));process.exitCode=1 }

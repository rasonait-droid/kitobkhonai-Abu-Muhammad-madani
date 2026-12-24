const $=s=>document.getElementById(s)
const paths={
 books:'M4 4v16M8 4v16M3 7h6M3 17h6M12 5l4-1 5 15-4 1z',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 star:'m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z',
 find:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.2',
 kaaba:'m2 6 10-4 10 4v12l-10 4-10-4zM2 6l10 4 10-4M2 10l10 4 10-4M12 10v12',
 dome:'M3 21h18M6 18v-4h12v4M12 2v3C8 8 5 8 6 14m6-9c4 3 7 3 6 9M2 18V8l1-3 1 3v10m16 0V8l1-3 1 3v10',
 history:'M3 12a9 9 0 1 1 3 6.7M3 6v6h6M12 7v6l4 2',
 language:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 12l3 3 5-6',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 close:'M5 5l14 14M5 19 19 5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M5 15l7-7 7 7',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',open:'M14 3h7v7M21 3 10 14M10 4H4v16h16v-6'
}
function icon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon))
const labels={all:'Ҳамаи китобҳо',new:'Китобҳои нав'}
const topics={'Тавҳид':'kaaba','Ақида':'dome','Фиқҳ':'book','Ҳадисҳо':'books','Сира ва таърих':'history','Раддия':'shield','Ҳикмат':'star'}
const languages={'Китобҳои русӣ':'ru','Китобҳои форсӣ':'fa','Китобҳои ӯзбекӣ':'uz','Китобҳои арабӣ':'ar'}
const collections={
 fathul:{id:'fathul-full',cover:'069',name:'Фатҳул-маҷид — Ҳамаи 5 ҷилд',pages:1406,file:'Fathul-majid-full.pdf'}
}
const key='madani.library.v1'
let state={pages:{},last:null}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{$('storage').hidden=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('storage').hidden=false}}
// Migrate by edition, including browsers that skipped the previous release.
if(!state.sequence101){
 const old=state.omuzishRenumbered
   ? {'100':'006','106':'100','107':'101'}
   : {'100':'006','006':'100','101':'101'}
 const pages={}
 for(const [id,page] of Object.entries(state.pages))pages[old[id]||id]=page
 state.pages=pages
 state.last=old[state.last]||state.last
 state.sequence101=true
 save()
}
let books=[],selected='new',recent=[]
function group(k){
 if(k==='all')return books
 if(k==='new')return recent
 return books.filter(b=>b.category===k||b.also?.includes(k)||(languages[k]&&b.language===languages[k]))
}
function fold(s){return s.toLowerCase().normalize('NFC').replace(/[\u0640\u064b-\u065f\u0670]/gu,'').replace(/[أإآٱ]/gu,'ا').replace(/[қғҳҷӯӣё]/g,x=>({'қ':'к','ғ':'г','ҳ':'х','ҷ':'ч','ӯ':'у','ӣ':'и','ё':'е'}[x])).replace(/[^\p{L}\d]+/gu,' ').trim()}
function title(b){return b.name.replace(/^\d+\s*—\s*/,'')}
function fileURL(b){return new URL(encodeURIComponent(b.file),location.href).href}
function btn(text,cls,cb){const el=document.createElement('button');el.className=cls;el.textContent=text;el.onclick=cb;return el}
function img(b){
 const el=new Image()
 el.alt='';el.loading='lazy';el.src='covers/'+(b.cover||b.id)+'.webp'
 el.onerror=()=>{el.onerror=null;el.src='book.svg'}
 return el
}
function nav(){
 function add(section,k,n){
  const el=btn('','',null)
  el.dataset.key=k
  el.innerHTML='<i>'+icon(n)+'</i><span>'+k+'</span><b></b>'
  $(section).append(el)
 }
 for(const [k,n] of Object.entries(topics))if(group(k).length)add('topics',k,n)
 for(const k of Object.keys(languages))add('languages',k,'language')
 document.querySelectorAll('nav [data-key]').forEach(el=>{
  el.onclick=()=>choose(el.dataset.key)
 })
}
function choose(k){
 selected=k
 $('query').value=''
 $('order').value=k==='new'?'desc':'asc'
 render()
 if($('results').getBoundingClientRect().top>window.innerHeight*.45)$('results').scrollIntoView()
}
function counts(){
 document.querySelectorAll('nav [data-key]').forEach(el=>{
  el.querySelector('b').textContent=group(el.dataset.key).length
  el.setAttribute('aria-pressed',!$('query').value.trim()&&el.dataset.key===selected)
 })
}
function card(b){
 const item=document.createElement('article')
 item.className='book';item.dataset.id=b.id
 item.innerHTML='<button class="cover"></button><div class="details"><div class="meta"><span></span><small></small></div><h3></h3><div class="actions"><button></button><a></a></div></div>'
 const find=s=>item.querySelector(s)
 const cover=find('.cover')
 cover.append(img(b));cover.setAttribute('aria-label','Хондан — '+title(b))
 cover.onclick=()=>openBook(b)
 find('.meta span').textContent='№'+b.id
 find('small').textContent=b.pages+' саҳифа'
 find('h3').dir='auto'
 if(b.language)find('h3').lang=b.language
 find('h3').textContent=title(b)
 const read=find('.actions button')
 read.innerHTML=icon('book')+(state.pages[b.id]>1?'Идома · '+state.pages[b.id]:'Хондан')
 read.onclick=()=>openBook(b)
 const link=find('a')
 link.href=fileURL(b);link.download=b.file.replace(/^\d{3}-/,b.id+'-');link.innerHTML=icon('download')
 link.title='Боргирии PDF';link.setAttribute('aria-label','Боргирии PDF — '+title(b))
 const whole=collections[b.collection]
 if(whole){
  const row=document.createElement('div')
  row.className='complete'
  const view=btn('','',()=>openBook(whole))
  view.title=title(whole)+' · '+whole.pages+' саҳифа'
  view.innerHTML=icon('books')+'Ҳамаи 5 ҷилд'
  const download=document.createElement('a')
  download.href=fileURL(whole)
  download.download=whole.file
  download.setAttribute('aria-label','Боргирии ҳамаи 5 ҷилд дар як PDF')
  download.title='Боргирии ҳамаи 5 ҷилд дар як PDF'
  download.innerHTML='PDF '+icon('download')
  row.append(view,download)
  item.append(row)
 }
 return item
}
function resume(){
 const box=$('resume'),b=books.find(x=>x.id===state.last)||Object.values(collections).find(x=>x.id===state.last)
 box.hidden=!b||selected!=='new'||!!$('query').value.trim()
 if(box.hidden)return
 const div=document.createElement('div')
 div.innerHTML='<p></p><strong></strong>'
 div.querySelector('p').textContent='Охирин мутолиа · саҳ. '+state.pages[b.id]
 div.querySelector('strong').textContent=title(b)
 box.replaceChildren(img(b),div,btn('Идома','primary',()=>openBook(b)))
}
function render(){
 const q=$('query').value.trim(),tokens=fold(q).split(' ')
 let items=q?books.filter(b=>{
  const words=fold(title(b)+' '+(b.keywords||'')+' '+b.category+' '+(b.also||[]).join(' '))
  return tokens.every(t=>/^\d+$/.test(t)?Number(t)===Number(b.id)||words.split(' ').includes(t):words.includes(t))
 }):group(selected).slice()
 if($('order').value==='az')items.sort((a,b)=>title(a).localeCompare(title(b),'tg'))
 else items.sort((a,b)=>($('order').value==='asc'?1:-1)*(Number(a.id)-Number(b.id)))
 counts();resume()
 $('clear').hidden=!q
 $('heading').textContent=q?'Натиҷаҳои ҷустуҷӯ ('+items.length+')':labels[selected]||selected
 $('order').hidden=items.length<2
 const nodes=[],pairs=new Map()
 for(const b of items){
  if(!b.editionGroup){nodes.push(card(b));continue}
  let pair=pairs.get(b.editionGroup)
  if(!pair){
   pair=document.createElement('div')
   pair.className='editions'
   pairs.set(b.editionGroup,pair)
   nodes.push(pair)
  }
  pair.append(card(b))
 }
 for(const pair of pairs.values()){
  if(pair.childElementCount>1)pair.classList.add('stacked')
  else if(!q&&selected==='new'){
   const both=btn('Ҳар ду нашр','both',()=>{
    $('query').value=title(books.find(b=>b.id===pair.firstElementChild.dataset.id)).split(' — ')[0]
    render()
    $('results').scrollIntoView()
   })
   pair.firstElementChild.append(both)
  }
 }
 $('list').replaceChildren(...nodes)
 $('more').hidden=!q&&selected==='all'||!items.length
 $('empty').hidden=!!items.length
 if(!items.length){
  $('empty').innerHTML=icon(q?'find':'book')
  const message=document.createElement('p')
  message.textContent=q?'Китоб ёфт нашуд. Ном ё рақами дигарро ҷустуҷӯ кунед.':'Дар ин бахш ҳоло китоб нест.'
  $('empty').append(message)
  $('empty').append(btn('Ҳамаи китобҳо','primary',()=>choose('all')))
 }
}
$('aboutBtn').onclick=()=>$('about').showModal()
$('more').onclick=()=>{choose('all');$('results').scrollIntoView()}
$('top').onclick=()=>window.scrollTo(0,0)
$('order').onchange=render
$('query').oninput=render
$('query').onkeydown=e=>{if(e.key==='Enter'){$('query').blur();$('results').scrollIntoView()}}
$('clear').onclick=()=>{$('query').value='';render();$('query').focus()}
async function load(){
 try{
  const res=await fetch('books.json',{cache:'no-store'})
  if(!res.ok)throw Error()
  const data=await res.json(),seen=new Set()
  books=data.filter(b=>b.file&&!seen.has(b.file)&&seen.add(b.file))
  recent=books.slice(-6).reverse()
  nav();$('order').value='desc';render()
 }catch{
  $('heading').textContent='Феҳрист бор нашуд.'
  $('empty').hidden=false
  $('empty').replaceChildren(btn('Аз нав кӯшиш кунед','primary',()=>location.reload()))
 }
}
load()

// The reader only records pages that have finished rendering.
const reader=$('reader'), paper=$('paper'), number=$('number')
let task,doc,active,painting,revision=0,zoom=1,current=1,session=0
function controls(){
 $('prev').disabled=!doc||current<=1
 $('next').disabled=!doc||current>=doc.numPages
 number.disabled=!doc
 number.value=current
 $('plus').disabled=!doc||zoom>=3
 $('minus').disabled=!doc||zoom<=1
}
function fallback(){
 $('message').textContent='Саҳифа бор нашуд. Китобро дар шакли PDF кушоед.'
 const link=document.createElement('a')
 link.href=fileURL(active)+'#page='+current;link.target='_blank';link.rel='noopener';link.textContent='Кушодани PDF'
 $('message').append(link)
}
async function openBook(b){
 const id=++session
 active=b;zoom=1;current=state.pages[b.id]||1
 $('booktitle').textContent=title(b)
 $('original').href=fileURL(b)+'#page='+current
 $('total').textContent=' / '+b.pages
 $('page').hidden=true
 $('message').textContent='Китоб бор мешавад…'
 controls()
 reader.showModal()
 history.pushState({reading:b.id},'','#book-'+b.id)
 try{
  const lib=await import('./vendor/pdf.min.mjs')
  if(id!==session)return
  lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',import.meta.url).href
  task=lib.getDocument({url:fileURL(b),wasmUrl:new URL('vendor/wasm/',import.meta.url).href,isEvalSupported:false,enableXfa:false,useSystemFonts:true})
  const pdf=await task.promise
  if(id!==session)return
  doc=pdf
  number.max=doc.numPages
  $('total').textContent=' / '+doc.numPages
  paint(current)
 }catch(err){if(id===session){console.error(err);fallback()}}
}
async function paint(n,keep=false){
 if(!doc||!Number.isInteger(n))return
 const rev=++revision
 painting?.cancel()
 current=Math.max(1,Math.min(n,doc.numPages))
 controls()
 $('original').href=fileURL(active)+'#page='+current
 $('message').textContent='Саҳифаи '+current+'…'
 try{
  const page=await doc.getPage(current)
  if(rev!==revision)return
  const unit=page.getViewport({scale:1})
  const scale=Math.min(paper.clientWidth/unit.width,Math.max(840,paper.clientHeight)/unit.height)*zoom
  const view=page.getViewport({scale})
  const density=Math.min(Math.max(1.45,devicePixelRatio),2.5,Math.sqrt(1.1e7/(view.width*view.height)),4096/Math.max(view.width,view.height))
  const canvas=document.createElement('canvas')
  canvas.id='page'
  canvas.width=Math.floor(view.width*density);canvas.height=Math.floor(view.height*density)
  canvas.style.width=Math.floor(view.width)+'px'
  canvas.style.height=Math.floor(view.height)+'px'
  canvas.setAttribute('aria-label','Саҳифаи '+current)
  painting=page.render({canvas,canvasContext:canvas.getContext('2d'),viewport:view,transform:[density,0,0,density,0,0]})
  await painting.promise
  if(rev!==revision)return
  const y=(paper.scrollTop+paper.clientHeight/2)/paper.scrollHeight
  const x=(paper.scrollLeft+paper.clientWidth/2)/paper.scrollWidth
  $('page').replaceWith(canvas)
  paper.scrollTop=keep?paper.scrollHeight*y-paper.clientHeight/2:0
  paper.scrollLeft=keep?paper.scrollWidth*x-paper.clientWidth/2:0
  $('message').textContent=''
  state.last=active.id;state.pages[active.id]=current;save()
  page.cleanup()
 }catch(err){if(rev===revision){console.error(err);fallback()}}
}
$('next').onclick=()=>paint(current+1)
$('prev').onclick=()=>paint(current-1)
$('jump').onsubmit=e=>{e.preventDefault();number.blur();if(current!==number.valueAsNumber)paint(number.valueAsNumber)}
number.onfocus=()=>number.select()
number.onchange=()=>{if(number.validity.valid&&current!==number.valueAsNumber)paint(number.valueAsNumber);else number.value=current}
$('plus').onclick=()=>{zoom=Math.min(3,zoom+.5);paint(current,true)}
$('minus').onclick=()=>{zoom=Math.max(1,zoom-.5);paint(current,true)}
document.onkeydown=e=>{
 if(!reader.open||e.target===number)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  paint(current+(e.key==='ArrowRight'?1:-1))
 }
}
let startX,startY,timer
paper.ontouchstart=e=>{startX=e.touches.length===1?e.touches[0].clientX:null;startY=e.touches[0].clientY}
paper.ontouchend=e=>{
 if(startX==null||zoom>1||e.touches.length)return
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY
 if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))paint(current+(dx<0?1:-1))
 startX=null
}
window.addEventListener('resize',()=>{
 clearTimeout(timer)
 if(reader.open)timer=setTimeout(()=>{if(doc&&reader.open&&document.activeElement!==number)paint(current,true)},220)
})
function shut(){
 session++;revision++
 painting?.cancel();painting=null;doc=null
 task?.destroy().catch(()=>{});task=null
 reader.close()
 $('page').width=0
 resume()
 const el=document.querySelector('article[data-id="'+active.id+'"]')
 if(el){const read=el.querySelector('.actions button');read.innerHTML=icon('book')+(state.pages[active.id]>1?'Идома · '+state.pages[active.id]:'Хондан')}
 active=null
}
function exit(){if(history.state?.reading)history.back();else shut()}
reader.oncancel=e=>{e.preventDefault();exit()}
$('exit').onclick=exit
window.addEventListener('popstate',()=>{if(reader.open)shut()})

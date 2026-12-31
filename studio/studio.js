import {showTrial,handoff,webStats} from './web-studio.js'
window.ALICE_PUBLIC_POSTS=[...(window.ALICE_WRITING||[]).map(p=>({...p,cover:'/alice-classic/paintings/'+p.cover+'-thumb.webp'})),...[{"title":"叙事逻辑与人类行为建模研究01","slug":"archive-2026-01-20","canonical":"/posts/2026-01-20-blog-post-3/","cover":"/alice-classic/paintings/archive-2026-01-20-thumb.webp"},{"title":"A Brief Introduction of Machine Learning","slug":"archive-2024-10-26","canonical":"/posts/2024-10-26-blog-post-3/","cover":"/alice-classic/paintings/archive-2024-10-26-thumb.webp"},{"title":"序章后的突如其来","slug":"archive-2017-09-04","canonical":"/posts/2017-09-04-blog-post-2/","cover":"/alice-classic/paintings/archive-2017-09-04-thumb.webp"},{"title":"懊悔总是在事后","slug":"archive-2017-08-31","canonical":"/posts/2017-08-31-blog-post-1/","cover":"/alice-classic/paintings/archive-2017-08-31-thumb.webp"},{"title":"写在前面的话","slug":"archive-2017-06-30","canonical":"/posts/2017-06-30-blog-post-0/","cover":"/alice-classic/paintings/archive-2017-06-30-thumb.webp"},{"title":"Introduction to Machine Learning With Python","slug":"note-python","canonical":"/publication/2024-10-26-ML","cover":"/alice-classic/paintings/note-python-thumb.webp"},{"title":"Machine Learning With Pytorch","slug":"note-pytorch","canonical":"/publication/2025-04-13-Pytorch","cover":"/alice-classic/paintings/note-pytorch-thumb.webp"}]]
import {icon,escape as e,btn,api,$,$$,art,toast,readURL,dialog} from './icons.js'
import {openEditor} from './editor.js'
import {mountDiscuss} from './discuss.js'
const nav={write:['pen','写文章'],drafts:['drafts','我的稿件'],comments:['comments','评论与回复'],stats:['stats','访问统计'],settings:['tune','网站设置']}
const main=$('#main'),head=$('#header')
let editor,state,page,days=7,serial=0,filter='all',needle='',lastHash='',busy=false
function sidebar(){
 $('#side').innerHTML=`<div class="brand"><span>A</span><div><strong>ALICE</strong><small>个人写作室</small></div></div>
 <nav>${Object.entries(nav).map(([id,[ic,label]])=>`<a href="#${id}" data-tab="${id}">${ic==='tune'?window.sevenIcon('tune',19):icon(ic)}${label}${id==='drafts'?'<small id="tally"></small>':''}</a>`).join('')}</nav>
 <div class="sidefoot"><a class="visit" href="/" target="_blank" rel="noopener">${icon('book')}打开博客 ${icon('external')}</a>
 <div class="signature"><img alt="" src="${art('summer',true)}"><i>À la recherche<br>du temps perdu</i></div>
 <div class="local"><i></i>浏览器本地存储 <small>VII</small></div></div>`
}
function titlebar(){
 const actions=page==='write'?btn('save','save','保存','flat')+btn('preview','eye','预览')+btn('publish','send','试发布','primary'):
  page==='drafts'?btn('new','plus','新建文章','primary'):page==='comments'?`<a class="btn primary" target="_blank" rel="noopener" href="https://latalealice.github.io/#/guestbook">线上留言簿 ${icon('external')}</a>`:
  btn('update','refresh','刷新')+`<a class="btn primary" target="_blank" rel="noopener" href="/">博客首页 ${icon('external')}</a>`
 head.innerHTML=`${btn('menu','menu','导航','flat menu')}<h1>${nav[page][1]}</h1>
 ${page==='write'?btn('new','plus','新建','flat new')+'<span id="saved"></span>':''}
 <div class="actions">${actions}</div>`
 $('#tally').textContent=state.drafts.length||''
 $$('#side nav a').forEach(a=>a.setAttribute('aria-current',String(a.dataset.tab===page)))
}
function replace(path){
 lastHash='#'+path;history.replaceState(null,'',lastHash)
}
function saved(d){
 if(page!=='write')return
 state.drafts=[d,...state.drafts.filter(x=>x.id!==d.id)]
 $('#tally').textContent=state.drafts.length
 if(location.hash===lastHash)replace('write/'+d.id)
}
async function route(){
 const current=++serial
 const hash=location.hash
 document.body.classList.remove('drawer')
 if($('#overlay').open)$('#overlay').close()
 try{
  if(editor?.dirty())await editor.flush()
  await window.AliceSettings.flush()
  if(serial===current&&hash!==location.hash)history.replaceState(null,'',hash||location.pathname)
  const next=await api('list')
  if(serial!==current)return
  const [key,id]=hash.slice(1).split('/')
  let initial
  const nextPage=Object.hasOwn(nav,key)?key:'write'
  if(nextPage==='write'&&key!=='new'&&key!=='trial'){
   const target=id||next.drafts[0]?.id
   if(target)initial=await api('draft?id='+encodeURIComponent(target))
  }
  if(serial!==current)return
  editor?.dispose();editor=null
  window.AliceSettings.dispose()
  document.body.classList.toggle('configuring',nextPage==='settings')
  page=nextPage;state=next;lastHash=hash
  document.title=nav[page][1]+' · ALICE 写作室'
  titlebar();main.innerHTML='';window.scrollTo(0,0)
  if(page==='settings'){
   await window.AliceSettings.mount({main,head,toast,dialog,btn,escape:e,group:id,isCurrent:()=>serial===current})
   return
  }
  if(key==='trial'){await showTrial(id,main,head);return}
  if(page==='write'){
   if(initial)replace('write/'+initial.id)
   editor=openEditor(initial,{demo:key!=='new'&&!initial,onSave:saved,refresh:manage})
   if(key==='new')$('#title').focus()
  }else if(page==='drafts'){needle='';filter='all';myDrafts()}
  else if(page==='comments'){
   const container=document.createElement('div');main.append(container)
   mountDiscuss(container,{posts:state.posts,icon,escape:e,toast})
  }else await stats()
 }catch(err){
  if(serial!==current)return
  history.replaceState(null,'',lastHash||location.pathname)
  toast(err.message)
  if(!main.children.length)main.innerHTML='<div class="empty">未能打开工作室，检查浏览器是否允许存储后刷新。<p>'+e(err.message)+'</p></div>'
 }
}
function myDrafts(){
 main.innerHTML=`<section class="collection"><div class="filterbar"><div class="segments">${Object.entries({all:'全部',draft:'草稿',trial:'已试发布'}).map(([id,name])=>`<button data-filter="${id}">${name}</button>`).join('')}</div>
 <label class="search">${icon('search')}<input id="find" type="search" placeholder="搜索标题或分类" aria-label="搜索稿件"></label></div>
 <div id="records"></div></section>`
 function draw(){
  const pool=state.drafts.filter(d=>(filter==='all'||(filter==='draft'?d.rev!==d.published:d.published))&&(d.title+' '+d.category).toLowerCase().includes(needle))
  $$('[data-filter]').forEach(b=>b.classList.toggle('chosen',b.dataset.filter===filter))
  $('#records').innerHTML=pool.map(d=>`<article class="record" data-id="${d.id}"><a class="entry" href="#write/${d.id}"><img src="${art(d.cover)}" alt=""><div><h3>${e(d.title||'未命名文章')}</h3><small>${e(d.category)}　·　${d.words} 字　·　${new Date(d.changed).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 修改</small></div></a>
   <div class="record-actions"><span class="badge">${d.published?d.published===d.rev?'已试发布':'有新修改':'草稿'}</span>
   <a class="btn flat" href="#write/${d.id}">编辑</a>${d.published?`<a class="btn flat" target="_blank" rel="noopener" href="${readURL(d)}">试读</a>${d.published===d.rev?btn('export','','下载发布文件','flat'):''}${btn('withdraw','','撤回','flat warm')}`:''}</div></article>`).join('')||`<div class="empty">${icon('drafts')}<h2>${state.drafts.length?'没有符合条件的稿件':'还没有此浏览器稿件'}</h2><p>${state.drafts.length?'试试其他标题或筛选条件。':'在写作页输入文字后，草稿会自动出现在这里。'}</p>${btn('new','plus','新建文章','primary')}</div>`
 }
 $('#find').oninput=ev=>{needle=ev.target.value.trim().toLowerCase();draw()}
 $$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;draw()})
 draw()
}
async function manage(act,doc){
 const {id,rev}=doc
 if(act==='withdraw'){
  const d=dialog(`<h2>撤回此浏览器试读？</h2><p>《${e(doc.title)}》会从试读列表移除，稿件和插图仍会保留。</p><div class="actions">${btn('close','','取消')}${btn('remove','','确认撤回','primary')}</div>`)
  d.querySelector('[data-act=remove]').onclick=async()=>{
   try{await api('withdraw',{id,rev});d.close();await route();toast('已撤回，草稿保留')}catch(err){toast(err.message);d.close()}
  }
 }else if(act==='export'){
  const result=await api('export',{id,rev})
  handoff(result)
 }
}
async function stats(){
 webStats(main,days,state.posts,n=>{days=n;stats()})
}
document.addEventListener('click',async ev=>{
 if(ev.target.closest('#side a'))document.body.classList.remove('drawer')
 const action=ev.target.closest('[data-act]'),act=action?.dataset.act
 if(!action||!act)return
 if(act==='menu'){document.body.classList.toggle('drawer');return}
 if(act==='close'){$('#overlay').close();return}
 if(act==='new'){
  if(location.hash==='#new')await route()
  else location.hash='new'
  return
 }
 if(busy)return
 try{
  busy=true
  if(page==='write')await editor.handle(act)
  else if(page==='stats'&&act==='update'){await stats();toast('已刷新')}
  else if(page==='drafts'&&['withdraw','export'].includes(act))await manage(act,state.drafts.find(d=>d.id===action.closest('[data-id]').dataset.id))
 }catch(err){if($('#overlay').open)$('#overlay').close();toast(err.message)}
 finally{busy=false}
})
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')document.body.classList.remove('drawer')
 if(editor&&(ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='s'){ev.preventDefault();editor.handle('save').catch(err=>toast(err.message))}
})
window.addEventListener('hashchange',route)
window.addEventListener('beforeunload',ev=>{if(editor?.dirty()){ev.preventDefault();ev.returnValue=true}})
window.addEventListener('focus',()=>{if(page==='stats')stats().catch(err=>toast(err.message))})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&editor?.dirty())editor.flush().catch(err=>toast(err.message))})
sidebar();route()

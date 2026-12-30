// This module has no network client. Only user-activated links can leave the studio.
const home = 'https://latalealice.github.io'
const board = 'https://github.com/latalealice/latalealice.github.io/discussions'
const guest = {slug:'guestbook', title:'留言簿', canonical:'/#/guestbook'}
const samples = [
 {id:'lab',article:'archive-2026-01-20',name:'知夏',text:'读到实验室的那段，我有点好奇，有栖为什么没有把自己的想法说出来？'},
 {id:'python',article:'note-python',name:'林远',text:'请问这篇笔记适合刚接触 Python 的读者吗？'},
 {id:'book',article:'guestbook',name:'青禾',text:'从画册点进了《在桥边》，想问后面几卷可以在哪里找到？'}
]

export function mountDiscuss(container,{posts,icon,escape:e,toast}){
 const articles = [guest,...posts.filter(p=>!p.local && /^\/(?:posts|publication)\/[\w-]+\/?$/.test(p.canonical) && /^[\w-]+$/.test(p.slug))]
 const bySlug = new Map(articles.map(a=>[a.slug,a]))
 const examples = samples.filter(s=>bySlug.has(s.article))
 const memory = new Map()
 let persisted=true
 function warn(){
  if(persisted)toast('浏览器无法保存，离开此页前请复制需要的内容')
  persisted=false
 }
 function read(key){
  if(memory.has(key))return memory.get(key)
  try{return JSON.parse(localStorage.getItem('alice.studio.discuss.v1.'+key))}
  catch{warn();return null}
 }
 function write(key,value){
  memory.set(key,value)
  try{
   const full='alice.studio.discuss.v1.'+key
   if(value)localStorage.setItem(full,JSON.stringify(value))
   else localStorage.removeItem(full)
  }catch{warn()}
 }
 function previewImage(a){
  if(a!==guest && a.cover){
   try{
    const u=new URL(a.cover,location.href)
    if(u.origin===location.origin && /^(https?:|file:)$/.test(u.protocol))
     return `<img class="dc-cover" alt="" src="${e(u.href)}" loading="lazy">`
   }catch{}
  }
  return `<span class="dc-cover dc-stamp">${icon(a===guest?'comments':'book')}</span>`
 }
 const status=s=>{
  const val=read('sample.'+s.id)
  return {done:!!val?.done,hidden:!!val?.hidden,replies:Array.isArray(val?.replies)?val.replies.filter(v=>typeof v==='string'):[]}
 }
 let practice=false,query='',filter='',which='all',editing=''
 const classOf = state=>state.hidden?'hidden':state.done?'done':'pending'
 const categories = {all:'全部',pending:'待处理',done:'已处理',hidden:'已隐藏'}
 const draftKey=id=>practice?'exercise.'+id:'draft.'+id
 const draft=id=>{
  const s=read(draftKey(id))
  return typeof s==='string'?s:''
 }
 const external=(url,label,extra='')=>`<a class="dc-link ${extra}" href="${e(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${label}${icon('external')}</a>`
 const btn=(action,title,glyph='',extra='')=>`<button type="button" data-action="${action}" class="dc-link ${extra}">${glyph?icon(glyph):''}${title}</button>`
 function form(id){
  const real=!practice
  return `<form class="dc-compose">
   <label>${real?'回复草稿':'练习回复'}<textarea maxlength="3000" rows="3" placeholder="${real?'在这里起草，复制后到原文下粘贴…':'写一段仅自己可见的练习回复…'}">${e(draft(id))}</textarea></label>
   <div class="dc-compose-bar"><small>${persisted?'自动暂存在此浏览器':'浏览器无法保存'} · ${real?'复制后仍需在 GitHub 或原文发送':'仅在本机练习中显示'}</small>
    <div>${btn('dismiss','收起')}<button type="submit" class="btn primary">${real?'':icon('reply')}${real?'复制草稿':'保存练习回复'}</button></div>
   </div></form>`
 }
 function directory(a){
  const id=a.slug
  const term='ALICE / '+(a===guest?'guestbook':a.canonical)
  const search=board+'?discussions_q='+encodeURIComponent('category:Announcements in:title "'+term+'"')
  const href=home+a.canonical+(a===guest?'':'#comments')
  return `<article class="dc-item" data-id="${id}">
   <div class="dc-line">
    <div class="dc-work">${previewImage(a)}<h3>${e(a.title)}</h3></div>
    <div class="dc-actions">
     ${btn('edit',draft(id).trim()?'继续起草':'起草','reply')}
     ${external(href,'查看与回复','dc-strong')}
     ${external(search,'管理讨论')}
    </div>
   </div>
   ${editing===id?form(id):''}</article>`
 }
 function exercise(s){
  const a=bySlug.get(s.article)
  const state=status(s),kind=classOf(state)
  return `<article data-id="${s.id}" class="dc-item dc-thread">
   <div class="dc-thread-title">
    <span class="dc-avatar" aria-hidden="true">${s.name[0]}</span>
    <div><strong>${s.name}</strong> <small>示例读者</small><p>${e(a.title)}</p></div>
    <span class="dc-flag dc-${kind}">${categories[kind]}</span>
   </div>
   <div class="dc-content">
    <p class="dc-text${state.hidden?' dc-muted':''}">${s.text}</p>
    ${state.replies.map(msg=>`<div class="dc-answer"><b>ALICE</b><small>练习回复</small><p class="dc-text">${e(msg)}</p></div>`).join('')}
    <div class="dc-options">
     ${state.hidden?btn('hide','恢复显示','eye','dc-strong'):
        btn('edit',draft(s.id).trim()?'继续回复':'回复','reply','dc-strong')+
        btn('done',state.done?'标为待处理':'标为已处理','check')+
        btn('hide','隐藏','eye')}
    </div>
    ${editing===s.id&&!state.hidden?form(s.id):''}
   </div>
  </article>`
 }
 const box=document.createElement('div')
 box.className='dc-root'
 container.replaceChildren(box)
 const q=sel=>box.querySelector(sel)
 function list(){
  const matching=words=>words.join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
  let content=''
  if(practice){
   const rows=examples.filter(s=>(!filter||s.article===filter)&&matching([s.name,s.text,bySlug.get(s.article).title,...status(s).replies]))
   q('.dc-status').innerHTML=Object.entries(categories).map(([key,label])=>{
    const total=rows.filter(s=>key==='all'||classOf(status(s))===key).length
    return `<button type="button" data-kind="${key}" aria-pressed="${key===which}">${label} <span>${total}</span></button>`
   }).join('')
   content=rows.filter(s=>which==='all'||classOf(status(s))===which).map(exercise).join('')
  }else content=articles.filter(a=>matching([a.title,a.canonical])).map(directory).join('')
  q('.dc-list').innerHTML=content||`<div class="dc-empty">${practice?'没有符合条件的示例留言':'没有找到这篇文章'}${btn('clear','清除筛选','','dc-strong')}</div>`
 }
 function render(){
  const options=articles.filter(a=>examples.some(s=>s.article===a.slug))
  box.innerHTML=`<div class="dc-mode">
   <div role="group" aria-label="选择评论来源">
    <button type="button" data-mode="real" aria-pressed="${!practice}">线上入口</button>
    <button type="button" data-mode="practice" aria-pressed="${practice}">本机练习</button>
   </div>
   ${practice?'':external(board+'/categories/announcements','管理全部讨论','dc-strong')}
  </div>
  <p class="dc-help${practice?' dc-warn':''}">${practice?'<b>示例留言</b>　练习内容只保存在此浏览器，不会发送给读者。':'登录 GitHub 后，在原文下回复，在讨论区管理。收到首条留言后才会创建讨论。'}</p>
  <div class="dc-find">
   <label>${icon('search')}<input type="search" aria-label="${practice?'搜索示例留言':'搜索文章'}" placeholder="${practice?'搜索昵称、内容或文章':'搜索文章标题或网址'}"></label>
   ${practice?`<select aria-label="按文章筛选"><option value="">所有文章与留言簿</option>${options.map(a=>`<option value="${a.slug}">${e(a.title)}</option>`).join('')}</select>`:''}
  </div>
  ${practice?'<div class="dc-status" role="group" aria-label="练习状态"></div>':''}
  <div class="dc-list"></div>`
  list()
 }
 function changeMode(value){
  practice=value;filter='';query='';which='all';editing='';render()
 }
 box.addEventListener('input',ev=>{
  if(ev.target.matches('input')){
   query=ev.target.value;editing='';list()
  }
  if(ev.target.matches('textarea'))write(draftKey(ev.target.closest('[data-id]').dataset.id),ev.target.value)
 })
 box.addEventListener('change',ev=>{
  if(ev.target.matches('select')){filter=ev.target.value;editing='';list()}
 })
 const rowFor=id=>q(`[data-id="${id}"]`)
 box.addEventListener('click',ev=>{
  const control=ev.target.closest('button')
  if(!control)return
  const {action,mode,kind}=control.dataset
  if(mode){if((mode==='practice')!==practice)changeMode(mode==='practice');return}
  if(kind){which=kind;editing='';list();q(`[data-kind="${kind}"]`).focus({preventScroll:true});return}
  if(!action)return
  if(action==='clear'){changeMode(practice);return}
  const id=control.closest('[data-id]').dataset.id
  if(action==='edit'||action==='dismiss'){
   editing=action==='edit'&&editing!==id?id:''
   list()
   rowFor(id)?.querySelector(editing?'textarea':'[data-action="edit"]')?.focus()
   return
  }
  const sample=examples.find(s=>s.id===id)
  if(!practice||!sample)return
  const state=status(sample)
  if(action==='hide')state.hidden=!state.hidden
  if(action==='done')state.done=!state.done
  write('sample.'+id,state)
  editing='';list()
  rowFor(id)?.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true})
  toast('练习留言已更新')
 })
 box.addEventListener('submit',async ev=>{
  ev.preventDefault()
  const field=ev.target.querySelector('textarea')
  const reply=field.value.trim()
  if(!reply){toast('请先写下回复');field.focus();return}
  if(!practice){
   try{
    await navigator.clipboard.writeText(reply)
    toast('草稿已复制，打开原文后粘贴并发送')
   }catch{field.focus();field.select();toast('已选中草稿，请手动复制')}
   return
  }
  const id=ev.target.closest('[data-id]').dataset.id
  const sample=examples.find(s=>s.id===id)
  if(!sample)return
  const state=status(sample)
  if(state.hidden)return
  state.replies.push(reply);state.done=true
  write('sample.'+id,state)
  write(draftKey(id),'')
  editing='';if(which==='pending')which='done'
  list();toast('已保存练习回复，未发送到线上')
 })
 render()
}

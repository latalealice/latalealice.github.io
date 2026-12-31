// A ZIP in store mode. ASCII filenames only, 17 media files or fewer.
// This is a local download. The desk has no credentials or GitHub write API.
;(()=>{
 'use strict'
 function zip(files){
  const encoder=new TextEncoder(),local=[],directory=[]
  let offset=0,dirSize=0
  const table=Array.from({length:256},(_,i)=>{
   let c=i
   for(let j=0;j<8;j++)c=(c&1)?(0xedb88320^(c>>>1)):c>>>1
   return c
  })
  for(const [name,data] of files){
   const label=encoder.encode(name)
   let crc=0xffffffff
   for(const byte of data)crc=(crc>>>8)^table[(crc^byte)&255]
   const header=new DataView(new ArrayBuffer(30))
   header.setUint32(0,0x04034b50,true)
   header.setUint16(4,20,true);header.setUint16(12,33,true)
   header.setUint32(14,crc^0xffffffff,true)
   for(const pos of [18,22])header.setUint32(pos,data.length,true)
   header.setUint16(26,label.length,true)
   const index=new DataView(new ArrayBuffer(46))
   index.setUint32(0,0x02014b50,true);index.setUint16(4,20,true)
   new Uint8Array(index.buffer).set(new Uint8Array(header.buffer,4),6)
   index.setUint32(42,offset,true)
   local.push(header,label,data);directory.push(index,label)
   offset+=30+label.length+data.length;dirSize+=46+label.length
  }
  const end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true)
  for(const pos of [8,10])end.setUint16(pos,files.length,true)
  end.setUint32(12,dirSize,true);end.setUint32(16,offset,true)
  return new Blob([...local,...directory,end],{type:'application/zip'})
 }
 function download(plan){
  const bundle=JSON.parse(AliceState.backup(plan))
  const files=[]
  for(const [obj,key] of AliceSite.parts(bundle.prefs)){
   const src=obj[key]
   if(!src.startsWith('data:'))continue
   const mime=src.slice(5,src.indexOf(';'))
   const ext=Object.keys(AliceSite.types).find(k=>AliceSite.types[k]===mime)
   if(!ext)throw Error('无法导出媒体，请重新选择文件')
   const name='p7-'+crypto.randomUUID().replaceAll('-','')+'.'+ext
   const raw=atob(src.slice(src.indexOf(',')+1))
   const bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   files.push([name,bytes])
   obj[key]='/alice-classic/'+name
  }
  files.push(['personal.json',new TextEncoder().encode(JSON.stringify(bundle,null,2)+'\n')])
  const a=document.createElement('a')
  a.download='ALICE-网站发布包.zip'
  a.href=URL.createObjectURL(zip(files));document.body.append(a)
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 window.AliceHandoff=(plan,dialog,btn)=>{
  const count=AliceSite.parts(plan).filter(([obj,k])=>obj[k].startsWith('data:')).length
  const d=dialog(`<h2>准备公开网站设置</h2><p>发布包只含已确认的设置和 ${count} 个自选媒体文件。请先确认邮箱、近况、友链和所有媒体都可以公开。公开仓库会保留历史版本。</p>
  <p>下载并解压后，用有仓库写入权限的 GitHub 账号打开上传页，将解压出的 <b>personal.json</b> 和全部媒体文件一起拖入 <b>alice-classic</b> 目录。核对文件和 master 分支，点击「Commit changes」后等待网站更新。</p>
  <p>下载或打开上传页都不会自动提交。可以把发布包交给 Codex，明确要求发布。</p>
  <div class="s7-dialog-error" role="alert"></div>
  <div class="actions">${btn('close','','返回')}<button class="btn" id="s7-package">下载发布包</button><a class="btn primary" rel="noreferrer noopener" target="_blank" href="https://github.com/latalealice/latalealice.github.io/upload/master/alice-classic">打开上传页 ↗</a></div>`,'s7-dialog')
  d.querySelector('#s7-package').onclick=()=>{
   try{download(plan)}catch(err){d.querySelector('.s7-dialog-error').textContent=err.message}
  }
 }
})()

;
;(()=>{
 'use strict'
 const titles={spring:'春',summer:'夏',autumn:'秋',winter:'冬'}
 const month=new Date().getMonth(),now=Object.keys(titles)[(Math.floor((month+1)%12/3)+3)%4]
 const pages={
  home:['博客首页','/'],about:['关于我','/about'],music:['音乐播放器','/','music'],
  read:['文章页','/post/archive-2026-01-20'],companion:['陪伴面板','/post/archive-2026-01-20','companion'],
  now:['近况','/now'],social:['联系方式','/about','social'],friends:['友人','/friends']
 }
 function mount(host,getPrefs){
  const icon=window.sevenIcon
  let active,waiting,delay,timeout,season=now,route='home',phone=matchMedia('(max-width:720px)').matches,full=false,closed=false
  host.innerHTML=`<div class="s7-monitor">
    <div class="s7-preview-head">
     <strong><i></i>实时预览</strong>
     <div class="s7-sizes">
      <button aria-label="电脑预览" title="电脑预览" data-screen="desktop">${icon('desktop',17)}<span>电脑</span></button>
      <button aria-label="手机预览" title="手机预览" data-screen="phone">${icon('phone',16)}<span>手机</span></button>
     </div>
     <div class="s7-tools"><label><select aria-label="预览页面">${Object.entries(pages).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')}</select>${icon('chevron',14)}</label>
     <button data-zoom></button></div>
    </div>
    <div class="s7-window"><div class="s7-frame"></div><p class="s7-frame-error" hidden>页面未能加载，请检查预览文件是否完整。<button>重新加载</button></p></div>
    <div class="s7-seasons" aria-label="切换季节预览">${Object.entries(titles).map(([k,label])=>`<button type="button" data-look="${k}" aria-label="预览${label}季"><img src="/alice-classic/paintings/${k}-thumb.webp" alt=""><span>${label}</span>${icon('check',13)}</button>`).join('')}</div>
   </div>`
  const select=host.querySelector('select'),area=host.querySelector('.s7-window'),frame=host.querySelector('.s7-frame')
  const problem=host.querySelector('.s7-frame-error'),zoom=host.querySelector('[data-zoom]')
  const seasons=host.querySelector('.s7-seasons')
  const buttons=host.querySelectorAll('[data-screen]')
  function resize(){
   const w=area.clientWidth,h=area.clientHeight
   if(!w||!h)return
   const width=phone?390:Math.max(1140,w)
   const scale=phone?Math.min(1,(w-24)/width,(h-30)/820):Math.min(1,w/width)
   const height=phone?820:Math.max(520,Math.round(h/scale))
   frame.style.width=width+'px';frame.style.height=height+'px'
   frame.style.transform='translate(-50%,-50%) scale('+scale+')'
  }
  const observer=new ResizeObserver(resize)
  observer.observe(area)
  function layout(){
   host.classList.toggle('s7-phone',phone)
   host.classList.toggle('s7-wide',full)
   host.classList.toggle('s7-inner',!['home','music'].includes(route))
   for(const b of buttons)b.setAttribute('aria-pressed',String(phone===(b.dataset.screen==='phone')))
   zoom.title=full?'退出大图预览':'放大预览'
   zoom.setAttribute('aria-label',zoom.title);zoom.innerHTML=icon(full?'x':'expand',18)
   seasons.hidden=full||!['home','music'].includes(route)
   resize()
  }
  function toggle(){
   full=!full
   document.body.classList.toggle('s7-expanded',full)
   for(const el of [document.getElementById('side'),document.getElementById('header'),host.parentNode.previousElementSibling,host.previousElementSibling])el.inert=full
   layout();zoom.focus({preventScroll:true})
  }
  const key=ev=>{if(full&&ev.key==='Escape')toggle()}
  document.addEventListener('keydown',key)
  buttons.forEach(b=>b.onclick=()=>{phone=b.dataset.screen==='phone';layout()})
  zoom.onclick=toggle
  select.onchange=()=>show(select.value)
  for(const b of seasons.children)b.onclick=()=>show(route,b.dataset.look)
  function removePending(){
   clearTimeout(timeout)
   if(waiting){waiting.port?.close();waiting.el.remove();waiting=null}
  }
  function respond(ev){
   if(ev.origin!==location.origin)return
   if(full&&active&&ev.source===active.contentWindow&&ev.data?.type==='alice-escape'&&ev.data.token===active.dataset.id){toggle();return}
   const item=waiting
   if(!item||item.port||ev.source!==item.el.contentWindow||ev.data?.type!=='alice-frame'||ev.data.token!==item.token||!ev.ports[0])return
   const port=item.port=ev.ports[0]
   port.onmessage=({data})=>{
    if(waiting!==item||!data?.ready)return
    clearTimeout(timeout);port.close()
    active?.remove()
    active=item.el;active.classList.remove('s7-loading');active.removeAttribute('inert')
    waiting=null;host.setAttribute('aria-busy','false')
   }
   port.postMessage({prefs:getPrefs(),season,panel:item.panel})
  }
  window.addEventListener('message',respond)
  function render(){
   if(closed)return
   removePending()
   const token=crypto.randomUUID()
   const [name,path,panel='']=pages[route]||['近况','/now/'+route.slice(5)]
   const el=document.createElement('iframe')
   el.dataset.id=token
   el.className='s7-loading';el.title='博客预览 · '+name;el.inert=true
   el.src='/studio/preview/?frame='+token+'#'+path
   waiting={el,token,panel};problem.hidden=true
   host.setAttribute('aria-busy','true')
   frame.append(el)
   timeout=setTimeout(()=>{removePending();problem.hidden=false;host.setAttribute('aria-busy','false')},15000)
  }
  problem.querySelector('button').onclick=render
  function show(to=route,s=season,debounce=false){
   route=to;season=s
   select.querySelector('.temp')?.remove()
   if(!pages[to]){
    const choice=new Option(to.startsWith('year-')?to.slice(5)+' 年':'近况正文',to)
    choice.className='temp';select.add(choice)
   }
   select.value=to
   for(const b of seasons.children){
    const k=b.dataset.look
    b.setAttribute('aria-pressed',String(k===season))
    const img=b.querySelector('img'),src=getPrefs().backgrounds[k]||'/alice-classic/paintings/'+k+'-thumb.webp'
    if(img.getAttribute('src')!==src)img.src=src
   }
   layout()
   clearTimeout(delay)
   if(debounce)delay=setTimeout(render,280)
   else render()
  }
  return {show,open:()=>{if(!full)toggle()},dispose:()=>{
   closed=true
   if(full)toggle()
   clearTimeout(delay);removePending();observer.disconnect()
   document.removeEventListener('keydown',key);window.removeEventListener('message',respond)
   active?.remove()
  }}
 }
 window.SevenPreview={mount,now,titles}
})()

;
;(()=>{
 'use strict'
 const symbols={
  tune:'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h4m4 0h10M6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
  music:'M9 17V5l12-2v12M9 17a3.3 2.8 0 1 1-6.6 0 3.3 2.8 0 1 1 6.6 0M21 15a3.3 2.8 0 1 1-6.6 0 3.3 2.8 0 1 1 6.6 0',
  image:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M3 17l6-6 6 6m-2-2 4-4 4 4M17 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  home:'M2 11 12 3l10 8m-18-1v11h6v-7h4v7h6V10',
  look:'M12 3a9 9 0 0 0 0 18c3 0 3-2 2-3.8-1-2.1.3-3.2 2.5-3.2H18c5.7 0 4.4-11-6-11ZM7 14h.3M7.5 9h.3M12 6.8h.3M16.6 9h.3',
  companion:'M12 21C-5 10 4 0 10 5.5L12 8l2-2.5C20 0 29 10 12 21Z',
  link:'m10 14 4-4m-4 1 4-5a4.5 4.5 0 1 1 6 6l-3 3m-3-2-4 5a4.5 4.5 0 1 1-6-6l3-3',
  journal:'M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18m3-13h6m-6 4h4',
  backup:'M4 9a9 9 0 1 1 .5 7M4 3v6h6m2-1v5l3 2',
  camera:'M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  upload:'M12 17V3m-6 6 6-6 6 6M3 15v6h18v-6',download:'M12 3v13l-6-6m6 6 6-6M3 15v6h18v-6',
  play:'M6 3v18l14-9Z',pause:'M7 4v16M17 4v16',
  trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 5v6m4-6v6',
  up:'M5 12l7-7 7 7m-7-7v15',down:'M5 12l7 7 7-7m-7 7V4',arrow:'M3 12h18l-6-6m6 6-6 6',
  reset:'M4 5v5h5m-5 0c2-9 16-8 16 2a8 8 0 0 1-15 4',x:'M5 5l14 14M5 19 19 5',
  desktop:'M2 4h20v13H2zM12 17v4m-4 0h8',phone:'M6 2h12v20H6zM11 19h2',
  expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',chevron:'M6 9l6 6 6-6',check:'M4 13l5 5L20 6',plus:'M4 12h16M12 4v16',
  moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  auto:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18',eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  feather:'M3 21 16 8M5 19l1-7 9-9a4.3 4.3 0 0 1 6 6l-5 5h-4l2 2-3 3H5'
 }
 const icon=window.sevenIcon=(key,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${symbols[key]||symbols.arrow}"/></svg>`
 const sections={
  profile:['个人资料','profile','Profil',['avatar','nickname','bio']],
  music:['背景音乐','music','Musique',['tracks']],
  seasons:['四季背景','image','Paysages',['backgrounds']],
  home:['首页设置','home','Accueil',['title','subtitle','quotes']],
  appearance:['外观设置','look','Apparence',['theme','accent','font']],
  companion:['阅读陪伴','companion','Compagnie',['companion','face','minutes','reminder']],
  social:['社交链接','link','Liens',['homepage','email','friends']],
  journal:['近况管理','journal','Carnet',['notes','years']],
  backup:['备份恢复','backup','Sauvegarde',[]]
 }
 const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
 const when=at=>new Date(at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
 const showTime=at=>new Date(at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
 const actions=(key,ic,label,cls='')=>`<button type="button" data-s7="${key}" class="s7-act ${cls}">${icon(ic,16)}${label}</button>`
 const S=window.AliceState
 let current=null
 window.AliceSettings={mount,flush:()=>current?.flush(),dispose:()=>{current?.dispose();current=null}}
 async function mount({main,head,toast,dialog,btn,escape:e,group,isCurrent}){
  const saved=await S.load()
  let initial
  if(!saved.published&&!saved.draft){
   try{initial=await AliceSite.editable()}catch{toast('无法读取线上设置，暂时显示默认值。请刷新后再试。')}
  }
  if(!isCurrent())return
  let pub=saved.published||initial||S.defaults(),prefs=saved.draft||structuredClone(pub),at=saved.publishedAt
  let key=Object.hasOwn(sections,group)?group:'profile'
  let rev=0,written=0,queue=Promise.resolve(),timer,releaseMedia,disposed=false,part='notes',idx=0
  let year=Object.keys(prefs.years).sort().at(-1)||today().slice(0,4)
  const {now,titles}=window.SevenPreview
  head.innerHTML=btn('menu','menu','导航','flat menu')+`<h1>网站设置</h1><span class="s7-local">本地预览</span>
    <div class="actions"><span id="s7-state" role="status"></span>
    <button data-s7="large" aria-label="实时预览" class="btn s7-live">${icon('eye')}预览</button>
    <button class="btn" data-s7="save">${icon('journal')}<span>保存草稿</span></button>
    <button class="btn primary" data-s7="publish">${icon('check')}<span>本机试发布</span></button></div>`
  main.innerHTML=`<nav aria-label="网站设置分类" class="s7-tabs">${Object.entries(sections).map(([k,[name,ic]])=>`<button type="button" data-section="${k}">${icon(ic)}${name}</button>`).join('')}</nav>
    <div class="s7-grid"><section class="s7-editor"></section><section class="s7-proof" aria-label="实时预览"></section></div>`
  const box=main.querySelector('.s7-editor'),nav=main.querySelector('.s7-tabs'),status=head.querySelector('#s7-state')
  const preview=SevenPreview.mount(main.querySelector('.s7-proof'),()=>prefs)
  const showStatus=(message,bad=false)=>{status.textContent=message;status.classList.toggle('s7-error',bad)}
  showStatus(saved.draftAt?'草稿已保存 · '+showTime(saved.draftAt):'修改将自动保存')
  function flush(force=false){
   clearTimeout(timer)
   if(rev===written&&!force)return queue
   const version=rev,data=structuredClone(prefs)
   queue=queue.then(async()=>{
    try{
     const stamp=await S.save(data)
     written=version
     if(rev===version)showStatus('草稿已保存 · '+showTime(stamp))
     if(force&&!disposed)toast('草稿已保存至此浏览器')
    }catch(err){
     showStatus('未能保存',true);toast(err.message)
    }
   })
   return queue
  }
  function journalRoute(){
   if(part==='years')return 'year-'+year
   const sorted=prefs.notes.filter(n=>Number.isFinite(Date.parse(n.date))).sort((a,b)=>b.date.localeCompare(a.date))
   const pos=sorted.indexOf(prefs.notes[idx])
   return pos>0?'note-letter-'+pos:'now'
  }
  function page(touched){
   return {profile:touched?'about':'home',music:'music',seasons:'home',home:'home',appearance:'about',companion:prefs.companion?'companion':'read',social:'social',journal:journalRoute(),backup:'home'}[key]
  }
  function dirty(){
   rev++;showStatus('正在保存…');clearTimeout(timer)
   timer=setTimeout(()=>flush(),700)
  }
  function edit(season,delay=true){
   dirty()
   preview.show(page(true),season,delay)
  }
  function field(id,title,max,rows=0,placeholder='',type='text',extra=''){
   const val=id.split('.').reduce((a,k)=>a[k],prefs)??''
   const count=max&&max<=5000&&type==='text'?`<small>${String(val).length} / ${max}</small>`:''
   const attrs=`data-bind="${id}" aria-label="${title}" ${max?'maxlength="'+max+'"':''} placeholder="${placeholder}" ${extra}`
   return `<label class="s7-field"><span>${title}${count}</span>${rows?`<textarea rows="${rows}" ${attrs}>${e(val)}</textarea>`:`<input ${attrs} type="${type}" value="${e(val)}">`}</label>`
  }
  function choice(id,options){
   return `<div class="s7-choice" data-key="${id}">${options.map(([val,name,sample])=>`<button data-choice="${val}" aria-pressed="${prefs[id]===val}">${sample||''}${name}</button>`).join('')}</div>`
  }
  const media='<div class="s7-media"></div>'
  const desc=txt=>'<p class="s7-desc">'+txt+'</p>'
  const row=(name,html='')=>`<div class="s7-row"><h3>${name}</h3>${html}</div>`
  const action=(k,label)=>`<button class="s7-text" data-s7="${k}">${label} ${icon('arrow',14)}</button>`
  function body(){
   switch(key){
    case 'profile':return media+field('nickname','昵称',24)+field('bio','个人简介',240,4,'写一句关于自己的话')+
     `<div class="s7-bottom">${icon('eye',16)}<span>首页、关于页与文章署名</span>${action('about','查看关于页')}</div>`
    case 'music':return desc('拖入自己的音频，试听后调整曲名和顺序。首曲将显示在首页播放器中。')+media
    case 'seasons':return desc('点击画作切换预览。读者打开博客时，首页会随时令自动选画。')+media
    case 'home':return field('title','首页标题',80)+field('subtitle','副标题',60)+row('四季寄语')+
       Object.entries(titles).map(([s,name])=>field('quotes.'+s,name+'天',120)).join('')
    case 'appearance':return row('正文字体')+choice('font',[['serif','宋体','<b>序</b>'],['kai','楷体','<b>序</b>'],['sans','黑体','<b>序</b>']])+
       row('主题色','<output id="s7-hex">'+e(prefs.accent)+'</output>')+
       `<div class="s7-colors">${[['#783d45','酒红'],['#a45b37','陶土'],['#946b28','琥珀'],['#296152','松绿'],['#385b85','靛蓝'],['#74577b','紫藤']].map(([c,n])=>`<button data-color="${c}" aria-label="${n}" title="${n}" aria-pressed="${prefs.accent===c}" style="--paint:${c}">${icon('check',14)}</button>`).join('')}<label title="自选颜色">${icon('plus')}<input type="color" aria-label="自选颜色" data-bind="accent" value="${e(prefs.accent)}"></label></div>`+
       row('默认模式')+choice('theme',[['light','浅色',icon('sun')],['dark','深色',icon('moon')],['auto','随系统',icon('auto')]])+
       desc('访客仍可单独切换明暗模式。')+`<div class="s7-bottom">${action('article','预览文章排版')}${actions('palette','reset','恢复外观','plain')}</div>`
    case 'companion':return row('显示阅读陪伴',`<button class="s7-switch" role="switch" aria-label="显示阅读陪伴" aria-checked="${prefs.companion}" data-s7="switch"></button>`)+
      (prefs.companion?media+field('minutes','休息间隔（分钟）',0,0,'1 至 180','number','min="1" max="180" step="1"')+field('reminder','休息提醒',120,3)+desc('在文章中连续阅读到设定时间，会看到这条提醒。'):desc('已隐藏阅读陪伴。重新开启后会继续使用之前的形象和提醒。'))
    case 'social':return field('homepage','个人主页',1024,0,'https://','url')+field('email','联系邮箱',254,0,'选填，访客可以看见','email')+
      row('友情链接',actions('friend','plus','添加友链'))+
      (prefs.friends.map((f,i)=>`<div class="s7-inset">${row('友链 '+(i+1),actions('deleteFriend'+i,'trash','移除','plain'))}${field('friends.'+i+'.name','网站名称',40)}${field('friends.'+i+'.url','网址',1024,0,'https://','url')}${field('friends.'+i+'.note','介绍',120,2,'选填')}</div>`).join('')||desc('添加后会显示在关于页和友链页。'))+
      (prefs.friends.length?action('friends','预览友链页'):'')
    case 'journal':return journal()
    case 'backup':return [
     ...(at?[['package','upload','准备公开发布','下载上次本机试发布的版本，通过 GitHub 提交到博客。']]:[]),
     ['live','link','从线上博客恢复','读取正在公开展示的设置，确认后替换本机草稿。'],
     ['export','download','导出设置','保存当前设置、上传的图片和音乐为 JSON 文件。文章草稿单独保存在写作室。'],
     ['import','upload','从备份恢复','选择之前导出的 JSON 文件，核对后替换当前设置草稿。'],
     ...(at?[['revert','backup','取回试发布版本','上次试发布于 '+when(at)+'。']]:[]),
     ['reset','reset','恢复默认设置','恢复第六阶段的头像、音乐、文字和外观。本机试发布的版本会保留。']
    ].map(([k,ic,n,help])=>`<button class="s7-backup" data-s7="${k}">${icon(ic,21)}<span><b>${n}</b><small>${help}</small></span>${icon('arrow',16)}</button>`).join('')+'<input type="file" id="s7-file" accept=".json,application/json" hidden>'
   }
  }

  function journal(){
   const switcher=`<div class="s7-switcher">${[['notes','最近在写'],['years','年度回顾']].map(([v,name])=>`<button data-s7="${v}" aria-pressed="${part===v}">${name}</button>`).join('')}</div>`
   if(part==='years'&&!Object.keys(prefs.years).length)return switcher+row('年度回顾',actions('addYear','plus','添加年份'))+desc('添加一个年份，写下这一年的回顾。')
   if(part==='years')return switcher+row('选择年份',actions('addYear','plus','添加年份'))+
    `<select class="s7-select" aria-label="年份" id="s7-years">${Object.keys(prefs.years).sort().reverse().map(n=>`<option ${n===year?'selected':''}>${n}</option>`).join('')}</select>`+
    field('years.'+year,year+' 年回顾',800,6)+desc('在近况页的年度回顾中展示。')+
    (Object.hasOwn(prefs.years,year)?actions('deleteYear','trash','移除这段回顾','plain'):'')
   const path='notes.'+idx+'.'
   return switcher+row('近况',actions('addNote','plus','写近况'))+
    `<select class="s7-select" aria-label="选择近况" id="s7-notes">${prefs.notes.map((n,i)=>`<option value="${i}" ${i===idx?'selected':''}>${e(n.date)} · ${e(n.title)||'未命名'}</option>`).join('')}</select>`+
    field(path+'date','日期',0,0,'','date')+field(path+'title','近况标题',80)+field(path+'text','正文',5000,6,'空一行分段')+
    (prefs.notes.length>1?actions('deleteNote','trash','删除这条近况','plain'):'')
  }
  function draw(touched=false){
   releaseMedia?.();releaseMedia=null
   for(const b of nav.children)b.setAttribute('aria-current',String(key===b.dataset.section))
   const [title,,fr]=sections[key]
   box.innerHTML=`<div class="s7-section-title"><h2>${title}</h2><i lang="fr">${fr}</i></div>${body()}`
   const kind={profile:'avatar',music:'tracks',seasons:'backgrounds',companion:'face'}[key]
   const port=box.querySelector('.s7-media')
   if(port){
    const paintings={...prefs.backgrounds}
    releaseMedia=AliceMedia.mount(port,kind,prefs,s=>{
     if(s&&paintings[s]===prefs.backgrounds[s]){preview.show('home',s);return}
     if(s)paintings[s]=prefs.backgrounds[s]
     edit(s)
    },toast)
   }
   preview.show(page(touched))
  }
  const fieldValue=(node)=>node.type==='number'&&node.value?Number(node.value):node.value
  box.oninput=ev=>{
   const input=ev.target,bind=input.dataset.bind
   if(!bind)return
   const keys=bind.split('.'),name=keys.pop()
   const target=keys.reduce((a,k)=>a[k],prefs)
   target[name]=fieldValue(input)
   if(bind==='minutes'&&Number.isInteger(prefs.minutes)&&prefs.minutes>0&&
    (prefs.reminder===S.defaults().reminder||/^读了 \d+ 分钟，抬头看看远处吧。$/.test(prefs.reminder))){
    prefs.reminder=prefs.minutes===30?S.defaults().reminder:'读了 '+prefs.minutes+' 分钟，抬头看看远处吧。'
    const reminder=box.querySelector('[data-bind=reminder]')
    reminder.value=prefs.reminder;count(reminder)
   }
   if(bind==='accent'){
    for(const b of box.querySelectorAll('[data-color]'))b.setAttribute('aria-pressed',String(b.dataset.color===prefs.accent))
    box.querySelector('#s7-hex').textContent=prefs.accent
   }
   if(bind.startsWith('notes.')){
    const n=prefs.notes[idx]
    box.querySelector('#s7-notes').options[idx].textContent=n.date+' · '+(n.title||'未命名')
   }
   count(input);edit(bind.startsWith('quotes.')?name:undefined)
  }
  function count(input){
   const small=input.closest('label')?.querySelector('small')
   if(small)small.textContent=input.value.length+' / '+input.maxLength
  }
  function confirm(title,body,label,ok){
   const d=dialog(`<h2>${title}</h2>${body}<div role="alert" class="s7-dialog-error"></div>
    <div class="actions">${btn('close','','取消')}<button class="btn primary" id="s7-confirm">${label}</button></div>`,'s7-dialog')
   const confirm=d.querySelector('#s7-confirm')
   confirm.onclick=async()=>{
    confirm.disabled=true
    try{await ok(d);if(d.querySelector('#s7-confirm')===confirm)d.close()}
    catch(err){d.querySelector('.s7-dialog-error').textContent=err.message}
    finally{confirm.disabled=false}
   }
   return d
  }
  function publish(){
   const plan=S.validate(prefs)
   const changed=Object.values(sections).filter(([, , , fields])=>fields.some(k=>JSON.stringify(plan[k])!==JSON.stringify(pub[k]))).map(([name])=>name)
   const info=`<div class="s7-card"><img src="${plan.avatar||'/alice-classic/paintings/alice.webp'}" alt=""><div><b>${e(plan.nickname)}</b><span>${e(plan.title)}</span></div></div>`
   confirm('确认本机试发布？',info+'<p>'+(changed.length?'本次更新包含'+changed.join('、')+'。':'和当前本机博客的设置一致。')+'</p><p>确认后，此浏览器里的本机博客会采用这份设置。线上博客不会改变。</p>','确认试发布',async()=>{
    await flush()
    at=await S.publish(plan);pub=plan;prefs=structuredClone(pub);written=rev
    showStatus('已试发布 · '+showTime(at));draw(true)
    dialog(`<h2>已应用到本机博客</h2><p>刷新已打开的本机博客，或在新标签页查看本次效果。只有在 GitHub 提交发布文件后，访客才会看到更新。</p>
     <div class="actions">${btn('close','','继续编辑')}<button class="btn" id="s7-publish-files">准备公开发布</button><a class="btn primary" target="_blank" rel="noopener" href="/studio/preview/">查看本机博客 ${icon('arrow')}</a></div>`,'s7-dialog')
    document.querySelector('#s7-publish-files').onclick=()=>AliceHandoff(pub,dialog,btn)
   })
  }
  function replaceDraft(next,label){
   const description=`<p>${e(next.nickname)} · ${next.tracks.length} 首音乐 · ${next.notes.length} 条近况</p>
     <p>这会替换当前设置草稿。已经试发布的版本和文章稿件将保留。</p>`
   confirm(label+'？',description,'确认恢复',async()=>{
    prefs=next;idx=0;part='notes';year=Object.keys(prefs.years).sort().at(-1)||today().slice(0,4)
    draw();dirty();await flush()
    if(rev===written)toast('已恢复到草稿，可以在各栏目检查效果')
   })
  }
  function download(){
   const contents=S.backup(prefs),a=document.createElement('a')
   const url=URL.createObjectURL(new Blob([contents],{type:'application/json'}))
   a.href=url;a.download='ALICE-网站设置-'+today()+'.json'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  box.onchange=async ev=>{
   const el=ev.target
   if(el.id==='s7-file'){
    const file=el.files[0]
    if(!file)return
    el.value=''
    try{
     if(file.size>80*1048576)throw Error('请选择 80 MB 以内的设置备份')
     const value=S.restore(await file.text())
     if(!disposed&&key==='backup')replaceDraft(value,'从备份恢复设置')
    }catch(err){toast(err.message)}
   }
   if(el.id==='s7-notes'){idx=Number(el.value);draw()}
   if(el.id==='s7-years'){year=el.value;draw()}
  }
  function modify(fn){fn();draw(true);dirty()}
  function act(ev){
   const b=ev.target.closest('button')
   if(!b)return
   const {s7:k,choice,color}=b.dataset
   try{
    if(choice)return modify(()=>{prefs[b.parentElement.dataset.key]=choice})
    if(color)return modify(()=>{prefs.accent=color})
    if(!k)return
    if(k==='large')return preview.open()
    if(k==='save')return flush(true)
    if(k==='publish')return publish()
    if(k==='notes'||k==='years'){part=k;draw();return}
    if(k==='addNote'){
     if(prefs.notes.length>=100)throw Error('最多可保留 100 条近况')
     modify(()=>{prefs.notes.unshift({date:today(),title:'',text:''});idx=0})
     box.querySelector('[data-bind="notes.0.title"]').focus();return
    }
    if(k==='deleteNote')return confirm('删除这条近况？','<p>'+e(prefs.notes[idx].title||'未命名近况')+'</p>','确认删除',()=>modify(()=>{prefs.notes.splice(idx,1);idx=0}))
    if(k==='deleteYear')return confirm('移除 '+year+' 年的回顾？','<p>这年的文章和近况仍然保留。</p>','确认移除',()=>modify(()=>{
     delete prefs.years[year]
     year=Object.keys(prefs.years).sort().at(-1)||today().slice(0,4)
    }))
    if(k==='addYear'){
     if(Object.keys(prefs.years).length>=100)throw Error('最多可保留 100 个年份')
     return confirm('添加年度回顾','<label>年份<input type="number" value="'+today().slice(0,4)+'" min="1000" max="9999"></label>','添加',d=>{
      const value=d.querySelector('input').value
      if(!/^[1-9]\d{3}$/.test(value))throw Error('请输入四位数年份')
      if(Object.hasOwn(prefs.years,value))throw Error('此年份已存在，可以在年份列表中选择')
      modify(()=>{year=value;prefs.years[value]=''})
     })
    }
    if(k==='friend'){
     if(prefs.friends.length>=30)throw Error('最多可添加 30 条友链')
     modify(()=>prefs.friends.push({name:'',url:'',note:''}))
     box.querySelector('[data-bind="friends.'+(prefs.friends.length-1)+'.name"]').focus();return
    }
    if(k.startsWith('deleteFriend')){
     const i=Number(k.slice(12))
     return confirm('移除这条友链？','<p>'+e(prefs.friends[i].name||'未命名网站')+'</p>','确认移除',()=>modify(()=>prefs.friends.splice(i,1)))
    }
    if(k==='switch')return modify(()=>{prefs.companion=!prefs.companion})
    if(k==='palette')return modify(()=>{for(const f of sections.appearance[3])prefs[f]=S.defaults()[f]})
    if(k==='package')return AliceHandoff(pub,dialog,btn)
    if(k==='live'){
     b.disabled=true;toast('正在读取线上版本…')
     AliceSite.editable().then(p=>{if(!disposed&&b.isConnected)replaceDraft(p,'从线上博客恢复设置')})
       .catch(()=>toast('无法读取线上设置，请检查网络后重试')).finally(()=>b.disabled=false)
     return
    }
    if(k==='export')return download()
    if(k==='import')return box.querySelector('#s7-file').click()
    if(k==='reset')return replaceDraft(S.defaults(),'恢复默认设置')
    if(k==='revert')return replaceDraft(structuredClone(pub),'取回上次试发布的设置')
    if(['about','friends','article'].includes(k)){
     preview.show(k==='article'?'read':k)
     if(matchMedia('(max-width: 810px)').matches)preview.open()
    }
   }catch(err){toast(err.message)}
  }
  nav.onclick=ev=>{
   const b=ev.target.closest('[data-section]')
   if(!b)return
   key=b.dataset.section
   history.replaceState(null,'','#settings/'+key)
   b.scrollIntoView({block:'nearest',inline:'nearest'})
   draw();window.scrollTo(0,0)
  }
  box.addEventListener('click',act);head.addEventListener('click',act)
  const hotkey=ev=>{
   if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='s'){
    ev.preventDefault();flush(true)
   }
  }
  const onHide=()=>{if(document.hidden&&written!==rev)flush()}
  const warn=ev=>{if(written!==rev){ev.preventDefault();ev.returnValue=true}}
  document.addEventListener('keydown',hotkey);document.addEventListener('visibilitychange',onHide)
  window.addEventListener('beforeunload',warn)
  current={flush,dispose(){
   disposed=true;clearTimeout(timer);releaseMedia?.();preview.dispose()
   document.removeEventListener('keydown',hotkey);document.removeEventListener('visibilitychange',onHide)
   window.removeEventListener('beforeunload',warn);head.removeEventListener('click',act)
  }}
  draw()
  const selected=nav.querySelector('[aria-current=true]')
  if(selected.offsetLeft>nav.clientWidth-80)nav.scrollLeft=selected.offsetLeft-nav.offsetLeft-30
 }
})()

;
/* Local-only media controls. All images are decoded and re-encoded before saving. */
(() => {
  'use strict';
  const MiB = 1024 * 1024;
  const seasons = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
  const imageTypes = 'image/jpeg,image/png,image/webp';
  const icon = (name, size = 16) => window.sevenIcon(name, size);
  const portrait = p => p.avatar || '/alice-classic/paintings/alice.webp';

  function dataURL(file, mime) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reader.onabort = () => reject(new Error('无法读取文件，请重新选择。'));
      reader.readAsDataURL(file.slice(0, file.size, mime));
    });
  }

  async function readImage(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    const mime = {jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',png:'image/png'}[ext];
    if (!mime || !imageTypes.split(',').includes(mime)) throw new Error('请选择 JPG、PNG 或 WebP 图片。');
    if (file.size > 20 * MiB) throw new Error('图片超过了 20 MB，请先缩小图片。');
    const img = new Image();
    img.src = await dataURL(file, mime);
    try { await img.decode(); }
    catch { throw new Error('这张图片无法读取，请换一张。'); }
    if (img.naturalWidth * img.naturalHeight > 50000000) throw new Error('图片分辨率过高，请先缩小图片。');
    return img;
  }

  function painting(img) {
    // Keep the original aspect ratio so object-fit can frame the scene independently on mobile.
    const canvas = document.createElement('canvas');
    let scale = Math.min(1, 2160 / Math.max(img.naturalWidth, img.naturalHeight));
    for (const quality of [.9, .84, .8, .76]) {
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL('image/webp', quality);
      if (url.length < 2 * MiB * 4 / 3) return url;
      scale *= .8;
    }
    throw new Error('图片压缩后仍超过 2 MB，请换一张。');
  }

  function openCrop(img, label, replace, done) {
    const pop = document.createElement('dialog');
    pop.className = 'am am-crop';
    pop.setAttribute('aria-label', '裁剪' + label);
    pop.innerHTML = `
      <div class="am-head"><h2>裁剪${label}</h2>
        <button type="button" class="am-tool" data-exit aria-label="关闭">${icon('x', 18)}</button>
      </div>
      <p>拖动图片或按方向键调整位置</p>
      <div class="am-stage">
        <canvas width="512" height="512" tabindex="0" aria-label="裁剪区域，可用方向键移动图片"></canvas>
      </div>
      <div class="am-zoom"><span>缩放</span><input aria-label="缩放" type="range" min="100" max="350" value="100"><output>100%</output></div>
      <div class="am-buttons">
        <button type="button" class="am-link" data-replace>重新选择</button>
        <button type="button" class="am-choice" data-exit>取消</button>
        <button type="button" class="am-choice am-apply" data-apply>确认裁剪</button>
      </div>`;
    document.body.append(pop);
    const canvas = pop.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const slider = pop.querySelector('input');
    const box = canvas.width;
    const fit = box / Math.min(img.naturalWidth, img.naturalHeight);
    let x = 0, y = 0, zoom = 1, drag = null;
    const bound = (n, size) => Math.min((size-box)/2, Math.max((box-size)/2, n));
    function draw() {
      const w = img.naturalWidth * fit * zoom, h = img.naturalHeight * fit * zoom;
      x = bound(x, w);
      y = bound(y, h);
      ctx.clearRect(0, 0, box, box);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (box - w)/2 + x, (box - h)/2 + y, w, h);
    }
    slider.oninput = () => {
      const next = Number(slider.value) / 100;
      x *= next / zoom;
      y *= next / zoom;
      zoom = next;
      pop.querySelector('output').value = slider.value + '%';
      draw();
    };
    canvas.onpointerdown = e => {
      if (drag || e.button !== 0) return;
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY };
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const ratio = box / canvas.getBoundingClientRect().width;
      x += (e.clientX - drag.x) * ratio;
      y += (e.clientY - drag.y) * ratio;
      drag.x = e.clientX;
      drag.y = e.clientY;
      draw();
    };
    canvas.onlostpointercapture = () => { drag = null; };
    canvas.onkeydown = e => {
      const d = {ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]}[e.key];
      if (!d) return;
      e.preventDefault();
      x += d[0] * (e.shiftKey ? 24 : 4);
      y += d[1] * (e.shiftKey ? 24 : 4);
      draw();
    };
    for (const button of pop.querySelectorAll('[data-exit]')) button.onclick = () => pop.close();
    pop.querySelector('[data-replace]').onclick = () => { pop.close(); replace(); };
    pop.querySelector('[data-apply]').onclick = () => {
      const src = canvas.toDataURL('image/webp', .94);
      pop.close();
      done(src);
    };
    pop.onclose = () => pop.remove();
    draw();
    pop.showModal();
    canvas.focus({preventScroll:true});
    return pop;
  }

  function dropZone(target, handler) {
    target.ondragover = e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      target.classList.add('am-over');
    };
    target.ondragleave = e => {
      if (!target.contains(e.relatedTarget)) target.classList.remove('am-over');
    };
    target.ondrop = e => {
      e.preventDefault();
      target.classList.remove('am-over');
      if (e.dataTransfer.files.length) handler([...e.dataTransfer.files]);
    };
  }

  function mount(host, kind, prefs, change, notify) {
    host.classList.add('am');
    let closed = false, busy = false, crop, stop;
    // Retain the uncut portrait only while this form is mounted.
    let original = null;
    const picker = document.createElement('input');
    picker.hidden = true;
    picker.type = 'file';
    picker.accept = imageTypes;
    picker.tabIndex = -1;
    const panel = document.createElement('div');
    host.replaceChildren(picker, panel);
    const find = selector => panel.querySelector(selector);
    let choose;
    picker.onchange = () => {
      if (picker.files.length) choose([...picker.files]);
      picker.value = '';
    };
    function select(handler, open = true) {
      if (busy) return;
      choose = handler;
      if (open) picker.click();
    }
    async function process(job) {
      if (closed || busy) return;
      busy = true;
      host.setAttribute('aria-busy','true');
      try { await job(); }
      catch (err) { if (!closed) notify(err.message); }
      finally { busy = false; host.removeAttribute('aria-busy'); }
    }
    function renderFace() {
      const face = kind === 'face', label = face ? '陪伴形象' : '头像';
      panel.className = 'am-face';
      panel.innerHTML = `
        <button type="button" class="am-portrait" aria-label="选择${label}图片">
          <img alt="当前${label}"><span>${icon('camera', 14)}</span>
        </button>
        <div>
          <div class="am-buttons">
            <button type="button" class="am-choice" data-pick>更换${label}</button>
            <button type="button" class="am-link" data-reset ${prefs[kind] ? '' : 'disabled'}>${face?'跟随头像':'恢复默认'}</button>
          </div>
          ${prefs[kind]
            ? '<button type="button" class="am-link am-recrop" data-recrop>重新裁剪</button>'
            : '<small>JPG、PNG 或 WebP，可裁剪</small>'}
        </div>`;
      find('img').src = prefs[kind] || portrait(prefs);
      const update = src => {
        if (closed) return;
        prefs[kind] = src;
        renderFace();
        change();
      };
      const edit = img => {
        if (closed) return;
        crop = openCrop(img, label, () => select(upload), src => {
          original = img;
          update(src);
        });
      };
      const upload = ([file]) => process(async () => edit(await readImage(file)));
      select(upload, false);
      find('.am-portrait').onclick = find('[data-pick]').onclick = () => select(upload);
      find('[data-reset]').onclick = () => { original = null; update(''); };
      if (prefs[kind]) find('[data-recrop]').onclick = () => process(async () => {
        if (original) return edit(original);
        const img = new Image();
        img.src = prefs[kind];
        try { await img.decode(); }
        catch { throw new Error('这张图片无法读取，请换一张。'); }
        edit(img);
      });
      dropZone(panel, upload);
    }

    function renderSeasons() {
      panel.className = 'am-seasons';
      panel.innerHTML = `
        <div class="am-grid"></div>
        <p>点击画面预览对应季节。可拖入横向 JPG、PNG 或 WebP 图片，每张 20 MB 以内。</p>`;
      for (const [s, label] of Object.entries(seasons)) {
        const tile = document.createElement('div');
        tile.className = 'am-tile';
        tile.innerHTML = `
          <button type="button" class="am-scene" aria-label="预览${label}季背景">
            <img alt=""><span>${label}</span>
          </button>
          <div class="am-buttons">
            <button type="button" data-pick class="am-link" aria-label="更换${label}季背景">${icon('image', 14)}更换</button>
            <button type="button" data-reset class="am-tool" aria-label="恢复${label}季背景" title="恢复默认" ${prefs.backgrounds[s] ? '' : 'disabled'}>${icon('reset', 14)}</button>
          </div>`;
        tile.querySelector('img').src = prefs.backgrounds[s] || '/alice-classic/paintings/' + s + '-small.webp';
        const update = src => {
          if (closed) return;
          prefs.backgrounds[s] = src;
          renderSeasons();
          change(s);
        };
        const upload = ([file]) => process(async () => {
          const img = await readImage(file);
          if (!closed) update(painting(img));
        });
        if (s === 'spring') select(upload, false);
        tile.querySelector('[data-pick]').onclick = () => select(upload);
        tile.querySelector('[data-reset]').onclick = () => update('');
        tile.querySelector('.am-scene').onclick = () => change(s);
        dropZone(tile, upload);
        find('.am-grid').append(tile);
      }
    }

    if (kind === 'tracks') {
      picker.accept = '.mp3,.m4a,.wav,.aac,.ogg';
      picker.multiple = true;
      stop = music(panel, prefs, change, notify, select, process, () => closed);
    }
    else if (kind === 'backgrounds') renderSeasons();
    else renderFace();

    return () => {
      closed = true;
      original = null;
      if (crop?.open) crop.close();
      stop?.();
      host.removeAttribute('aria-busy');
      host.classList.remove('am');
      host.replaceChildren();
    };
  }

  const audioTypes = new Map([
    ['mp3','audio/mpeg'], ['wav','audio/wav'], ['m4a','audio/mp4'],
    ['ogg','audio/ogg'], ['aac','audio/aac']
  ]);
  function audioSize(src) {
    if (!src.startsWith('data:')) return 0;
    const encoded = src.length - src.indexOf(',') - 1;
    return encoded / 4 * 3 - (src.endsWith('==') ? 2 : src.endsWith('=') ? 1 : 0);
  }
  function checkPlayable(src) {
    return new Promise((resolve, reject) => {
      const sample = new Audio();
      function finish(ok) {
        clearTimeout(timeout);
        sample.onloadedmetadata = sample.onerror = null;
        sample.removeAttribute('src');
        sample.load();
        if (ok) resolve();
        else reject(new Error('浏览器无法读取这首音乐，建议换用 MP3。'));
      }
      const timeout = setTimeout(() => finish(false), 12000);
      sample.onloadedmetadata = () => finish(true);
      sample.onerror = () => finish(false);
      sample.preload = 'metadata';
      sample.src = src;
    });
  }

  function music(panel, prefs, change, notify, select, process, closed) {
    panel.className = 'am-music';
    panel.innerHTML = `
      <button type="button" class="am-drop">
        ${icon('upload', 21)}
        <b>拖入音乐，或点击选择</b>
        <small>MP3 · M4A · WAV · AAC · OGG</small>
        <small>每首 15 MB 以内，最多 10 首</small>
      </button>
      <div class="am-tools">
        <small aria-live="polite"></small>
        <button type="button" data-restore class="am-link">${icon('reset', 14)}恢复内置曲目</button>
      </div>
      <ol></ol>
      <p>点击曲名即可修改。请使用自己有权分享的音乐。</p>`;
    const drop = panel.querySelector('.am-drop');
    const status = panel.querySelector('.am-tools small');
    const restore = panel.querySelector('[data-restore]');
    const list = panel.querySelector('ol');
    const bytesUsed = () => prefs.tracks.reduce((n,t) => n + audioSize(t.src), 0);
    const missing = () => window.AliceState.defaults().tracks.filter(
      track => !prefs.tracks.some(t => t.src === track.src)
    );
    const player = new Audio();
    player.preload = 'none';
    let current = null;

    function stop() {
      current = null;
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    function playing() {
      for (const [index,row] of Array.from(list.children).entries()) {
        const active = prefs.tracks[index] === current;
        row.classList.toggle('am-active', active);
        const btn = row.querySelector('[data-play]');
        const on = active && !player.paused;
        const label = (on ? '暂停' : '试听') + '第' + (index+1) + '首';
        btn.setAttribute('aria-label', label);
        btn.title = label;
        btn.innerHTML = icon(on ? 'pause' : 'play');
      }
    }
    player.onpause = player.onplay = playing;
    player.onended = () => { current = null; playing(); };
    player.ontimeupdate = () => {
      const seek = list.querySelector('.am-active input[type="range"]');
      if (seek && player.duration) seek.value = Math.round(player.currentTime / player.duration * 1000);
    };
    async function audition(track) {
      if (current !== track) {
        current = track;
        player.src = track.src;
      }
      else if (!player.paused) { player.pause(); return; }
      try { await player.play(); }
      catch (err) {
        if (closed() || current !== track || err.name === 'AbortError') return;
        stop();
        playing();
        notify('这首音乐无法播放，请检查文件。');
      }
    }
    function draw() {
      list.replaceChildren();
      const tracks = prefs.tracks;
      status.textContent = tracks.length + ' 首 · 自选 ' + Number((bytesUsed() / MiB).toFixed(1)) + ' / 40 MB';
      restore.disabled = !missing().length;
      tracks.forEach((track, i) => {
        const row = document.createElement('li');
        row.innerHTML = `
          <button type="button" class="am-play" data-play></button>
          <div class="am-track">
            <input type="text" maxlength="60" aria-label="第${i+1}首曲名" placeholder="曲名">
            <small></small>
          </div>
          <div class="am-buttons">
            <button type="button" class="am-tool" data-up aria-label="上移第${i+1}首" title="上移" ${i ? '' : 'disabled'}>${icon('up')}</button>
            <button type="button" class="am-tool" data-down aria-label="下移第${i+1}首" title="下移" ${i < tracks.length-1 ? '' : 'disabled'}>${icon('down')}</button>
            <button type="button" class="am-tool" data-remove aria-label="删除第${i+1}首" title="删除">${icon('trash')}</button>
          </div>
          <input type="range" aria-label="试听进度" min="0" max="1000" value="0">`;
        const name = row.querySelector('input[type="text"]');
        name.value = track.name;
        name.onfocus = () => name.select();
        name.oninput = () => {
          const next = name.value.trim();
          if (next && next !== track.name) {
            track.name = next;
            change();
          }
        };
        name.onblur = () => { name.value = track.name; };
        name.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); name.blur(); } };
        const size = audioSize(track.src);
        row.querySelector('small').textContent = size ?
          '本地音乐 · ' + (size / MiB).toFixed(1) + ' MB' : '内置 · ' + track.description;
        row.querySelector('[data-play]').onclick = () => audition(track);
        const seek = row.querySelector('input[type="range"]');
        seek.oninput = () => {
          if (current === track && Number.isFinite(player.duration)) player.currentTime = player.duration * seek.value / 1000;
        };
        function move(pos) {
          [tracks[i], tracks[pos]] = [tracks[pos], tracks[i]];
          draw();
          change();
          const button = list.children[pos].querySelector(pos < i ? '[data-up]' : '[data-down]');
          (button.disabled ? list.children[pos].querySelector('[data-play]') : button).focus({preventScroll:true});
        }
        row.querySelector('[data-up]').onclick = () => move(i-1);
        row.querySelector('[data-down]').onclick = () => move(i+1);
        row.querySelector('[data-remove]').onclick = () => {
          if (size && !window.confirm('从歌单移除《' + track.name + '》？本机原文件会保留。')) return;
          if (current === track) stop();
          tracks.splice(i, 1);
          draw();
          change();
        };
        list.append(row);
      });
      playing();
      player.ontimeupdate();
    }
    function upload(files) {
      process(async () => {
        const added = [];
        let used = bytesUsed();
        drop.disabled = restore.disabled = true;
        list.inert = true;
        try {
          if (files.length + prefs.tracks.length > 10) throw new Error('歌单最多放 10 首音乐。');
          for (const file of files) {
            const mime = audioTypes.get(file.name.split('.').pop().toLowerCase());
            if (!mime) throw new Error('请选择 MP3、M4A、WAV、AAC 或 OGG 音频。');
            if (!file.size || file.size > 15 * MiB) throw new Error('音乐文件为空或超过 15 MB，请重新选择。');
            used += file.size;
            if (used > 40 * MiB) throw new Error('本地音乐总量超过了 40 MB，请先移除部分曲目。');
            status.textContent = '正在读取 ' + (added.length+1) + ' / ' + files.length;
            const src = await dataURL(file, mime);
            if (closed()) return;
            window.AliceState.validateAudio(src);
            await checkPlayable(src);
            if (closed()) return;
            const name = file.name.replace(/\.[^.]+$/, '').trim().slice(0,60).replace(/[\uD800-\uDBFF]$/, '') || '未命名曲目';
            added.push({name, description:'本地音乐', en:'Local music', src});
          }
          prefs.tracks.push(...added);
          change();
          notify('已加入 ' + added.length + ' 首音乐');
        }
        finally {
          if (!closed()) {
            drop.disabled = list.inert = false;
            draw();
          }
        }
      });
    }
    select(upload, false);
    drop.onclick = () => select(upload);
    dropZone(drop, upload);
    restore.onclick = () => {
      const add = missing();
      if (add.length + prefs.tracks.length > 10) return notify('歌单最多 10 首，请先留出 ' + add.length + ' 个位置。');
      prefs.tracks.push(...add);
      draw();
      change();
    };
    draw();
    return stop;
  }

  window.AliceMedia = {mount};
})();

;(async function(){
 if(!window.ALICE_TRIAL){
   try{window.ALICE_PREFS=await AliceSite.read()}catch{window.ALICE_PREFS=AliceState.defaults()}
 }
// Progressive enhancement for an existing Giscus thread. No comment API or account access.
;(() => {
  'use strict'
  const board='https://github.com/latalealice/latalealice.github.io/discussions'
  const session=new Map()
  let current=null

  // Never trust an arbitrary URL sent across frames. Build the target from the
  // thread number in the current Giscus embed and our own repository address.
  window.addEventListener('message',event=>{
    if(event.origin!=='https://giscus.app'||!current?.root.isConnected)return
    const frame=current.box.querySelector('.giscus iframe')
    if(!frame||frame.contentWindow!==event.source)return
    const item=event.data?.giscus?.discussion
    if(!item)return
    const number=String(item.number??'')
    if(!/^[1-9]\d{0,11}$/.test(number))return
    if(item.url&&item.url!==board+'/'+number)return
    current.link.href=board+'/'+number
    current.link.textContent=current.english?'Open thread on GitHub ↗':'在 GitHub 查看讨论 ↗'
    current.link.removeAttribute('title')
  })

  window.aliceDiscussion=(term,lang)=>{
    const box=document.querySelector('.comments[data-term]')
    if(!box||term!=='ALICE / '+box.dataset.term)return
    const host=box.querySelector('.giscus')
    if(!host)return
    const english=lang==='en'
    if(current?.box===box&&current.root.isConnected&&current.english===english)return
    const t=(cn,en)=>english?en:cn
    const key='alice.talk.session.v1:'+term
    const root=document.createElement('div')
    root.className='alice-talk'
    function child(parent,tag,cl,label){
      const el=document.createElement(tag)
      el.className='at-'+cl
      if(label)el.textContent=label
      if(tag==='button')el.type='button'
      parent.append(el)
      return el
    }
    const intro=child(root,'p','intro',t('登录 GitHub 后可在下方留言。要回复某位读者，请在对应的评论下选择回复。','Sign in with GitHub below to comment. To reply to someone, use Reply beneath their comment.'))
    const controls=child(root,'div','controls')
    const toggle=child(controls,'button','toggle')
    toggle.setAttribute('aria-controls','alice-talk-draft')
    const link=child(controls,'a','thread',t('在 GitHub 查找讨论 ↗','Find thread on GitHub ↗'))
    link.href=board+'?discussions_q='+encodeURIComponent('category:Announcements in:title "'+term+'"')
    link.rel='noopener noreferrer'
    link.target='_blank'
    link.title=t('首条留言后才会创建讨论。','A discussion appears after the first comment.')
    const panel=child(root,'div','panel')
    panel.id='alice-talk-draft'
    panel.hidden=true
    const draft=child(panel,'textarea','draft')
    draft.rows=4
    draft.maxLength=6000
    draft.placeholder=t('写下回复，复制后粘贴到下方的评论区。','Draft a reply, then copy and paste it into the thread below.')
    draft.setAttribute('aria-label',t('回复草稿','Reply draft'))
    draft.setAttribute('aria-describedby','alice-talk-help')
    const help=child(panel,'p','help')
    help.id='alice-talk-help'
    const actions=child(panel,'div','actions')
    const status=child(actions,'span','status')
    status.setAttribute('role','status')
    const clear=child(actions,'button','clear',t('清空','Clear'))
    const copy=child(actions,'button','copy',t('复制草稿','Copy draft'))
    const explain=stored=>{
      help.textContent=stored
        ?t('草稿只在本标签页暂存。复制后请在评论区粘贴并发送。','Drafts stay in this tab only. Paste and send your reply in the thread below.')
        :t('浏览器无法暂存。离开前请复制，草稿不会自动发送。','Tab storage unavailable. Copy before leaving. This draft is never sent automatically.')
    }
    function refresh(){
      toggle.textContent=!panel.hidden?t('收起草稿','Close draft'):draft.value?t('继续起草','Resume draft'):t('起草回复','Draft a reply')
      toggle.setAttribute('aria-expanded',String(!panel.hidden))
      clear.disabled=!draft.value
      copy.disabled=!draft.value.trim()
    }
    try{
      draft.value=session.get(key)??sessionStorage.getItem(key)??''
      explain(true)
    }catch{
      draft.value=session.get(key)||''
      explain(false)
    }
    refresh()
    toggle.addEventListener('click',()=>{
      panel.hidden=!panel.hidden
      refresh()
      if(!panel.hidden)draft.focus()
    })
    function update(){
      status.textContent=''
      if(draft.value)session.set(key,draft.value)
      else session.delete(key)
      try{
        if(draft.value)sessionStorage.setItem(key,draft.value)
        else sessionStorage.removeItem(key)
        explain(true)
      }catch{explain(false)}
      refresh()
    }
    draft.addEventListener('input',update)
    clear.addEventListener('click',()=>{
      draft.value=''
      update()
      draft.focus()
    })
    copy.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(draft.value)
        status.textContent=t('已复制，尚未发送。','Copied. Not sent.')
      }catch{
        draft.focus()
        draft.select()
        status.textContent=t('已选中，请手动复制。','Selected. Copy manually.')
      }
    })
    const before=box.querySelector(':scope > .alice-talk, :scope > p')
    if(before)before.replaceWith(root)
    else box.insertBefore(root,host)
    current={root,box,link,english}
  }
})()

;
// Local-only fallback. Shared counts, when available, must have a distinct label.
;(()=>{
 const key='alice.reading.events.v5',off='alice.reading.paused.v5'
 const local=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
 const day=ms=>new Date(ms+28800000).toISOString().slice(0,10)
 const supported=()=>{try{return !!localStorage}catch{return false}}
 const privateMode=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true
 const enabled=()=>supported()&&!privateMode()&&localStorage.getItem(off)!=='1'
 let current='/',language='zh',pending=false
 const eligible=path=>path==='/'||/^\/(?:posts|publication)\/[\w-]+\/?$/.test(path)||/^\/#\/[a-z]+$/.test(path)
 function record(path){
  if(!enabled()||!eligible(path)||/bot\b|crawler|spider|headlesschrome|prerender/i.test(navigator.userAgent))return
  const now=Date.now(),dayKey=day(now),min=day(now-29*86400000),all=local()
  const row=all[path]??={at:0,total:0,days:{}}
  if(now-row.at<30000)return
  row.at=now;row.total++;row.days[dayKey]=(row.days[dayKey]||0)+1
  for(const o of Object.values(all))for(const date of Object.keys(o.days))if(date<min)delete o.days[date]
  localStorage.setItem(key,JSON.stringify(all))
 }
 function draw(){
  const zh=language==='zh',available=supported(),active=enabled(),all=local()
  const el=document.querySelector('.visits'),line=document.querySelector('.edition-count')
  if(line){
   line.hidden=!active
   line.textContent=(zh?'本浏览器阅读 ':'Reads in this browser ')+(Number(all[current]?.total)||0)
  }
  if(!el)return
  const total=Object.values(all).reduce((sum,a)=>sum+(Number(a?.total)||0),0)
  const intro=active?(zh?'本浏览器浏览 '+total+' 次':'Views in this browser '+total):(zh?'本浏览器统计已关闭':'Browser counting off')
  el.textContent=intro
  const b=document.createElement('button')
  b.type='button';b.className='edition-option'
  b.textContent=zh?'统计设置':'Counting preferences'
  const info=document.createElement('span')
  info.hidden=true;info.className='edition-privacy'
  info.textContent=(available&&!privateMode())?(zh?'只在此浏览器记录公开页面的打开次数，30 秒内重复刷新只计一次。':'Only this browser keeps counts. Refreshes within 30 seconds count once.'):(zh?'已遵循浏览器隐私设置。':'Browser privacy preferences respected.')
  if(available&&!privateMode()){
   const toggle=document.createElement('button')
   toggle.className='edition-option';toggle.type='button'
   toggle.textContent=active?(zh?'关闭统计':'Turn off'):(zh?'开启统计':'Turn on')
   toggle.onclick=()=>{try{localStorage.setItem(off,active?'1':'0');draw();window.dispatchEvent(new Event('alice-reading-toggle'))}catch{}}
   info.append(toggle)
   const clear=document.createElement('button')
   clear.className='edition-option';clear.type='button';clear.textContent=zh?'清除记录':'Clear counts'
   clear.onclick=()=>{if(confirm(zh?'清除此浏览器里的阅读统计和花园点亮记录？书签与草稿会保留。':'Clear counts and garden highlights in this browser? Bookmarks and drafts will stay.')){localStorage.removeItem(key);draw();window.dispatchEvent(new Event('alice-reading-clear'))}}
   info.append(clear)
  }
  b.setAttribute('aria-expanded','false')
  b.onclick=()=>{info.hidden=!info.hidden;b.setAttribute('aria-expanded',String(!info.hidden))}
  el.append(' ',b,info)
 }
 window.aliceTraffic=(path,lang,preserve)=>{
  current=path;language=lang
  try{
   if(!preserve){pending=document.visibilityState!=='visible';if(!pending)record(current)}
   draw()
  }catch{/* Reading never depends on storage availability. */}
 }
 document.addEventListener('visibilitychange',()=>{
  if(!pending||document.visibilityState!=='visible')return
  pending=false
  try{record(current);draw()}catch{}
 })
 window.aliceReport=days=>{
  const all=local(),now=Date.now()
  const series=Array.from({length:days},(_,i)=>({date:day(now-(days-1-i)*86400000),views:0}))
  const pages=Object.entries(all).filter(([p])=>eligible(p)).map(([path,entry])=>{
   let views=0
   for(const o of series){const n=Number(entry?.days?.[o.date])||0;o.views+=n;views+=n}
   return {path,views,total:Number(entry?.total)||0}
  })
  return {days,series,views:series.reduce((n,d)=>n+d.views,0),pages,active:enabled()}
 }
})()

;
'use strict';
const paperDir='/alice-classic/';
;
'use strict';
const $ = (s, p=document) => p.querySelector(s);
const $$ = (s,p=document) => Array.from(p.querySelectorAll(s));
const cfg = window.ALICE, posts = window.BLOG_POSTS || [];
for(const item of window.ALICE_WRITING||[]){
 if(!/^note-[a-f0-9]{12}$/.test(item.slug)||!/^\/posts\/[\w-]+\/$/.test(item.canonical)||posts.some(p=>p.slug===item.slug))continue
 const post={...item,studio:true,text:String(item.text||''),words:String(item.text||'').replace(/\s/g,'').length,tags:item.tags||[],excerpt:item.subtitle||'',links:[],aliases:[],toc:[],stage:'seed',html:''}
 if(!['spring','summer','autumn','winter'].includes(post.cover))post.cover='spring'
 if(document.body.dataset.entry==='/post/'+post.slug){
  const body=document.getElementById('studio-content')
  if(body){
   post.toc=Array.from(body.querySelectorAll('h2,h3'),(h,i)=>{
    h.id='studio-section-'+i
    return {id:h.id,level:Number(h.tagName[1]),title:h.textContent.trim()}
   })
   post.html=body.innerHTML
  }
 }
 posts.unshift(post)
}
if(window.ALICE_WRITING?.length)posts.sort((a,b)=>b.date.localeCompare(a.date))

const esc = text => String(text??'').replace(/[<>&"']/g, c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const defaults = window.AliceState.defaults()
  const prefs = window.ALICE_PREFS || defaults
  const embedded = !!window.ALICE_TRIAL || !!window.ALICE_EMBEDDED
  const author = prefs.nickname.trim() || defaults.nickname
  const title = prefs.title.trim() || defaults.title
  const signature = author === 'ALICE' ? 'Alice' : author
  const profile = () => esc(prefs.bio === defaults.bio ?
    t(prefs.bio, 'A garden of books, stories, and small things I’d like to remember.') : prefs.bio)

  // File origins may share a storage area. Isolate the trial reader, and keep
  // the embedded preview's controls in memory until the next render.
  const temporary = new Map()
  const read = key => {
    if (embedded) return temporary.get(key) ?? null
    try { return localStorage.getItem('alice.' + key) } catch { return null }
  }
  const save = (key, value) => {
    if (embedded) return temporary.set(key, String(value))
    try { localStorage.setItem('alice.' + key, value) } catch {}
  }
  const forget = key => {
    if (embedded) return temporary.delete(key)
    try { localStorage.removeItem('alice.' + key) } catch {}
  }
  const companionHidden = () => !prefs.companion || read('companion') === 'hidden'
  const reminderDelay = (Number(prefs.minutes) || 30) * 60000
  const reminderText = () => prefs.reminder === defaults.reminder
    ? t(prefs.reminder, 'A half hour of reading. Rest your eyes for a moment.')
    : prefs.reminder

  function reminderSample() {
    if (window.ALICE_PANEL !== 'companion') return ''
    return `<p class="reminder-sample"><b>${Number(prefs.minutes)} ${t('分钟','min')}</b>${esc(reminderText())}</p>`
  }
  function scheduleReminder() {
    clearTimeout(reminderTimer)
    if (document.hidden || (!activePost && section !== 'read') || companionHidden()) return
    reminderTimer = setTimeout(() => {
      if (!document.hidden && !companionHidden() && reminderText()) toast(reminderText())
      scheduleReminder()
    }, reminderDelay)
  }
  // Use one short object URL per uploaded picture for all its responsive
  // variants. Convert the larger audio data only when a song is requested.
  function mediaURL(src) {
    const split = src.indexOf(',')
    const data = atob(src.slice(split + 1))
    const bytes = new Uint8Array(data.length)
    for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i)
    return URL.createObjectURL(new Blob([bytes], { type:src.slice(5, src.indexOf(';')) }))
  }
  const originals = new Set(defaults.tracks.map(track => track.src))
  cfg.tracks = prefs.tracks.filter(track => originals.has(track.src) || AliceSite.asset(track.src,'audio') ||
    /^data:audio\/[\w.+-]+;base64,/i.test(track.src)).map(track => ({ ...track }))
  const trackSource = track => track.src.startsWith('data:') ?
    (track.localURL ??= mediaURL(track.src)) : track.src
  const artwork = new Map()
  for (const [key, src] of Object.entries({ ...prefs.backgrounds, alice:prefs.avatar, companion:prefs.face })) {
    if (AliceSite.asset(src,'image'))artwork.set(key,src)
    else if (/^data:image\/(png|webp|jpe?g|gif|avif);base64,/i.test(src)) {
      try { artwork.set(key, mediaURL(src)) } catch {}
    }
  }

  function publicLink(value) {
    try {
      const uri = new URL(value)
      if (/^https?:$/.test(uri.protocol) && !uri.username && !uri.password) return uri.href
    } catch {}
    return ''
  }
  cfg.author = author
  cfg.friends = prefs.friends.map(item => ({ ...item, url:publicLink(item.url) }))
    .filter(item => item.url && item.name.trim())
  function contactLinks() {
    const home = publicLink(prefs.homepage)
    const label = home && new URL(home).hostname === 'github.com' ? 'GitHub' : t('个人主页','Homepage')
    const email = /^[^\s?&<>@]+@[^\s?&<>@]+$/.test(prefs.email) ? prefs.email : ''
    return (home ? `<a href="${esc(home)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '') +
      (email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '')
  }
  function friendLinks() {
    return cfg.friends.length ? `<section class="profile-links">
      <h3>${jump('friends',t('友情链接','Friends'))}</h3>
      ${cfg.friends.map(item => `<a class="friend" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
        ${esc(item.name)} ↗${item.note ? `<p>${esc(item.note)}</p>` : ''}
      </a>`).join('')}</section>` : ''
  }
let lang=read('lang')==='en'?'en':'zh';
const t=(zh,en)=>lang==='en'?en:zh;
const film=window.matchMedia('(prefers-reduced-motion: reduce)');
const doc=document.documentElement;
doc.dataset.font = prefs.font
  doc.toggleAttribute('data-embedded', embedded)
  doc.toggleAttribute('data-custom-name', author !== defaults.nickname)
  doc.toggleAttribute('data-custom-cover', title !== defaults.title ||
    prefs.subtitle !== defaults.subtitle || Object.values(prefs.quotes).some(text => text.length > 28))
  const systemMode = matchMedia('(prefers-color-scheme: dark)')
  const themeKey = 'theme'
  function applyTheme() {
    const base = prefs.theme === 'auto' ? (systemMode.matches ? 'dark' : 'light') : prefs.theme
    doc.dataset.theme = read(themeKey) || base
  }
  applyTheme()
  systemMode.addEventListener('change', () => {
    if (prefs.theme === 'auto' && !read(themeKey)) {
      applyTheme()
      drawHeader()
    }
  })
  if (/^#[a-f0-9]{6}$/i.test(prefs.accent) && prefs.accent !== defaults.accent) {
    // Keep the selected hue legible when the paper switches between day and night.
    const color = [1,3,5].map(pos => parseInt(prefs.accent.slice(pos, pos + 2), 16))
    function readable(target) {
      const channels = color.slice()
      for (let i = 0; i < 20; i++) {
        const [r, g, b] = channels.map(v => (v / 255 <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4))
        const light = r * .2126 + g * .7152 + b * .0722
        if (target === 0 ? light <= .165 : light >= .245) break
        channels.forEach((v, n) => { channels[n] = Math.round(v + (target - v) * .1) })
      }
      return 'rgb(' + channels.join(',') + ')'
    }
    doc.style.setProperty('--day-accent', readable(0))
    doc.style.setProperty('--night-accent', readable(255))
    doc.dataset.tint = prefs.accent
  }
  document.querySelector('meta[name="author"]')?.setAttribute('content', author)
  document.querySelector('meta[name="description"]')?.setAttribute('content', prefs.bio)
  function coverHeading() {
    if (title === defaults.title) return '<h1 lang="fr">À la recherche <em>du temps perdu</em></h1>'
    return `<h1 class="custom-heading">${esc(title)}</h1>`
  }
const names={
  academic:['原主页','Original','Ancien site'],
  now:['近况','Journal','Maintenant'],read:['在桥边','By the Bridge','Au bord du pont'],home:['首页','Home','Accueil'],garden:['花园','Garden','Jardin'],posts:['文章','Essays','Écrits'],
  books:['书房','Library','Bibliothèque'],archive:['年轮','Archive','Archives'],about:['关于','About','À propos'],
  more:['更多','More','Plus'],gallery:['画册','Album','Galerie'],fragments:['碎片','Moments','Fragments'],
  guestbook:['留言','Guestbook',"Livre d’or"],friends:['邻居','Friends','Amis'],fiction:['文集','Fiction','Œuvres'],
  film:['光影','Cinema','Cinéma'],random:['随机漫游','Wander','Flânerie'],post:['文章','Article','Écrit']
};
const seasons=[
  ['spring','春日','Spring','Printemps','春日花园','Garden in bloom'],
  ['summer','夏日','Summer','Été','睡莲池畔','The lily pond'],
  ['autumn','秋日','Autumn','Automne','果园小径','In the orchard'],
  ['winter','冬日','Winter','Hiver','雪后河湾','A bend in the river']
];
const quotes=[
 ['花开时，连旧日的信纸也有了香气。','In bloom, even an old letter carries a fragrance.'],
 ['水面留住的光，比一个夏天更长。','Light lingers on the water longer than summer.'],
 ['风翻过一页，落叶便有了去处。','A page turns in the wind. A leaf finds its place.'],
 ['记忆是时间开出的花。','Memories are the flowers of time.']
];
const stageName=s=>({seed:t('幼苗','Seed'),sprout:t('生长中','Growing'),tree:t('常青树','Evergreen')})[s];
const category=c=> t(c,({故事:'Stories',学习笔记:'Study notes',读书笔记:'Reading',随笔:'Essays',小说:'Fiction',光影:'Cinema',科研笔记:'Research',技术:'Code',碎片:'Fragments'})[c]||c);
function seasonNow(){return Math.floor(((new Date().getMonth()+10)%12)/3)}
function daylight(){
 const h=new Date().getHours();
 return h<5||h>=20?3:h<9?0:h<17?1:2;
}
const lights=[['清晨','Dawn'],['白昼','Day'],['黄昏','Dusk'],['夜晚','Night']];
const initialSeason=seasons.findIndex(s=>s[0]===window.ALICE_SEASON)
let chosen=initialSeason<0?null:initialSeason, period=null;
for(const [i,[key]] of seasons.entries()){
  const quote = prefs.quotes[key]
  if (typeof quote === 'string' && quote !== quotes[i][0]) quotes[i] = [quote,quote]
}
const current=()=>chosen??seasonNow();
const phase=()=>period??daylight();
const pick=(key)=>t(...names[key]);
const art=key=>picturePath(key);
const pictures=()=>seasons.map(s=>({src:art(s[0]),title:s[4],en:s[5],fr:s[3]})).concat(cfg.album);
const img=(key,alt='',extra='')=>picture(key,alt,extra);
const href=p=>embedded&&!p.studio?'#/post/'+p.slug:p.canonical||p.original||'#/post/'+p.slug;
const icons={
 search:'<circle cx="10.4" cy="10.4" r="7.6"/><path d="m16 16 6 6"/>',
 moon:'<path d="M21.2 14.5a9.4 9.4 0 0 1-11.7-11.7 9.5 9.5 0 1 0 11.7 11.7Z"/>',
 sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.3 4.3l2.1 2.1m11.2 11.2 2.1 2.1M4.3 19.7l2.1-2.1M17.6 6.4l2.1-2.1"/>',
 cloud:'<circle cx="12" cy="12" r="8.8"/><path d="M12 6v6l4 2"/>',
 down:'<path d="m5 8 7 7 7-7"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 arrow:'<path d="M2 12h20m-7-6 7 6-7 6"/>',
 up:'<path d="M12 22V2M5 9l7-7 7 7"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 next:'<path fill="currentColor" d="M5 5l11 7-11 7z"/><path d="M19 5v14"/>',
 music:'<path d="M10 18V5l11-2v13M10 9l11-2"/><ellipse cx="6.5" cy="18" rx="3.5" ry="2.7"/><ellipse cx="17.5" cy="16" rx="3.5" ry="2.7"/>',
 leaf:'<path d="M21 3C18 5 10 3 6 8c-5 6 2 14 9 10 6-3 5-11 6-15ZM2 22 15 10"/>',
 spring:'<circle cx="12" cy="12" r="2"/>'+Array.from({length:5},(_,i)=>`<path transform="rotate(${i*72} 12 12)" d="M12 10C1 3 13-3 15 4Q16 7 12 10Z"/>`).join(''),
 winter:'<path d="M12 1v22M3 6.5l18 11M3 17.5l18-11M9 3l3 3 3-3M9 21l3-3 3 3M3.3 10 7 9 6 5.5M20.7 14 17 15l1 3.5M3.3 14 7 15l-1 3.5M20.7 10 17 9l1-3.5"/>',
 shuffle:'<path d="M3 5h2c6 0 8 14 14 14h3m-3-3 3 3-3 3M3 19h2c2 0 3.7-1.7 5.2-4M14 9c1.5-2.3 3-4 5-4h3m-3-3 3 3-3 3"/>',
 rss:'<path d="M3 4a17 17 0 0 1 17 17M3 10a11 11 0 0 1 11 11"/><circle cx="5" cy="19" r="1.4" fill="currentColor"/>',
 book:'<path d="M12 6Q6 2 2 5v15q4-3 10 1 6-4 10-1V5q-4-3-10 1v15"/>'
};
function ic(id,size=21){return `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`}
const button=(action,label,inside,cls='',extra='')=>`<button type="button" class="${cls}" data-act="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${inside}</button>`;
function botanica(){
 const twig=`<path d="M83 26Q49 10 15 23M68 20Q64 15 61 10M48 18Q43 22 40 26M28 19Q24 17 20 16"/>
 <g stroke-width=".75" fill="currentColor">
 <path d="M64 15C63 6 56 7 53 3Q54 12 64 15ZM56 18C49 10 46 12 40 9Q44 17 56 18ZM38 18Q28 8 21 11Q27 17 38 18ZM26 20Q15 16 4 24Q15 24 26 20ZM49 18C43 18 36 23 31 28Q41 28 49 18ZM65 20Q56 19 49 28Q59 27 65 20ZM77 23Q69 20 62 29Q73 28 77 23Z"/>
 <circle cx="72" cy="14" r="1.5"/><circle cx="34" cy="7" r="1.25"/></g>`;
 return `<svg class="ornament" aria-hidden="true" viewBox="0 0 180 36" stroke="currentColor" stroke-width="1" fill="none">${twig}<g transform="translate(180,0) scale(-1,1)">${twig}</g><path d="M90 3Q91 14 96 17Q91 19 90 30Q89 19 84 17Q89 14 90 3Z" fill="currentColor"/></svg>`
}
const logo=()=>`<a class="logo" href="#/" aria-label="${esc(author)} · ${pick('home')}">${esc(signature)}</a>`;
const cnFr=(title,fr)=>`<span>${title}</span><i lang="fr">${fr}</i>`;
const navKeys=['home','posts','fiction','books','garden','now','about','more'];
const extras=['guestbook','gallery','academic',...(posts.length?['random']:[]),
 ...(cfg.fragments.length||posts.some(p=>p.category==='碎片')?['fragments']:[]),
 ...(cfg.friends.length?['friends']:[]),
 ...(posts.some(p=>['光影','影评','观影记录'].includes(p.category))?['film']:[])];
const navigation=key=>key==='more'?ic('dots',24):cnFr(pick(key),names[key][2]);
const bySlug=slug=>posts.find(p=>p.slug===slug)||readingNotes.find(p=>p.slug===slug);
const uniq=a=>[...new Set(a)];
const simpleDate=p=>p.date.replaceAll('-','.');
function demoMark(p){return p.demo?`<span class="demo">${t('示例','Sample')}</span>`:''}
function stateOf(p){return `<span class="stage ${p.stage}">${ic('leaf',15)} ${stageName(p.stage)}</span>`}
function empty(){return `<div class="quiet"><p>${t('这里还没有文章。','No entries here yet.')}</p>${posts.length?'':jump('gallery',t('逛逛四季相册','Explore the four seasons'))}</div>`}
function jump(to,text){return `<a class="jump" href="#/${to}">${text} ${ic('arrow',20)}</a>`}
function heading(zh,en,fr,go=''){return `<div class="section-title"><h2>${t(zh,en)} <i lang="fr">${fr}</i></h2>${go}</div>`}
function pageHead(key,sub=''){return `<div class="page-head"><h1>${pick(key)}</h1><i lang="fr">${names[key][2]}</i>${sub?`<p>${sub}</p>`:''}</div>`}
function cards(list){
 if(!list.length)return empty();
 return `<div class="cards">${list.map(p=>`<a class="postcard" href="${href(p)}">
  <div class="cover">${img(plateCopy[p.slug]?p.slug:p.cover,'','loading="lazy"')}</div>
  <div class="meta"><time>${simpleDate(p)}</time><b>·</b>${esc(category(p.category))}${p.slug==="archive-2026-01-20"?stateOf(p):demoMark(p)}</div>
  <h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p>
  </a>`).join('')}</div>`;
}
function brief(list){return list.length?list.map(p=>`<a class="row" href="${href(p)}"><time>${simpleDate(p)}</time><span>${esc(p.title)} ${demoMark(p)}</span>${stateOf(p)}${ic('arrow',18)}</a>`).join(''):empty()}
function travel(){return posts.length?button('random',pick('random'),ic('shuffle',19)+' '+pick('random')+' <i>Flânerie</i>','travel'):''}

;
// All media paths resolve from the preview entry, including direct article copies.
const printWorks=[...posts,...readingNotes].sort((a,b)=>b.date.localeCompare(a.date))
const printOrigin='https://latalealice.github.io'
const plateCopy={
 'archive-2026-01-20':['实验室的灯','A light in the laboratory'],
 'archive-2024-10-26':['星轨与黄铜','Orbits in brass'],
 'archive-2017-09-04':['窗边的蝴蝶','The butterfly at the window'],
 'archive-2017-08-31':['雨后街道','The street after rain'],
 'archive-2017-06-30':['午后的书页','Afternoon reading'],
 'note-python':['一盒蓝铅笔','A box of blue pencils'],
 'note-pytorch':['交错的线','Threads on a loom']
}
const printIcon=`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V2m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/></svg>`
const shareAction=(p,small=false)=>`<button class="paper-share" type="button" aria-label="${t('分享卡片','Share card')}" data-print="${p?.slug||'home'}">${printIcon}${small?'':'<b>'+t('分享','Share')+'</b>'}</button>`
const picturePath=(name,size='')=>artwork.get(name)||paperDir+'paintings/'+name+size+'.webp'
function picture(name,alt='',extra=''){
 const portrait=name==='alice',cover=!!plateCopy[name]
 const full=extra.includes('fetchpriority="high"')
 const path=picturePath(name,portrait||full?'':'-thumb')
 const responsive=full&&cover?`srcset="${picturePath(name,'-thumb')} 720w, ${path} 1440w" sizes="(max-width:700px) 100vw, 62vw"`:''
 return `<img ${responsive} src="${esc(path)}" alt="${esc(alt)}" decoding="async" ${extra}>`
}
function printedSeason(i){
 const s=seasons[i][0]
 return `<img data-picture="${i}" class="on" fetchpriority="high" alt="" srcset="${picturePath(s,'-small')} 1080w, ${picturePath(s)} 1672w" sizes="(max-width:700px) 510px, 100vw" src="${picturePath(s)}">`
}
// Keep the previous picture visible until the requested season is decoded.
function switchPainting(hero,i){
 const host=$('.landscape',hero)
 if(!host)return
 const already=$('[data-picture="'+i+'"]',host)
 host.dataset.pending=String(i)
 if(already?.classList.contains('on'))return
 const render=async()=>{
  const next=already||document.createElement('img')
  if(!already){
   next.alt='';next.dataset.picture=i;next.decoding='async'
   const key=seasons[i][0]
   next.sizes='(max-width:700px) 510px, 100vw'
   next.srcset=picturePath(key,'-small')+' 1080w, '+picturePath(key)+' 1672w'
   next.src=picturePath(key)
   host.append(next)
  }
  try{await next.decode()}catch{if(!next.naturalWidth){next.remove();return}}
  if(!host.isConnected||host.dataset.pending!==String(i))return
  for(const other of $$('img',host))other.classList.toggle('on',other===next)
 }
 render()
}
let pdfReady=null
function loadPageText(){
 if(!pdfReady)pdfReady=new Promise((resolve,reject)=>{
  const js=document.createElement('script')
  js.src=paperDir+'pdf-index.js?v=7b3e882475'
  js.onload=()=>{search.textCache=new WeakMap();resolve()}
  js.onerror=()=>{pdfReady=null;js.remove();reject(Error('index'))}
  document.head.append(js)
 })
 return pdfReady
}
function albumView(){
 const landscapes=location.hash==='#/gallery/seasons'
 const head=`<div class="plates-head"><div><h1>${t('画册','Album')}</h1><em lang="fr">Les illustrations</em></div><button data-print="home">${printIcon}${t('分享博客','Share blog')}</button></div>
 <nav class="plates-nav" aria-label="${t('画册分类','Albums')}"><a href="#/gallery" ${!landscapes?'aria-current="page"':''}>${t('文章封面','Article covers')} <i>${printWorks.length}</i></a><a href="#/gallery/seasons" ${landscapes?'aria-current="page"':''}>${t('四季油画','The seasons')} <i>4</i></a></nav>`
 if(landscapes)return head+gallery()
 return head+`<div class="plates">${printWorks.map((p,i)=>`<article class="plate" style="--n:${i}">
  <a href="${href(p)}" aria-label="${esc(p.title)}" class="plate-art">${img(p.studio?p.cover:p.slug,p.studio?p.title:t(...plateCopy[p.slug]),i===0?'fetchpriority="high"':'loading="lazy"')}</a>
  <div class="plate-info"><div class="plate-legend"><span><i>${String(i+1).padStart(2,'0')}</i> ${p.studio?esc(category(p.category)):t(...plateCopy[p.slug])}</span>${i?'':'<em lang="fr">À la une</em>'}${i?shareAction(p):''}</div>
  <h2><a href="${href(p)}">${esc(p.title)}</a></h2>
  <div class="plate-tail"><time>${p.date.replaceAll('-',' · ')}</time><span>${category(p.category)}</span></div>
  ${i?'':`<p>${p.studio?esc(p.excerpt):esc(p.text.slice(0,135).split(' ').slice(1).join(' ').split('。')[0])+'。'}</p><div class="plate-start"><a href="${href(p)}">${t('阅读原文','Read article')} ${ic('arrow',18)}</a>${shareAction(p)}</div>`}</div>
  </article>`).join('')}</div>`
}
function shareDialog(p){
 const slug=p?.slug||'home',url=printOrigin+(p?.canonical||'/')
 const src=p?.studio?picturePath(p.cover):paperDir+'share/'+slug+'.jpg'
 const name=t('分享卡片','Share card')
 modal(`<h2>${name} <i lang="fr">Partager</i></h2>
  <img class="print-preview" width="1200" height="630" src="${src}" alt="${esc(p?.title||title)}">
  <div class="print-tools"><button data-copy>${t('复制原文链接','Copy link')}</button>
   <a data-card="${slug}" download="ALICE-${slug}.${p?.studio?'webp':'jpg'}" href="${src}">${t('保存图片','Save image')} ↓</a></div>
  <input class="print-url" readonly aria-label="${t('公开网址','Public URL')}" value="${esc(url)}">
  <small role="status">${t('链接指向博客的公开页面。','The link opens the public blog.')}</small>`,'print-dialog',name)

}
function feedDialog(){
 const name=t('订阅更新','Subscribe'),url=printOrigin+'/feed.xml'
 modal(`<h2>${name} <i lang="fr">Correspondance</i></h2>
 <p>${t('在 RSS 阅读器中添加这个地址，跟读 '+esc(author)+' 的文章与学习笔记。','Add this address to a feed reader for essays, stories and study notes.')}</p>
 <input class="print-url" readonly aria-label="${t('订阅地址','Feed address')}" value="${url}">
 <div class="print-tools"><button data-copy>${t('复制订阅地址','Copy feed URL')}</button><a href="/feed.xml" target="_blank" rel="noopener">${t('预览订阅源','View feed')} ↗</a></div>
 <small role="status">${t('最近的文章与学习笔记','Recent writing and notes')}</small>
 <div class="print-recent">${printWorks.map(p=>`<a href="${href(p)}"><time>${p.date}</time><span>${esc(p.title)}</span></a>`).join('')}</div>`,'print-dialog feed-view',name)
}
document.addEventListener('click',async event=>{
 const action=event.target.closest('[data-print],[data-copy],[data-subscribe],.print-url')
 if(!action)return
 if(action.hasAttribute('data-print'))return shareDialog(bySlug(action.dataset.print))
 if(action.hasAttribute('data-subscribe')){event.preventDefault();feedDialog();return}
 const field=$('.print-url',dialog),note=$('[role="status"]',dialog)
 if(!field)return
 if(action===field)return field.select()
 try{
  await navigator.clipboard.writeText(field.value)
  note.textContent=t('已复制到剪贴板。','Copied to clipboard.')
 }catch{
  field.focus();field.select()
  note.textContent=t('链接已选中，请复制。','Link selected. Copy it now.')
 }
})
function routeMotion(){
 const main=$('#main')
 if(!film.matches&&section!=='read'){
  main.getAnimations().forEach(anim=>anim.cancel())
  main.animate([{opacity:.66,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.65,.25,1)'})
 }
}

;
'use strict';
const volumes=[{"key":"BytheBridge","title":"在桥边","subject":"小说","subjectEn":"Fiction","kind":"fiction","short":"在桥边","aliases":["第一卷","卷一","By the Bridge","2017","BytheBridge","BytheBridge.pdf","追忆似水年华","À la recherche du temps perdu","小说","文集"],"cover":"winter","url":"https://latalealice.github.io/files/BytheBridge.pdf","pageCount":71},{"key":"TheBellToweronSwanLake","title":"天鹅湖上的钟楼","subject":"小说","subjectEn":"Fiction","kind":"fiction","short":"天鹅湖上的钟楼","aliases":["第二卷","卷二","The Bell Tower on Swan Lake","2018","TheBellToweronSwanLake","TheBellToweronSwanLake.pdf","追忆似水年华","À la recherche du temps perdu","小说","文集"],"cover":"summer","url":"https://latalealice.github.io/files/TheBellToweronSwanLake.pdf","pageCount":8},{"key":"WithinShenGarden","title":"沈园庭中","subject":"小说","subjectEn":"Fiction","kind":"fiction","short":"沈园庭中","aliases":["第三卷","卷三","Within Shen Garden","2019","WithinShenGarden","WithinShenGarden.pdf","追忆似水年华","À la recherche du temps perdu","小说","文集"],"cover":"spring","url":"https://latalealice.github.io/files/WithinShenGarden.pdf","pageCount":8},{"key":"WhentheWutongBlooms","title":"盛放的梧桐","subject":"小说","subjectEn":"Fiction","kind":"fiction","short":"盛放的梧桐","aliases":["第四卷","卷四","When the Wutong Blooms","2020","WhentheWutongBlooms","WhentheWutongBlooms.pdf","追忆似水年华","À la recherche du temps perdu","小说","文集"],"cover":"autumn","url":"https://latalealice.github.io/files/WhentheWutongBlooms.pdf","pageCount":8},{"key":"boltzman","title":"Further Studies on the Thermal Equilibrium of Gas Molecules","subject":"物理","subjectEn":"Physics","kind":"paper","short":"气体分子热平衡的进一步研究","aliases":["玻尔兹曼","Boltzmann","统计物理","热力学","气体分子","中文译文","boltzman","boltzman.pdf"],"url":"https://latalealice.github.io/files/boltzman.pdf","pageCount":24},{"key":"StudyThinking1","title":"StudyThinking 卷一《数学分析讲义》刘玉琏第六版笔记","subject":"数学","subjectEn":"Mathematics","kind":"notes","short":"数学分析讲义","aliases":["数学分析笔记","数学分析","Mathematical Analysis","Calculus","刘玉琏","StudyThinking1","StudyThinking1.pdf"],"url":"https://latalealice.github.io/files/StudyThinking1.pdf","pageCount":10},{"key":"ExerciseThinking1","title":"ExerciseThinking 卷一《数学分析讲义》刘玉琏第六版习题解","subject":"数学","subjectEn":"Mathematics","kind":"exercises","short":"数学分析讲义","aliases":["数学分析习题解","数学分析","Mathematical Analysis","Calculus","刘玉琏","解答","ExerciseThinking1","ExerciseThinking1.pdf"],"url":"https://latalealice.github.io/files/ExerciseThinking1.pdf","pageCount":13},{"key":"StudyThinking2","title":"StudyThinking 卷二 《数学物理方法》顾樵第一版笔记","subject":"物理","subjectEn":"Physics","kind":"notes","short":"数学物理方法","aliases":["数学物理方程笔记","数学物理","Mathematical Physics","傅里叶变换","拉普拉斯变换","StudyThinking2","StudyThinking2.pdf"],"url":"https://latalealice.github.io/files/StudyThinking2.pdf","pageCount":10},{"key":"ExerciseThinking2","title":"ExerciseThinking 卷二 《数学物理方程简明教程》课后习题解","subject":"物理","subjectEn":"Physics","kind":"exercises","short":"数学物理方程简明教程","aliases":["数学物理方程习题解","数学物理","Mathematical Physics","偏微分方程","解答","ExerciseThinking2","ExerciseThinking2.pdf"],"url":"https://latalealice.github.io/files/ExerciseThinking2.pdf","pageCount":26},{"key":"StudyThinking3","title":"StudyThinking 卷三《Linear Algebra and Learning From Data》笔记","subject":"数学","subjectEn":"Mathematics","kind":"notes","short":"线性代数与数据学习","aliases":["线性代数","线性代数与数据学习笔记","线代","Linear Algebra and Learning from Data","矩阵","StudyThinking3","StudyThinking3.pdf"],"url":"https://latalealice.github.io/files/StudyThinking3.pdf","pageCount":8},{"key":"ExerciseThinking3","title":"ExerciseThinking 卷三 动手学深度学习 Pytorch 习题解","subject":"机器学习","subjectEn":"Machine Learning","kind":"exercises","short":"动手学深度学习","aliases":["PyTorch","深度学习","Dive into Deep Learning","D2L","解答","ExerciseThinking3","ExerciseThinking3.pdf"],"url":"https://latalealice.github.io/files/ExerciseThinking3.pdf","pageCount":19}];
'use strict'
// Condensed subject plates drawn to match the site's line ornaments.
const cSymbols={
 open:'<path d="M14 4h6v6M20 4 9 15M11 5H4v15h15v-7"/>',
 file:'<path d="M14 3H5v18h14V8l-5-5Zm0 0v6h5M8 13h8m-8 4h6"/>',
 pen:'<path d="m15 6 3 3M4 20l4-1L21 6l-3-3L5 16l-1 4Zm0 0h16"/>',
 dots:'<path d="M4 12h.1m7.9 0h.1m7.9 0h.1" stroke-width="3" />'
}
Object.assign(icons,cSymbols)
const bookByKey=k=>volumes.find(v=>v.key===k)
const scholastic=[
 {slug:'math',name:'数学',en:'Mathematics',fr:'Mathématiques',rows:[
   ['数学分析讲义','刘玉琏 · 第六版','Liu Yulian · 6th edition',['StudyThinking1','ExerciseThinking1']],
   ['线性代数与数据学习','Linear Algebra and Learning from Data','Linear Algebra and Learning from Data',['StudyThinking3']]
 ]},
 {slug:'physics',name:'物理',en:'Physics',fr:'Physique',rows:[
   ['数学物理方法','顾樵 · 第一版','Gu Qiao · 1st edition',['StudyThinking2']],
   ['数学物理方程简明教程','课后习题','End-of-chapter exercises',['ExerciseThinking2']],
   ['气体分子热平衡的进一步研究','路德维希·玻尔兹曼 · 1872','Ludwig Boltzmann · 1872',['boltzman']]
 ]},
 {slug:'learning',name:'机器学习',en:'Machine learning',fr:'Apprentissage automatique',rows:[
   ['机器学习简明介绍','A Brief Introduction of Machine Learning','A Brief Introduction of Machine Learning',['archive-2024-10-26']],
   ['Python 机器学习入门','Introduction to Machine Learning With Python','Introduction to Machine Learning With Python',['note-python']],
   ['PyTorch 环境配置','Machine Learning With Pytorch','Machine Learning With Pytorch',['note-pytorch']],
   ['动手学深度学习','PyTorch 版','PyTorch edition',['ExerciseThinking3']]
 ]}
]
function studyPlate(slug){
 const ellipse=(r,a,b)=>`<ellipse cx="60" cy="39" rx="${a}" ry="${b}" transform="rotate(${r} 60 39)"/>`;
 const picture={
  math:`<g opacity=".6" stroke-width=".72"><path d="M6 55H113M39 76V4m-3 5 3-5 3 5M108 52l5 3-5 3"/>${[27,39,51,63,75,87,99].map(x=>`<path d="M${x} 53v4"/>`).join('')}<path d="M37 19h4m-4 12h4m-4 12h4m-4 24h4"/></g>
   <path d="M10 60C23 52 30 20 47 20S69 69 84 69C96 69 103 41 110 16" stroke-width="1.65"/>
   <path d="M47 20v35M84 55v14M39 20h8M25 32l48-16" stroke-dasharray="2 3"/><circle cx="47" cy="20" r="2.4" fill="currentColor"/><circle cx="84" cy="69" r="2" fill="currentColor"/>`,
  physics:`${ellipse(0,44,14)}${ellipse(60,44,14)}${ellipse(-60,44,14)}<circle cx="60" cy="39" r="4" fill="currentColor"/><g fill="currentColor"><circle cx="19" cy="34" r="2.5"/><circle cx="83" cy="4" r="2.3"/><circle cx="79" cy="75" r="2.3"/></g>`,
  learning:(()=>{
   const cols=[[[18,19],[18,39],[18,59]],[[60,9],[60,29],[60,49],[60,69]],[[102,26],[102,52]]]
   return cols.slice(0,2).map((g,i)=>g.map(x=>cols[i+1].map(y=>`<path d="M${x}L${y}" opacity=".72" stroke-width=".9"/>`).join('')).join('')).join('')+cols.flat().map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.4" fill="var(--paper)"/>`).join('')
  })()
 }
 return `<svg class="subject-plate" viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${picture[slug]}</svg>`
}
function digPage(name){
 return `<header class="page-head dig-head"><h1>${pick(name)}</h1><i lang="fr">${names[name][2]}</i></header>`
}
function folioAction(key){
 const volume=bookByKey(key)
 if(!volume){
  const p=bySlug(key)
  return `<a class="course-link read" href="${href(p)}" aria-label="${esc(t('阅读','Read')+' '+p.title)}">${t('阅读','Read')} ${ic('arrow',18)}</a>`
 }
 const [zh,en,type]={notes:['笔记','Notes','book'],exercises:['习题解','Solutions','pen'],paper:['论文','Paper','file']}[volume.kind]
 return `<a class="course-link" href="${esc(volume.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(volume.title)} · PDF · ${volume.pageCount} ${t('页','pages')}" title="${esc(volume.title)}">${ic(type,16)} ${t(zh,en)} ${ic('open',13)}</a>`
}
function studyLine([name,zh,en,keys]){
 const sub=t(zh,en),doc=bookByKey(keys[0])
 const info=doc?(keys.length>1?t('共 '+keys.length+' 份',keys.length+' files'):doc.pageCount+t(' 页',' pages')):simpleDate(bySlug(keys[0]))
 return `<div class="course">
   <div><h3>${esc(name)}</h3><p>${esc(sub)}<span>${doc?'PDF · ':''}${info}</span></p></div>
   <div class="course-open">${keys.map(folioAction).join('')}</div>
 </div>`
}
function studyRoom(){
 const key=location.hash.split('/')[2]
 const subject=scholastic.find(s=>s.slug===key)
 const tabs=[{name:'全部',en:'All',slug:''},...scholastic]
 return `<div class="collection study-room">${digPage('books')}
 <div class="shelf-nav"><nav aria-label="${t('按学科浏览','Browse by subject')}">${tabs.map(s=>{
  const count=(s.slug?[s]:scholastic).flatMap(x=>x.rows).flatMap(row=>row[3]).length
  return `<a href="#/books${s.slug?'/'+s.slug:''}" ${(subject?.slug||'')===s.slug?'aria-current="page"':''}>${t(s.name,s.en)} <small>${count}</small></a>`
 }).join('')}</nav>
 <button type="button" data-act="search" class="shelf-go" aria-label="${t('站内搜索','Search site')}">${ic('search',17)} <span>${t('站内搜索','Search')}</span></button></div>
 <div class="subjects">${(subject?[subject]:scholastic).map(s=>`<section class="discipline">
 <div class="subject-name">${studyPlate(s.slug)}<div><h2>${t(s.name,s.en)}</h2><i lang="fr">${s.fr}</i></div></div>
 <div class="course-ledger">${s.rows.map(studyLine).join('')}</div></section>`).join('')}</div>
 </div>`
}
function fictionShelf(){
 const stories=posts.filter(p=>p.tags.includes('追忆似水年华')).sort((a,b)=>a.date.localeCompare(b.date))
 const books=volumes.filter(p=>p.kind==='fiction')
 return `<div class="collection works">${digPage('fiction')}
 ${volumeIntro()}<div class="series-title"><h2>追忆似水年华</h2><i lang="fr">À la recherche du temps perdu</i></div>
 <div class="bindings">${books.map((p,i)=>{
  const ordinal=t(p.aliases[0],'Vol. '+(i+1))
  const label=i?t('序言与提纲','Preface & outline'):t('正文','Text')
  return `<a class="volume" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${ordinal} ${esc(p.title)} · ${label} · PDF · ${p.pageCount} ${t('页','pages')}">
    <div class="jacket jacket-${p.cover}">${img(p.cover,'')}<div class="bookplate"><span>${['I','II','III','IV'][i]}</span><h3>${esc(p.title)}</h3><b></b></div></div>
    <div class="vol-info"><span>${ordinal}</span><span>${label} ${ic('open',14)}</span></div>
    <div class="vol-format">PDF <b>·</b> ${p.pageCount} ${t('页','pages')}</div>
  </a>`
 }).join('')}</div>
 ${stories.length?`<section class="early">${heading('早期文字','Early writings','Premiers écrits')}
 ${stories.map(p=>`<a class="line-story" href="${href(p)}"><time>${simpleDate(p)}</time><span>${esc(p.title)}</span>${ic('arrow',19)}</a>`).join('')}</section>`:''}
 </div>`
}
function journalShelf(){
 const cats=uniq(posts.map(p=>p.category))
 const active=cats.includes(filters.category)?filters.category:''
 const list=posts.filter(p=>!active||p.category===active)
 const tags=uniq(list.flatMap(p=>p.tags))
 const tag=tags.includes(filters.tag)?filters.tag:''
 const results=list.filter(p=>!tag||p.tags.includes(tag))
 return `<div class="shelf-nav"><nav aria-label="${t('分类','Categories')}">
 ${['',...cats].map(name=>`<button type="button" data-act="filter" data-kind="category" data-name="${esc(name)}" aria-pressed="${name===active}">${name?esc(category(name)):t('全部','All')} <small>${posts.filter(p=>!name||p.category===name).length}</small></button>`).join('')}
 </nav>
 <a class="shelf-go archive-link" href="#/archive">${ic('calendar',16)} ${pick('archive')}</a></div>
 <div class="tagbar">${tags.map(k=>`<button class="filter" type="button" data-act="filter" data-kind="tag" data-name="${esc(k)}" aria-pressed="${tag===k}"># ${esc(k)}</button>`).join('')}</div>
 ${cards(results)}`
}
function homeShortcuts(){
 const label=bookLinkText()===t("继续阅读","Resume")?t("继续阅读","Resume"):t("读《在桥边》","By the Bridge")
 return `<div class="hero-links"><a href="${bridgeHref}" class="hero-read">${ic("book",19)}${label}</a>
 <a href="#/start" class="hero-books">${t("初次来访","Start here")}${ic("down",18)}</a></div>`
}

;
'use strict';
const atlasData={"nodes":[{"key":"BytheBridge","group":"lit","stage":"sprout","zh":"在桥边","en":"By the Bridge","xy":[28,36,28,18],"about":"《追忆似水年华》第一卷。秋天，有栖的高中生活从这里展开。卷末附更新日记。","description":"Volume I opens on an autumn at high school. A writing log follows the chapters."},{"key":"TheBellToweronSwanLake","group":"lit","stage":"seed","zh":"天鹅湖上的钟楼","en":"The Bell Tower","xy":[13,20,18,6],"about":"《追忆似水年华》第二卷。现有序言与五章的目录框架。","description":"Volume II contains a preface and the outline of five chapters."},{"key":"WithinShenGarden","group":"lit","stage":"seed","zh":"沈园庭中","en":"Shen Garden","xy":[29,10,51,9],"about":"《追忆似水年华》第三卷。现有序言与章节框架。","description":"Volume III contains a preface and a chapter outline."},{"key":"WhentheWutongBlooms","group":"lit","stage":"seed","zh":"盛放的梧桐","en":"Wutong in Bloom","xy":[44,19,82,5],"about":"《追忆似水年华》第四卷。现有序言与章节框架。","description":"Volume IV contains a preface and a chapter outline."},{"key":"archive-2017-06-30","group":"lit","stage":"tree","zh":"写在前面的话","en":"A Preface","xy":[11,51,15,31],"about":"“我眼中的我不是我。” 从记忆中的故乡、同学和朋友，写到自己为什么开始讲故事。","description":"An early essay about the past, old friends and the impulse to tell stories."},{"key":"archive-2017-08-31","group":"lit","stage":"tree","zh":"懊悔总是在事后","en":"Hindsight","xy":[15,76,48,37],"about":"盛夏将尽，有栖踏上熟悉的路。升入高中的日子里，他又遇到了秭雪。","description":"Summer, a familiar road and an encounter with Zixue at the start of high school."},{"key":"archive-2017-09-04","group":"lit","stage":"tree","zh":"序章后的突如其来","en":"After the Prologue","xy":[32,59,63,21],"about":"从一句带着挖苦的问候开始，有栖、秭雪和诗妍的校园故事继续展开。","description":"A teasing greeting opens a school story involving Youqi, Zixue and Shiyan."},{"key":"archive-2026-01-20","group":"lit","stage":"sprout","zh":"叙事逻辑 01","en":"Narrative Logic 01","xy":[30,85,83,32],"about":"自称有栖的叙述者，记下源西学院和实验室里的往事。","description":"A narrator who calls himself Youqi recalls campus and the laboratory."},{"key":"StudyThinking1","group":"math","stage":"sprout","zh":"数学分析笔记","en":"Analysis notes","xy":[62,14,31,49],"about":"刘玉琏《数学分析讲义》第六版笔记，从集合符号、不等式读到函数和反函数。","description":"Notes on sets, inequalities, functions and inverse functions."},{"key":"ExerciseThinking1","group":"math","stage":"sprout","zh":"数学分析习题","en":"Analysis problems","xy":[82,10,73,44],"about":"《数学分析讲义》第一章习题解，包含函数的定义域、奇偶性与周期。","description":"Chapter one exercises on domains, parity and periodicity."},{"key":"StudyThinking3","group":"math","stage":"sprout","zh":"线性代数","en":"Linear algebra","xy":[51,41,20,66],"about":"从矩阵乘法的列空间视角，读到四大基本子空间和消元法。","description":"Matrix multiplication, column spaces, four fundamental subspaces and elimination."},{"key":"StudyThinking2","group":"physics","stage":"sprout","zh":"数学物理方法","en":"Math physics","xy":[76,30,55,57],"about":"从傅里叶变换的性质入手，记录波动方程与热方程的求解方法。","description":"Fourier transforms and methods for solving the wave and heat equations."},{"key":"ExerciseThinking2","group":"physics","stage":"sprout","zh":"数学物理方程习题","en":"PDE problems","xy":[87,46,81,64],"about":"《数学物理方程简明教程》习题解，涉及方程分类、定解问题和傅里叶变换。","description":"Exercises on classifying equations, boundary conditions and Fourier transforms."},{"key":"boltzman","group":"physics","stage":"sprout","zh":"气体分子热平衡","en":"Gas equilibrium","xy":[67,49,54,71],"about":"玻尔兹曼 1872 年论文的中文译文，讨论气体分子的分布函数和热平衡。","description":"A Chinese translation of Boltzmann’s 1872 paper on distribution functions and thermal equilibrium."},{"key":"archive-2024-10-26","group":"ml","stage":"tree","zh":"机器学习入门","en":"ML overview","xy":[57,66,28,80],"about":"一篇英文导读，从监督学习与无监督学习讲起，介绍回归和分类。","description":"An overview of supervised and unsupervised learning, regression and classification."},{"key":"note-python","group":"ml","stage":"tree","zh":"Python 笔记","en":"Python notes","xy":[52,85,16,91],"about":"开始用 Python 学习机器学习前，准备解释器、Anaconda 和书中的示例工具。","description":"Preparing Python, Anaconda and the tools used in the book."},{"key":"note-pytorch","group":"ml","stage":"tree","zh":"PyTorch 笔记","en":"PyTorch notes","xy":[89,68,82,81],"about":"从显卡和 CUDA 到 PyTorch，逐步搭建本地学习环境。","description":"Setting up a local environment for PyTorch, from the graphics card to CUDA."},{"key":"ExerciseThinking3","group":"ml","stage":"sprout","zh":"深度学习习题","en":"Deep learning","xy":[73,78,57,90],"about":"《动手学深度学习》PyTorch 版习题解，从张量运算、线性代数走到线性回归。","description":"PyTorch exercises from Dive into Deep Learning on tensors, linear algebra and linear regression."}],"edges":[{"from":"BytheBridge","to":"TheBellToweronSwanLake","type":"order","zh":"下一卷","en":"Next volume","basis":"两卷扉页分别标明第一卷和第二卷。","details":"Volumes I and II on the title pages."},{"from":"TheBellToweronSwanLake","to":"WithinShenGarden","type":"order","zh":"下一卷","en":"Next volume","basis":"按扉页卷次，从第二卷读到第三卷。","details":"Volumes II and III on the title pages."},{"from":"WithinShenGarden","to":"WhentheWutongBlooms","type":"order","zh":"下一卷","en":"Next volume","basis":"按扉页卷次，从第三卷读到第四卷。","details":"Volumes III and IV on the title pages."},{"from":"archive-2017-06-30","to":"BytheBridge","type":"related","zh":"序言重现","en":"Shared text","basis":"《在桥边》PDF 第 3、4 页沿用了随笔开头的文字。","details":"The opening of the essay reappears on PDF pages 3–4 of volume I."},{"from":"archive-2017-08-31","to":"archive-2017-09-04","type":"related","zh":"校园人物","en":"Schoolmates","basis":"两篇都写到有栖、秭雪与高中生活。","details":"Both stories feature Youqi and Zixue in high school."},{"from":"BytheBridge","to":"archive-2017-09-04","type":"related","zh":"共同人物","en":"Characters","basis":"有栖、诗妍也出现在《在桥边》PDF 第 5、40 页。","details":"Youqi and Shiyan also appear on PDF pages 5 and 40 of volume I."},{"from":"archive-2017-09-04","to":"archive-2026-01-20","type":"related","zh":"同名叙述者","en":"Same name","basis":"两篇都出现“有栖”这个名字。是否为同一人物留给读者判断。","details":"Both use the name Youqi. Their identity is left open."},{"from":"archive-2017-08-31","to":"BytheBridge","type":"related","zh":"相同句式","en":"Parallel text","basis":"故事开头与《在桥边》PDF 第 12 页都写到“踏上已经走过无数遍的坡道”。","details":"The story and PDF page 12 of volume I use the same phrase for a familiar slope."},{"from":"StudyThinking1","to":"ExerciseThinking1","type":"related","zh":"同版教材","en":"Same textbook","basis":"两份 PDF 第 10 页分别介绍周期函数和最小正周期习题。","details":"Page 10 of each PDF pairs periodic functions with a problem on least periods."},{"from":"StudyThinking3","to":"StudyThinking2","type":"related","zh":"傅里叶变换","en":"Fourier methods","basis":"线代笔记第 4 页提到的傅里叶变换，在数学物理笔记第 3 页给出定义。","details":"The transform named on page 4 of the algebra notes is defined on page 3 of the physics notes."},{"from":"boltzman","to":"StudyThinking3","type":"related","zh":"最小二乘法","en":"Least squares","basis":"译文第 5 页借最小二乘法作类比，线代笔记第 4 页提到用它求最佳解。","details":"The analogy on page 5 of the translation and page 4 of the algebra notes both involve least squares."},{"from":"StudyThinking1","to":"StudyThinking3","type":"related","zh":"数学基础","en":"Foundations","basis":"从函数转到线性映射，换一个角度看输入与输出。","details":"A suggested path from functions to linear maps."},{"from":"StudyThinking2","to":"ExerciseThinking2","type":"related","zh":"傅里叶变换","en":"Fourier methods","basis":"两本不同教材。笔记第 3–4 页的方法可对照习题第 16–17 页。","details":"Different books. Compare the notes on pages 3–4 with the exercises on pages 16–17."},{"from":"boltzman","to":"StudyThinking2","type":"related","zh":"偏微分方程","en":"PDEs","basis":"译文第 1–2 页与笔记第 7 页都涉及偏微分方程，研究的问题不同。","details":"The paper and the notes apply partial differential equations to different problems."},{"from":"StudyThinking3","to":"ExerciseThinking3","type":"related","zh":"矩阵运算","en":"Matrices","basis":"对照线代笔记第 4–6 页与深度学习习题第 7–8 页的矩阵运算。","details":"Compare notes on pages 4–6 with matrix operations on pages 7–8 of the exercises."},{"from":"note-python","to":"archive-2024-10-26","type":"source","zh":"原文链接","en":"In the text","basis":"笔记开头的“简明介绍”指向这篇文章。","details":"The introductory link in the Python notes points to this essay."},{"from":"note-pytorch","to":"archive-2024-10-26","type":"source","zh":"原文链接","en":"In the text","basis":"笔记开头的“简明介绍”指向这篇文章。","details":"The introductory link in the PyTorch notes points to this essay."},{"from":"archive-2024-10-26","to":"ExerciseThinking3","type":"related","zh":"回归实践","en":"Regression","basis":"从导读里的回归概念读到习题第 15 页的线性回归网络。","details":"From regression in the essay to a linear regression network on PDF page 15."},{"from":"note-pytorch","to":"ExerciseThinking3","type":"related","zh":"配套环境","en":"Setup","basis":"笔记链接到《动手学深度学习》，习题第 4 页用到 d2l 与 torch。","details":"The notes link to the textbook. The exercises use d2l and torch on page 4."},{"from":"note-python","to":"note-pytorch","type":"related","zh":"环境准备","en":"Setup","basis":"两篇分别记录 Python 和 PyTorch 的环境配置。","details":"The two notes cover setup for Python and PyTorch."}],"routes":[{"zh":"追忆似水年华","en":"In Search of Lost Time","type":"按扉页卷次","order":"Volume order","keys":["BytheBridge","TheBellToweronSwanLake","WithinShenGarden","WhentheWutongBlooms"]},{"zh":"有栖的故事","en":"Stories of Youqi","type":"按发表时间","order":"Publication dates","keys":["archive-2017-08-31","archive-2017-09-04","archive-2026-01-20"]},{"zh":"从函数到方程","en":"Functions to equations","type":"建议顺序","order":"Suggested order","keys":["StudyThinking1","ExerciseThinking1","StudyThinking2","ExerciseThinking2"]},{"zh":"从入门到实践","en":"Learning by doing","type":"建议顺序","order":"Suggested order","keys":["archive-2024-10-26","note-python","note-pytorch","ExerciseThinking3"]}]};
// All views use the same directed edges. Reverse links are derived, never duplicated.
const gardenIndex=(()=>{
 const {nodes,edges,routes}=atlasData
 const groups={lit:['文学','Literature'],math:['数学','Math'],physics:['物理','Physics'],ml:['机器学习','Machine learning']}
 const stages=['seed','sprout','tree']
 const lookup=new Map(nodes.map(n=>{
  const p=bySlug(n.key)||volumes.find(v=>v.key===n.key)
  if(p.slug)p.stage=n.stage
  return [n.key,{...n,p}]
 }))
 const get=k=>lookup.get(k),all=[...lookup.values()]
 const label=n=>t(n.zh,n.en)
 const title=n=>n.p.slug?n.p.title:t(n.p.short,n.p.kind==='fiction'?n.p.aliases[2]:n.p.kind==='paper'?n.p.title:n.en)
 const kind=n=>({
  notes:t('读书笔记','Notes'),exercises:t('习题解','Exercises'),paper:t('论文译文','Translation'),
  fiction:t(n.p.aliases[0],'Vol. '+(routes[0].keys.indexOf(n.key)+1))
 }[n.p.kind]|| (n.p.note?t('读书笔记','Notes'):category(n.p.category)))
 const meta=n=>[kind(n),n.p.slug?n.p.date:'PDF · '+n.p.pageCount+t(' 页',' pp.')].join(' · ')
 const addr=n=>n.p.url?`href="${esc(n.p.url)}" target="_blank" rel="noopener noreferrer"`:`href="${esc(href(n.p))}"`
 const links=(key,reverse)=>edges.filter(e=>(reverse?e.to:e.from)===key)
 const relation=(e,reverse)=>reverse&&e.type==='order'?t('上一卷','Previous volume'):label(e)
 const cite=(e,reverse)=>`<small class="g-reason">${esc(relation(e,reverse))}</small>`
 function references(n,article=false){
  return [false,true].map(reverse=>{
   const list=links(n.key,reverse)
   if(!list.length)return ''
   return `<div class="g-links"><h3>${reverse?t('反向链接','Backlinks'):t('指向','Links to')} <i>${list.length}</i></h3>${list.map(e=>{
    const dest=get(reverse?e.from:e.to)
    const attrs=article&&dest.key==='BytheBridge'?'href="#/read/BytheBridge"':article?addr(dest):`data-pick="${dest.key}"`
    const tag=article?'a':'button'
    return `<${tag} ${attrs} class="g-rel" data-group="${dest.group}" title="${esc(t(e.basis,e.details))}"><span>${reverse?'↙':'↗'}</span><b>${esc(article?title(dest):label(dest))}${article&&dest.p.url&&dest.key!=='BytheBridge'?' · PDF':''}</b>${cite(e,reverse)}</${tag}>`
   }).join('')}</div>`
  }).join('')
 }
 function flower(n){
  const seed=n.stage==='seed',open=n.stage==='tree'
  const petals=Array.from({length:open?9:seed?3:5},(_,i)=>{
   const a=seed?i*37-37:i*(open?40:72)+9
   return `<g transform="rotate(${a})"><path d="M0 1 C-4 -2 -10 -12 -4 -15 Q-1 -18 0 -15 Q3 -18 5 -14 C9 -9 4 -2 0 1Z" opacity="${i%2?.84:.68}"/><path d="M0 0 Q-2 -7 0 -13 M-1 -5 L3 -11" fill="none" stroke="var(--paper)" stroke-width=".62" opacity=".52"/></g>`
  }).join('')
  return `<svg class="g-flower" viewBox="-23 -23 46 46" fill="currentColor" aria-hidden="true">${seed?'<path d="M0 9 Q-1 2 -13 -2 Q-12 10 0 9 M0 12 Q1 1 12 1 Q10 11 0 12 M-1 15 H1 V3 H-1Z" fill="var(--green)"/>':''}${petals}<circle r="4.6" fill="var(--paper)"/><circle r="3" fill="var(--gold)"/>${open?Array.from({length:7},(_,i)=>'<circle cy="-6.5" r=".95" transform="rotate('+i*51.43+')" fill="var(--paper)"/>').join(''):''}</svg>`
 }
 const graphIcon=`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="6" r="3"/><circle cx="17" cy="9" r="2.7"/><circle cx="10" cy="17" r="2.6"/><path d="m9 7 5.3 1.4m-2.6 6.7 3.5-4M7 9l2 5"/></svg>`
 const listIcon=`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 5h2m3 0h13M2 11h2m3 0h13M2 17h2m3 0h13"/></svg>`
 function article(p){
  const n=get(p.slug)
  if(!n)return ''
  return `<div class="g-article"><div class="g-row"><h2>${t('知识花园','Knowledge garden')}</h2><a href="#/garden/${n.key}">${graphIcon} ${t('查看局部图谱','Local map')}</a></div><div class="g-columns">${references(n,true)}</div></div>`
 }
 function compactView(el){
  el.innerHTML=`<div class="g-entries">${Object.entries(groups).map(([group,text])=>{
   const cards=all.filter(n=>n.group===group)
   return `<div data-group="${group}"><a href="#/garden/?group=${group}">${flower(cards.find(n=>n.stage!=='seed'))}${t(...text)} <i>${cards.length}</i></a>${cards.slice(0,3).map(n=>`<a href="#/garden/${n.key}">${esc(label(n))}</a>`).join('')}</div>`
  }).join('')}</div>`
 }
 // Line art in the two margins of the full map.
 function sprig(){
  const blades=[[6,138,20,.85],[14,116,99,.75],[21,93,14,1],[35,74,103,.92],[50,55,18,.86],[67,43,103,.7],[87,32,38,.83],[102,26,89,.65]]
  return `<svg class="g-sprig" viewBox="0 0 150 160" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M0 160Q25 44 102 26Q130 19 137 3M21 96Q45 52 82 75M44 62Q65 36 52 9"/><g fill="currentColor">${blades.map(([x,y,a,s])=>`<g transform="translate(${x} ${y}) rotate(${a-30}) scale(${s})"><path fill-opacity=".16" d="M0 0Q-17 -17 -1 -41 Q13 -22 0 0Z"/><path fill="none" stroke-width=".7" d="M0 0 Q-3 -23 -1 -38 M-2 -11l-5 -11 M-2 -18l6 -9"/></g>`).join('')}<circle cx="82" cy="75" r="3"/><circle cx="52" cy="9" r="2.7"/><circle cx="137" cy="3" r="2.6"/></g></svg>`
 }
 function panel(n,local){
  const pic=(plateCopy[n.key]?n.key:n.p.cover)||({math:'autumn',physics:'summer',ml:'spring'})[n.group]
  return `<section class="g-card" data-group="${n.group}" data-detail="${n.key}">
   <div class="g-art">${img(pic,'')}</div>
   <div class="g-copy"><div class="g-row g-facts"><span>${t(...groups[n.group])} · ${meta(n)}</span><span>${flower(n)}${stageName(n.stage)}</span></div>
   <h2>${esc(title(n))}</h2><p>${esc(t(n.about,n.description))}</p>
   <div class="g-actions">${n.key==="BytheBridge"?bridgeLink():""}<a ${addr(n)}>${n.p.url?t('打开 PDF ↗','Open PDF ↗'):t('阅读原文 →','Read →')}</a>
   <button data-g="focus">${graphIcon}${local?t('返回全图','Full map'):t('局部图谱','Local map')}</button></div>
   ${references(n)}
   <details class="g-notes"><summary>${t('查看关联依据','Why these links?')}</summary>${[false,true].flatMap(rev=>links(n.key,rev).map(e=>`<p><b>${esc(label(get(rev?e.from:e.to)))}</b>　${t(e.basis,e.details)}</p>`)).join('')}</details>
   </div></section>`
 }
 function help(){
  const words=[
   ['花色代表分类，花形代表当前收录版本的成长状态。','Colour shows the subject. Flower shapes describe the edition on the shelf.'],
   ['有序言或框架','Preface or outline'],['已有正文，部分章节待续','Partly written'],['可独立阅读的文章或笔记','Standalone writing or notes'],
   ['虚线是按人物、文字或主题整理的延伸阅读。实线表示卷次或原文链接。选中后，箭头指向关联的下一项，反向链接列出指向这里的内容。','Dashed lines suggest related reading. Solid lines show volume order or original hyperlinks. Arrows on selected links point to their destinations.'],
   ['点花查看详情和关联依据。局部图谱只保留所选内容和直接关联项，选择相邻的花可以继续探索。','Select a flower to see its links and evidence. Local maps show one item and its neighbours. Select a neighbour to move on.']
  ]
  return `<h2>${t('如何读这张图','Reading the map')}</h2><p>${t(...words[0])}</p>${stages.map((stage,i)=>`<div data-group="lit">${flower({stage})}${stageName(stage)} · ${t(...words[i+1])}</div>`).join('')}<p>${t(...words[4])}</p><p>${t(...words[5])}</p>`
 }
 function mount(el,posts,options){
  if(options.compact){compactView(el);return}
  const urlKey=location.hash.split('/')[2]||''
  let local=lookup.has(urlKey),chosen=local?urlKey:'BytheBridge'
  let group=new URLSearchParams(urlKey.startsWith('?')?urlKey:'').get('group')||''
  if(!Object.hasOwn(groups,group))group=''
  let list=false,stage='',query='',route=0,scale=1,dx=0,dy=0,drag=null
  const mobile=matchMedia('(max-width:960px)')
  const abort=new AbortController(),listen=(target,event,func)=>target.addEventListener(event,func,{signal:abort.signal})
  const msg=t('搜索花园内的标题、主题和人物','Search titles, topics and characters')
  const groupLabel=g=>g?t(...groups[g]):t('全部','All')
  el.innerHTML=`<div class="g-top g-row"><div><h1>${t('知识花园','Knowledge garden')}</h1><i lang="fr">Le Jardin des savoirs</i></div>
   <div class="g-views"><button data-g="map">${graphIcon}${t('图谱','Map')}</button><button data-g="list">${listIcon}${t('列表','List')}</button>
   <button data-g="help" aria-label="${t('图谱说明','Map guide')}" title="${t('图谱说明','Map guide')}">?</button></div></div>
   <div class="g-row g-toolbar"><div class="g-groups">${['',...Object.keys(groups)].map(g=>`<button data-filter="${g}" data-group="${g}">${g?'<u></u>':''}${groupLabel(g)} <i>${all.filter(n=>!g||n.group===g).length}</i></button>`).join('')}</div>
   <div class="g-fields"><select aria-label="${t('成长状态','Growth stage')}"><option value="">${t('全部状态','All stages')}</option>${stages.map(s=>`<option value="${s}">${stageName(s)}</option>`).join('')}</select><label>${ic('search',17)}<input type="search" placeholder="${t('搜索节点','Search garden')}" aria-label="${msg}" autocomplete="off"></label></div></div>
   <div class="g-context" hidden></div>
   <div class="g-board"><div class="g-field"></div><aside class="g-detail" aria-live="polite"></aside></div>
   <div class="g-row g-caption"><span role="status"></span><button data-g="help">${stages.map(stage=>`<span>${flower({stage})}${stageName(stage)}</span>`).join('')}</button></div>
   <section class="g-routes"><div class="g-row"><div><h2>${t('阅读路线','Reading paths')}</h2><i lang="fr">Itinéraires</i></div>
    <div class="g-tabs">${routes.map((r,i)=>`<button data-route="${i}">${label(r)}</button>`).join('')}</div></div><div class="g-steps"></div></section>`
  const find=s=>$(s,el),field=find('.g-field'),detail=find('.g-detail'),input=find('input'),select=find('select')
  let visible=[],lines=[]
  function steps(){
   const r=routes[route]
   for(const b of $$('[data-route]',el))b.setAttribute('aria-pressed',+b.dataset.route===route)
   find('.g-steps').innerHTML=`<span>${t(r.type,r.order)}</span>${r.keys.map((k,i)=>{
    const n=get(k)
    return `<a ${addr(n)} data-group="${n.group}" title="${esc(title(n))}"><i>0${i+1}</i> ${label(n)} ${n.p.url?'↗':''}</a>`
   }).join('')}`
  }
  function filter(){
   const norm=s=>s.toLowerCase().replace(/[\s·_-]+/g,'')
   const needle=norm(query)
   visible=all.filter(n=>(!group||group===n.group)&&(!stage||stage===n.stage)&&(!needle||
    [n.zh,n.en,n.p.title,n.p.short,n.about,n.description,...groups[n.group],...(n.p.tags||[]),...n.p.aliases||[]].some(v=>v&&norm(v).includes(needle))))
   if(local){
    const adjacent=edges.filter(e=>[e.from,e.to].includes(chosen)).flatMap(e=>[e.from,e.to])
    visible=[get(chosen),...visible.filter(n=>chosen!==n.key&&adjacent.includes(n.key))]
   }
   if(!visible.some(n=>n.key===chosen))chosen=visible[0]?.key
   const keys=new Set(visible.map(n=>n.key))
   lines=edges.filter(e=>keys.has(e.from)&&keys.has(e.to)&&(!local||[e.from,e.to].includes(chosen)))
  }
  function positions(){
   const tall=field.clientWidth<565, size=visible.length
   if(size===all.length)return visible.map(n=>n.xy.slice(tall?2:0,tall?4:2))
   // Keep the sequence of volumes on one branch when the literature shelf is isolated.
   if(size===8&&visible.every(n=>n.group==='lit')){
    return tall?[[34,38],[17,16],[48,8],[82,17],[16,62],[43,80],[67,48],[82,71]]:
     [[37,39],[16,19],[44,10],[75,18],[13,56],[32,78],[65,57],[82,79]]
   }
   if(size===1)return [[50,44]]
   if(size===2)return tall?[[38,29],[62,65]]:[[29,38],[71,54]]
   if(local||size<=8){
    const offset=local?1:0, count=size-offset
    return visible.map((n,i)=>{
     if(local&&i===0)return [50,47]
     const angle=(i-offset)*2*Math.PI/count+(count===2?-.6:-Math.PI/2)
     return [50+Math.cos(angle)*(tall?31:34),45+Math.sin(angle)*32]
    })
   }
   const cols=tall?2:4,rows=Math.ceil(size/cols)
   return visible.map((n,i)=>{
    const row=Math.floor(i/cols),num=Math.min(size-row*cols,cols)
    return [50+(i%cols-(num-1)/2)*(tall?46:24),6+(row+.38)*84/rows+(i%2)*3]
   })
  }
  function graph(){
   const tall=field.clientWidth<565
   field.classList.toggle('g-tall',tall)
   field.classList.toggle('g-small',visible.length<=8)
   field.style.setProperty('--rows',Math.ceil(visible.length/2))
   field.innerHTML=`<div class="g-window">${sprig()}${sprig()}<div class="g-plane"></div>
    <div class="g-scale"><button data-g="less" aria-label="${t('缩小','Zoom out')}">−</button><button data-g="reset" title="${t('恢复原图','Reset zoom')}" aria-label="${t('重置缩放','Reset zoom')}">100%</button><button data-g="more" aria-label="${t('放大','Zoom in')}">+</button></div></div>`
   const pos=positions(),plane=find('.g-plane')
   const w=plane.clientWidth,h=plane.clientHeight
   const points=new Map(visible.map((n,i)=>[n.key,[pos[i][0]*w/100,pos[i][1]*h/100]]))
   plane.innerHTML=`<svg viewBox="0 0 ${w} ${h}" class="g-lines" preserveAspectRatio="none" aria-hidden="true"><defs>
    <marker id="g-tip" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" refX="5" refY="5" orient="auto"><path d="M1 1 L8 5 L1 9 L4 5Z" fill="var(--muted)"/></marker></defs>
    ${lines.map((e,i)=>{
     const [x,y]=points.get(e.from),[a,b]=points.get(e.to)
     const bow=(i%2?1:-1)*.13
     let cx=(x+a)/2+(y-b)*bow,cy=(y+b)/2+(a-x)*bow
     if(visible.length===all.length&&e.from==='note-python'&&e.to==='note-pytorch'){
      cx=tall?w*.72:w*.76;cy=tall?h:1.05*h
     }
     const mx=(x+a+2*cx)/4,my=(y+b+2*cy)/4
     return `<g data-from="${e.from}" data-to="${e.to}" data-group="${get(e.from).group}" class="${e.type}"><path d="M${x} ${y} Q${(x+cx)/2} ${(y+cy)/2} ${mx} ${my} Q${(cx+a)/2} ${(cy+b)/2} ${a} ${b}"/></g>`
    }).join('')}</svg>
    ${visible.map((n,i)=>`<button class="g-node" data-pick="${n.key}" data-group="${n.group}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" title="${esc(title(n))} · ${stageName(n.stage)}" aria-label="${esc(title(n))} · ${kind(n)} · ${stageName(n.stage)}"><span>${flower(n)}</span><b>${esc(label(n))}</b></button>`).join('')}`
   move()
  }
  function mark(){
   for(const b of $$('.g-field [data-pick]',el))b.setAttribute('aria-pressed',b.dataset.pick===chosen)
   for(const path of $$('.g-lines g',el))path.classList.toggle('g-connected',[path.dataset.from,path.dataset.to].includes(chosen))
  }
  function move(){
   const plane=find('.g-plane')
   if(!plane)return
   const clamp=(v,len)=>Math.max(-len,Math.min(len,v))
   dx=clamp(dx,plane.clientWidth*(scale-1)/2)
   dy=clamp(dy,plane.clientHeight*(scale-1)/2)
   plane.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`
   plane.classList.toggle('g-zoomed',scale>1)
   find('[data-g="reset"]').textContent=Math.round(scale*100)+'%'
   find('[data-g="more"]').disabled=scale>=2.5
   find('[data-g="less"]').disabled=scale<=1
  }
  function fields(){
   const extra=!!(group||stage||query)
   const context=find('.g-context')
   context.hidden=!local&&!extra
   context.innerHTML=local?`<span>${graphIcon} ${t('局部图谱','Local map')} · ${esc(label(get(chosen)))}</span><button data-g="clear">← ${t('返回全图','Full map')}</button>`:extra?`<span>${visible.length} ${t('项匹配','results')}</span><button data-g="clear">${t('清除筛选','Clear filters')} ×</button>`:''
   for(const b of $$('[data-filter]',el))b.setAttribute('aria-pressed',b.dataset.filter===group&&!local)
   find('[data-g="list"]').setAttribute('aria-pressed',list)
   find('[data-g="map"]').setAttribute('aria-pressed',!list)
   find('.g-board').classList.toggle('g-empty',!visible.length)
   find('.g-board').classList.toggle('g-list',list)
   find('[role="status"]').textContent=t(`${visible.length} 个节点　·　${lines.length} 条关联`,`${visible.length} nodes　·　${lines.length} links`)
  }
  function draw(){
   filter();fields()
   if(!visible.length){
    detail.innerHTML=''
    field.innerHTML=`<p>${t('没有找到匹配的内容','No matching items')}<button data-g="clear">${t('查看全部','Show all')}</button></p>`
    return
   }
   if(list){
    field.innerHTML=`<div class="g-ledger">${visible.map(n=>`<button data-group="${n.group}" data-pick="${n.key}">${flower(n)}<span>${esc(title(n))}<small>${t(...groups[n.group])} · ${meta(n)}</small></span><span>${stageName(n.stage)}</span>${ic('arrow',16)}</button>`).join('')}</div>`
   }else graph()
   mark()
   detail.innerHTML=mobile.matches?'':panel(get(chosen),local)
   detail.scrollTop=0
  }
  function clear(){
   local=false;query=input.value='';group=stage=select.value=''
   if(location.hash!=='#/garden')history.replaceState(null,'','#/garden')
   scale=1;dx=dy=0
  }
  function showCard(){
   if(!chosen)return
   const n=get(chosen)
   modal(panel(n,local),'g-sheet',title(n))
   dialog.scrollTop=0
   $('.x',dialog)?.focus({preventScroll:true})
  }
  function click(e){
   const b=e.target.closest('button')
   if(!b)return
   const {filter:f,pick:key,g:act,route:i}=b.dataset
   if(i!==undefined){route=Number(i);steps();return}
   if(f!==undefined){
    local=false;group=f;scale=1
    if(location.hash!=='#/garden')history.replaceState(null,'','#/garden')
    draw();return
   }
   if(key&&lookup.has(key)){
    const fromCard=b.classList.contains('g-rel')
    if(!visible.some(n=>n.key===key))clear()
    chosen=key
    if(local){
     history.replaceState(null,'','#/garden/'+chosen)
     scale=1;draw()
    }else{
     mark()
     if(!mobile.matches){detail.innerHTML=panel(get(key),false);detail.scrollTop=0}
    }
    if(mobile.matches)showCard()
    else if(fromCard||local){
     const target=find('.g-field [data-pick="'+chosen+'"]')
     if(fromCard&&list)target.scrollIntoView({block:'nearest'})
     if(fromCard&&!list&&scale>1){scale=1;move()}
     target?.focus({preventScroll:true})
    }
    return
   }
   switch(act){
    case 'help':modal(help(),'g-help',t('图谱说明','Map guide'));dialog.scrollTop=0;return
    case 'map':case 'list':list=act==='list';scale=1;draw();return
    case 'focus':case 'clear':{
     const zoomIn=act==='focus'&&!local
     if(dialog.open)dialog.close()
     clear()
     if(zoomIn){local=true;list=false;history.replaceState(null,'','#/garden/'+chosen)}
     else if(act==='focus')list=false
     draw()
     if(act==='focus'||mobile.matches)el.scrollIntoView({block:'start',behavior:'instant'})
     return
    }
    case 'less':case 'more':case 'reset':{
     const old=scale
     scale=act==='reset'?1:Math.max(1,Math.min(2.5,scale+(act==='more'?.25:-.25)))
     const anchor=find('.g-node[aria-pressed="true"]')
     const plane=find('.g-plane')
     dx-=(anchor.offsetLeft-plane.clientWidth/2)*(scale-old)
     dy-=(anchor.offsetTop-plane.clientHeight/2)*(scale-old)
     move();return
    }
   }
  }
  const update=()=>{
   if(local||location.hash!=='#/garden')history.replaceState(null,'','#/garden')
   stage=select.value;query=input.value.trim();local=false;scale=1;draw()
  }
  listen(input,'input',update);listen(select,'change',update)
  listen(input,'keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&chosen)find('.g-field [data-pick]')?.click()})
  listen(el,'click',click);listen(dialog,'click',e=>{if(dialog.classList.contains('g-sheet'))click(e)})
  listen(field,'pointerdown',e=>{
   if(scale===1||e.target.closest('button')||e.button!==0)return
   drag={x:e.clientX-dx,y:e.clientY-dy,id:e.pointerId}
   field.setPointerCapture(e.pointerId)
  })
  listen(field,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   dx=e.clientX-drag.x;dy=e.clientY-drag.y;move()
  })
  listen(field,'lostpointercapture',()=>{drag=null})
  listen(field,'focusin',e=>{
   const b=e.target.closest('.g-node')
   if(!b||scale===1||!b.matches(':focus-visible'))return
   const plane=find('.g-plane')
   dx=(plane.clientWidth/2-b.offsetLeft)*scale;dy=(plane.clientHeight/2-b.offsetTop)*scale;move()
  })
  steps();draw()
  let width=field.clientWidth,narrow=mobile.matches
  const observer=new ResizeObserver(()=>{
   if(width===field.clientWidth&&narrow===mobile.matches)return
   width=field.clientWidth;narrow=mobile.matches
   if(!mobile.matches&&dialog.open&&dialog.classList.contains('g-sheet'))dialog.close()
   scale=1;draw()
  })
  observer.observe(field)
  return ()=>{abort.abort();observer.disconnect()}
 }
 return {mount,article}
})()
window.mountGarden=gardenIndex.mount
const gardenArticle=gardenIndex.article



;
'use strict';
const filters={category:'',tag:''};
let disposeMap,section='home',activePost,artIndex=0;
function hero(){
 return `<section id="hero" data-light="${phase()}">
  <div class="landscape">${printedSeason(current())}</div>
  <div class="shade"></div>
  <div class="title-block">
   ${botanica()}
   ${coverHeading()}
   <div class="translation"><span>${esc(prefs.subtitle === defaults.subtitle ? t(prefs.subtitle,'In Search of Lost Time') : prefs.subtitle)}</span></div>
   <p id="quote">${esc(t(...quotes[current()]))}</p>${homeShortcuts()}
  </div>
  ${button('explore',t('向下探索','Explore'),`<i>Découvrir</i><svg width="22" height="35" viewBox="0 0 22 35" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M11 0v33M5 26l6 7 6-7"/></svg>`,'discover')}
  <div class="weather"></div>
 </section>`;
}
function intro(){
 return `<div class="intro"><a href="#/about" class="portrait">${img('alice',author,'loading="lazy"')}</a>
 <div><i lang="fr">Préface</i><h2>${t('你好，我是','Bonjour, I’m')} ${esc(author)}</h2>
 <p class="profile-bio">${profile()}</p>
 ${jump('about',t('关于我','About me'))}
 <a class="jump" style="margin-inline-start:20px" href="${oldHome}">${t('原学术主页','Academic site')} ${ic('arrow',20)}</a></div></div>`;
}
function fragmentList(max=Infinity){
 const user=posts.filter(p=>p.category==='碎片').map(p=>({text:p.excerpt,date:p.date,url:href(p)}));
 const items=[...user,...cfg.fragments].sort((a,b)=>b.date.localeCompare(a.date));
 if(!items.length)for(const p of posts.filter(p=>p.demo&&['读书笔记','随笔','光影'].includes(p.category))){
   items.push({text:p.excerpt,date:p.date,url:href(p),demo:true});
 }
 return items.length?items.slice(0,max).map(f=>`<div class="fragment"><time>${esc(f.date)} ${demoMark(f)}</time><p>${f.url?`<a href="${esc(f.url)}">${esc(f.text)}</a>`:esc(f.text)}</p></div>`).join(''):empty();
}
function homeView(){
 const latest=posts.filter(p=>p.category!=='碎片').slice(0,3);
 const parts=[welcome()];
 if(latest.length)parts.push(`<section>${heading('最近的文字','Latest writing','Écrits',jump('posts',t('全部文章','All posts')))}${cards(latest)}</section>`);
 parts.push(intro());
 if(posts.length>1)parts.push(`<section>${heading('知识花园','Knowledge garden','Le Jardin',jump('garden',t('完整图谱','Full map')))}<div id="map" class="compact"></div></section>`);
 if(!posts.length)parts.push(`<section style="padding-bottom:72px">${heading('四季','Four Seasons','Les saisons',jump('gallery',pick('gallery')))}${gallery()}</section>`);
 if(posts.some(p=>p.category==='碎片'||p.demo)||cfg.fragments.length)parts.push(`<section class="last">${heading('时间碎片','Moments','Fragments',jump('fragments',t('所有碎片','All moments')))}${fragmentList(3)}</section>`);
 if(posts.length>1)parts.push(`<div class="wander">${travel()}</div>`);
 return hero()+'<div class="wrap home-content">'+parts.join('')+'</div>';
}
function catalogue(){return journalShelf()}
function archives(){
 return uniq(posts.map(p=>p.date.slice(0,4))).map(year=>`<div class="year"><h2>${year}</h2><div>${brief(posts.filter(p=>p.date.startsWith(year)))}</div></div>`).join('')||empty()
}
function comments(term){
 if(embedded)return '<div class="waiting">试读时不加载评论</div>'
 const ready=cfg.giscus.repoId&&cfg.giscus.categoryId&&location.origin==='https://'+cfg.github+'.github.io';
 const path=term==='guestbook'?'/guestbook':'/post/'+activePost.slug;
 const hub='https://github.com/'+cfg.giscus.repo+'/discussions';
 const intro=t('使用 GitHub 账号即可公开留言。','Sign in with GitHub to leave a public comment.');
 if(location.protocol!=='https:')return `<div class="waiting">${ic('book',24)}<a href="https://${cfg.github}.github.io/#${esc(path)}">${t('前往线上博客参与讨论','Join the discussion on the live blog')} ↗</a></div>`;
 const start=hub+'/new?category=general&title='+encodeURIComponent(term==='guestbook'?'ALICE · 留言簿':'ALICE · '+activePost.title);
 const link=ready?hub:start;
 return `<div class="comments" data-term="${esc(term)}">
  <p style="text-align:center;font-size:.94em;line-height:1.9;color:var(--muted)">${intro}
   <a class="jump" target="_blank" rel="noopener noreferrer" href="${esc(link)}">${ready?t('查看讨论区','View discussions'):t('在 GitHub 留言','Comment on GitHub')} ↗</a>
  </p>${ready?`<div class="giscus" id="${activePost?.canonical?'comments':esc(path)}"></div>`:''}
 </div>`;
}
function renderComments(){
 const box=$('.comments'),container=$('.comments .giscus');
 if(!container)return;
 window.aliceDiscussion?.('ALICE / '+box.dataset.term,lang);
 const origin='https://giscus.app',theme=doc.dataset.theme;
 const frame=$('iframe.giscus-frame',container);
 if(frame){
  frame.contentWindow.postMessage({giscus:{setConfig:{theme}}},origin);
  return;
 }
 if($('script',box))return;
 // Keep the current hash route when readers return from GitHub sign-in.
 const direct=activePost?.canonical;
 const hash=direct?'':'#'+container.id;
 let meta=$('meta[name="giscus:backlink"]');
 if(!meta){meta=document.createElement('meta');meta.name='giscus:backlink';document.head.append(meta)}
 meta.content=location.origin+(direct||location.pathname+hash);
 const el=document.createElement('script');
 el.src=origin+'/client.js';
 const attrs={...cfg.giscus,mapping:'specific',emitMetadata:'1',term:'ALICE / '+box.dataset.term,strict:'1',reactionsEnabled:'1',inputPosition:'top',lang:lang==='zh'?'zh-CN':'en',theme,loading:'lazy'};
 Object.assign(el.dataset,attrs);
 el.async=true;el.crossOrigin='anonymous';
 el.onload=()=>{
  if(hash&&container.isConnected&&!location.hash)history.replaceState(history.state,'',location.pathname+location.search+hash);
 };
 el.onerror=()=>{container.textContent=t('评论区加载失败，请通过上方链接访问。','Comments could not load. Use the link above.')};
 box.append(el);
}

'use strict';
const ricons={
 list:'<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.6M3 12h.6M3 18h.6" stroke-width="2.4"/>',
 chat:'<path d="M21 11a8.7 8.7 0 0 1-9 8.5 10 10 0 0 1-4.6-1L3 20l1.5-4.5A8 8 0 0 1 3 11a9 8.5 0 0 1 18 0Z"/><path d="M8 10h8M8 13h5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 return:'<path d="m9 5-7 7 7 7M2 12h20"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4Z"/>'
}
Object.assign(icons,ricons);
const rAction=(act,label,inside,cls='',extra='')=>button(act,label,inside,'reader-action '+cls,extra);
function readerBack(p){
 const note=p?.note, dest=note?'books':'posts';
 return `<a class="reader-back" href="#/${dest}">${ic('return',17)}<span>${note?t('书房','Library'):t('全部文章','All posts')}</span></a>`
}
function readerHeader(){
 const header=$('#header');
 if(section==='post'&&activePost)header.insertAdjacentHTML('afterbegin',readerBack(activePost));
 else if(section==='academic')header.insertAdjacentHTML('afterbegin','<a class="reader-back" href="#/">'+ic('return',17)+pick('home')+'</a>');
 const menu=$('[data-act=menu]',header);
 if(menu){
  menu.setAttribute('aria-haspopup','dialog');
  menu.setAttribute('aria-controls','dialog');
 }
}
function mobileSheet(){
 const items=[...navKeys.slice(0,-1),...extras];
 const tools=section==='post'||section==='academic'?`<div class="sheet-tools">
  ${button('reader-search',t('搜索','Search'),ic('search',18)+' '+t('搜索','Search'))}
  ${cfg.tracks.length?button('reader-music',t('音乐','Music'),ic('music',18)+' '+t('音乐','Music')):''}
  ${button('language',t('英文界面','中文界面'),t('English','中文'))}
 </div>`:'';
 modal(`<div class="menu-heading">${t('菜单','Menu')}</div>${tools}${readingFriend.pocket()}<nav class="mobile-links" aria-label="${t('网站导航','Site navigation')}">${items.map(menuLink).join('')}</nav>`,'mobile-sheet',t('菜单','Menu'));
 const here=section==='post'?(activePost?.note?'books':'posts'):section;
 const current=items.indexOf(here);
 if(current!==-1)$$('.entry',dialog)[current]?.setAttribute('aria-current','page');
}
function readingTools(){
 const text=t('字号','Type size');
 return `<div class="reading-tools" role="group" aria-label="${text}">
 ${rAction('smaller',t('缩小字号','Smaller type'),'A<span>−</span>','r-size')}
 ${rAction('larger',t('放大字号','Larger type'),'A<span>+</span>','r-size')}
 <span class="sr-only" role="status"></span>
 </div>`
}
function makeTOC(p){
 const toc=[{id:'start-reading',title:t('正文','Text')},...p.toc,{id:'continue-reading',title:t('延伸阅读','Read next')},{id:'responses',title:t('评论','Comments')}];
 return toc.map(h=>rAction('toc',h.title,esc(h.title),'r-section level-'+h.level,`data-id="${esc(h.id)}"`)).join('');
}
function switchTOC(){
 modal(`<h2>${t('目录','Contents')} <i>Sommaire</i></h2><div class="reader-outline">${makeTOC(activePost)}</div>`,'reader-sheet',t('目录','Contents'));
 markSection()
}
function markSection(){
 if(!activePost)return
 const parts=$$('.r-rail .r-section');
 let current='start-reading';
 for(const el of parts){
  const anchor=document.getElementById(el.dataset.id);
  if(anchor&&anchor.getBoundingClientRect().top<=innerHeight*.4)current=anchor.id;
 }
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)current='responses';
 for(const el of $$('.r-section')){
  el.classList.toggle('here',el.dataset.id===current);
  if(el.dataset.id===current)el.setAttribute('aria-current','location');
  else el.removeAttribute('aria-current');
 }
 for(const el of $$('[data-act=smaller]'))el.disabled=readingSize<=15;
 for(const el of $$('[data-act=larger]'))el.disabled=readingSize>=25;
}
function goReadingPart(id){
 const el=document.getElementById(id);if(!el)return;
 if(dialog.open)dialog.close();
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});scrollToItem(el);
}
function bookend(p){
 const list=p.note?readingNotes.slice().sort((a,b)=>b.date.localeCompare(a.date)):posts.filter(q=>q.category!=='碎片');
 const pos=list.indexOf(p);
 const prev=pos>=0?list[pos+1]:null, next=pos>0?list[pos-1]:null;
 function leaf(q,back){
  const side=back?'prev':'next', target=q?href(q):p.note?'#/books':'#/posts';
  const label=q?(back?t('上一篇','Older'):t('下一篇','Newer')):t('返回','Back to');
  const caption=q?q.title:p.note?t('书房','Library'):t('全部文章','All posts');
  return `<a class="turn-page ${side}" href="${target}"><span>${back?ic('return',17):''} ${label} ${back?'':ic('arrow',17)}</span><strong>${esc(caption)}</strong></a>`
 }

 return `<section id="continue-reading" class="further">
 <div class="page-turns">${leaf(prev,true)}${leaf(next,false)}</div>
 ${gardenArticle(p)}
 </section>`;
}
function relatedTo(p,prev,next){
 const same=p.links.map(bySlug);
 const cross=readingNotes.filter(n=>n.links.includes(p.slug));
 const all=[...cross,...same,...posts.filter(q=>q.links.includes(p.slug))];
 return uniq(all).filter(q=>q&&q!==p&&q!==prev&&q!==next).slice(0,3)
}
function article(p){
 const bodyLabel=p.note?t('学习笔记','Study notes'):p.tags.includes('追忆似水年华')?t('追忆似水年华','In Search of Lost Time'):p.english?t('机器学习','Machine learning'):category(p.category);
 const collection=p.note?'Carnet':p.english?'Études':p.archive?'Écrits':'Journal';
 const epigraph=p.epigraph?`<p class="epigraph">${esc(p.epigraph)}</p>`:'';
 const length=t('约 '+Math.max(1,Math.ceil(p.words/(p.english?200:300)))+' 分钟',''+Math.max(1,Math.ceil(p.words/(p.english?200:300)))+' min');
 const label=t('目录','Contents');
 const mobile=`<div class="mobile-reading">${rAction('outline',label,ic('list',18)+label,'outline')}${readingTools()}${rAction('toc',t('查看评论','View comments'),ic('chat',18)+t('评论','Discuss'),'outline','data-id="responses"')}</div>`;
 const book=p.note?'#/books':'#/posts';
 const source=p.paperurl?`<p class="source-link"><a target="_blank" rel="noopener noreferrer" href="${esc(p.paperurl)}">${t('原文所附资料','Further material')} ↗</a></p>`:'';
 return `<article class="reading" aria-labelledby="essay-title">
  <header class="opening season-${p.cover}">
   <div class="panorama">${img(plateCopy[p.slug]?p.slug:p.cover,'','fetchpriority="high"')}</div>
   <div class="opening-inner">
    <a class="folio" href="${book}">${esc(bodyLabel)} <i lang="fr">${collection}</i></a>
    <h1 id="essay-title" ${p.english||p.note?'lang="en"':''}>${esc(p.title)}</h1>
    <div class="imprint"><a href="#/about">${img('alice',author)}${esc(author)}</a><time datetime="${p.date}">${simpleDate(p)}</time><span>${ic('clock',15)}${length}</span><span class="edition-count" hidden></span>${shareAction(p)}</div>
   </div>
  </header>
  ${mobile}
  <div class="read-grid">
   <aside class="r-rail">
    ${readerBack(p)}
    <div class="rail-name">${label} <i lang="fr">Sommaire</i></div>
    <nav class="reader-outline" aria-label="${label}">${makeTOC(p)}</nav>
   </aside>
   <div class="read-column">
    <section class="body-text ${p.english?'english':p.note?'technical':'literary'}" id="start-reading" ${p.english?'lang="en"':''}>
     ${epigraph}${p.html}${source}<div class="fin">${botanica()}</div>
     ${p.note?'':'<div class="story-tags">'+p.tags.map(k=>'<a href="#/posts/tag/'+encodeURIComponent(k)+'"># '+esc(k)+'</a>').join('')+'</div>'}
    </section>
    ${bookend(p)}
    <section id="responses">${heading('评论','Discussion','Commentaires')}${comments(p.canonical||'post-'+p.slug)}</section>
   </div>
   <aside class="r-options" aria-label="${t('阅读工具','Reading tools')}">
    ${readingTools()}
    ${rAction('toc',t('查看评论','Comments'),ic('chat',19),'r-goto','data-id="responses"')}
    ${rAction('top',t('回到顶部','Back to top'),ic('up',18),'r-goto')}
   </aside>
  </div>
 </article>`;
}
function notesList(){
 return `<div class="narrow r-notes">${heading('学习笔记','Study notes','Carnet')}
 ${readingNotes.slice().reverse().map(q=>`<a href="${href(q)}" class="row"><time>${simpleDate(q)}</time><span>${esc(q.title)}</span>${ic('arrow',18)}</a>`).join('')}</div>`
}
function academic(){
 const docs=list=>list.map(([title,url])=>`<a href="${esc(volumes.find(v=>url.endsWith("/"+v.key+".pdf"))?.url||oldSite+url)}" target="_blank" rel="noopener noreferrer" class="friend archive-doc"><span>${esc(title)}</span><small>PDF ↗</small></a>`).join('');
 return `<div class="academic-page">${pageHead('academic')}
 <nav class="academic-nav">${jump('posts',t('全部文章','All posts'))}${jump('books',pick('books'))}${jump('fiction',pick('fiction'))}
 <a href="${oldSite}/cv/" target="_blank" rel="noopener noreferrer">${t('简介','CV')} ↗</a>
 <a href="${oldSite}/portfolio/" target="_blank" rel="noopener noreferrer">${t('图集','Portfolio')} ↗</a>
 <a href="/year-archive/">${pick('archive')}</a></nav>
 ${notesList()}
 <section class="narrow">${heading('追忆似水年华','In Search of Lost Time','Œuvres')}${docs(library.slice(0,4))}</section>
 <section class="narrow">${heading('笔记','Notes','Bibliothèque')}${docs(library.slice(4))}</section>
 <details class="narrow"><summary>${t('查看原版说明','Original introduction')}</summary>${originalIntroduction}</details></div>`
}

function gallery(){
 return `<div class="album">${pictures().map((x,i)=>button('photo',x.title,`<div class="cover"><img loading="lazy" src="${esc(i<4?picturePath(seasons[i][0],"-thumb"):x.src)}" alt="${esc(x.title)}"></div><p>${esc(t(x.title,x.en||x.title))}<i>${esc(x.fr)}</i></p>`,'',`data-i="${i}"`)).join('')}</div>`
}
function lightbox(i){
 const list=pictures();
 artIndex=(list.length+i)%list.length;
 const x=list[artIndex];
 const label=esc(t(x.title,x.en||x.title));
 modal(`<img src="${esc(x.src)}" alt="${label}"><div>${button('prev-photo',t('上一幅','Previous'),ic('left'))}<span>${label}　${artIndex+1} / ${list.length}</span>${button('next-photo',t('下一幅','Next'),ic('right'))}</div>`,'lightbox',label);
}
function about(){
 return `<div class="biography"><div class="portrait">${img('alice',author)}</div><h2>${esc(author)}</h2>
 <p class="profile-bio">${profile()}</p>
 <p>${posts.length?t('在知识花园里选一朵花，就能沿着人物、主题和书目寻找下一篇。','Select a flower in the garden to follow characters, subjects and books.'):jump('gallery',t('逛逛四季相册','Explore the four seasons'))}</p>
 <div class="about-links">${jump("now",pick("now"))}<a href="${oldHome}">${pick("academic")} ${ic("arrow",16)}</a>${contactLinks()}<a href="/feed.xml" data-subscribe>RSS ${ic('rss',15)}</a>${jump('guestbook',pick('guestbook'))}</div>${friendLinks()}
 </div>`;
}
function shelf(key,entries){
 const recorded=entries.filter(p=>p.work);
 if(!recorded.length)return cards(entries);
 const isBook=key==='books';
 const label=isBook?heading('书单','Reading list','Lectures'):heading('观影记录','Viewing log','Séances');
 const records=recorded.map(p=>`<a href="${href(p)}" class="row"><time>${simpleDate(p)}</time><span>《${esc(p.work)}》 ${esc(p.creator)} ${demoMark(p)}</span><small>${esc(p.status)}</small>${ic('arrow',18)}</a>`).join('');
 return label+records+'<div class="shelf-notes">'+(isBook?heading('读书笔记','Reading notes','Notes de lecture'):heading('光影札记','Film notes','Carnet de cinéma'))+cards(entries)+'</div>';
}
function page(key,param,value){
 if(key==='now')return nowPage(param);
 if(key==='read'&&param==='BytheBridge')return bookPage([key,param,value]);
 if(key==='academic')return academic();
 if(key==='books')return studyRoom();
 if(key==='fiction')return fictionShelf();
 if(key==='film')return pageHead(key)+shelf(key,posts.filter(p=>['光影','影评','观影记录'].includes(p.category)));
 switch (key){
   case 'posts':return digPage(key)+'<div id="catalogue">'+catalogue()+'</div>';
   case 'archive':return digPage(key)+'<div class="archive-home time-links">${jump("now/"+timeRecords()[0].date.slice(0,4),t("年度回顾","Year by year"))}'+jump('posts',t('全部文章','All posts'))+'</div>'+archives();
   case 'garden':return '<div id="map" class="knowledge"></div>';
   case 'gallery':return albumView();
   case 'fragments':return pageHead(key)+'<section class="fragments">'+fragmentList()+'</section>';
   case 'friends':return pageHead(key)+`<div class="narrow">${cfg.friends.length?cfg.friends.map(x=>`<a class="friend" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗<p>${esc(x.note)}</p></a>`).join(''):`<p class="quiet">${t('还没有收录友链。欢迎到留言簿留下你的博客地址。','No links yet. Leave your blog in the guestbook.')}</p><div class="wander">${jump('guestbook',pick('guestbook'))}</div>`}</div>`;
   case 'guestbook':return pageHead(key,t('读到这里，有什么想留给花园的话吗？','What would you like to leave in the garden?'))+'<section class="narrow">'+comments('guestbook')+'</section>';
   case 'about':return pageHead(key)+about();
   case 'post':if(activePost)return article(activePost);
 }
 return `<div class="page-head"><h1>404</h1><p>${t('这一页已经不在这里了。','This page is no longer here.')}</p>${jump('',pick('home'))}</div>`;
}
function buildPage(preserve=false){
 stopBloom();unmountBook();
 disposeMap?.();disposeMap=undefined;
 const main=$('#main');
 const prev=scrollY;
 const route=location.hash.startsWith('#/')?location.hash.slice(1):document.body.dataset.entry||'/';
 const [key,param,value]=(route.replace(/^\//,'')||'home').split('/');
 section=key==='start'?'home':key;activePost=key==='post'?bySlug(param):null;
 if(!embedded && activePost?.canonical && location.pathname.replace(/\.html$/,'').replace(/\/$/,'')!==activePost.canonical.replace(/\/$/,'')){
   location.replace(activePost.canonical+location.search);return
 }
 if(!embedded && activePost?.original){location.replace(activePost.original);return}
 if(section==='posts'&&!preserve){
   filters.category=filters.tag='';
   if(['tag','category'].includes(param)&&value){
    try{
     const chosen=decodeURIComponent(value);
     const cat=decodeURIComponent(route.split('/')[4]||'');
     if(param==='tag'&&cat&&posts.some(p=>p.category===cat&&p.tags.includes(chosen)))filters.category=cat;
     if(posts.some(p=>param==='tag'?p.tags.includes(chosen):p.category===chosen))filters[param]=chosen
    }catch{}
   }
 }
 document.title=section==='home'?title+' · '+author:(activePost?.title||(Object.hasOwn(names,key)?pick(key):'404'))+' · '+author;
 doc.lang=t('zh-CN','en');
 document.body.dataset.page=section;
 main.innerHTML=section==='home'?homeView():`<div class="wrap page">${page(section,param,value)}</div>`;
 if(!preserve){
   window.scrollTo(0,0);if (!embedded) main.focus({preventScroll:true});
 }
 drawHeader();drawFooter();drawLight();player();updateCompanion();
 if($('#map'))disposeMap=window.mountGarden($('#map'),posts,{compact:key==='home',lang});
 if(preserve)window.scrollTo(0,prev);
 renderComments();onScroll();
 if (!embedded) window.aliceTraffic?.(activePost?.canonical||(section==='home'?'/':'/#/'+key),lang,preserve||key==='start');
 if(activePost)enhanceArticle(activePost);
 if(key==='garden')enhanceTrails(preserve);
 if(key==='read')mountBook();
 mountTime(key,param,preserve);if (!embedded) trackBloom(key,activePost);
}

;
'use strict';
const dialog=$('#dialog'), audio=$('#audio'), dock=$('#player');
let glow,toastTimer,readingSize=Math.min(25,Math.max(Number(read('size'))||18,15)),chosenTrack=0;
let menuOpen=false,playerOpen=false,reminderTimer;
doc.style.setProperty('--reading',readingSize+'px');
const scrollToItem=el=>el?.scrollIntoView({behavior:film.matches?'instant':'smooth',block:'start'});
function toast(msg){
 const box=$('#toast');box.textContent=msg;box.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),2600);
}
function modal(body,kind,label){
 closeMore();playerOpen=false;dock.classList.remove('open');
 dialog.className=kind;dialog.setAttribute('aria-label',label);
 dialog.innerHTML=button('close',t('关闭','Close'),ic('close'),'x')+body;
 if(!dialog.open)dialog.showModal();
}
function closeMore(){
 menuOpen=false;$('#more-list')?.setAttribute('hidden','');$('[data-act="more"]')?.setAttribute('aria-expanded','false');
}
function menuLink(key){
 if(key==='academic')return `<a class="entry" href="${oldHome}">${navigation(key)}</a>`;
 return key==='random'?button('random',pick(key),navigation(key),'entry'):`<a class="entry" href="#/${key==='home'?'':key}">${navigation(key)}</a>`
}
function drawHeader(){
 const primary=section==='post'?(activePost?.note?'books':'posts'):section==='archive'?'posts':extras.includes(section)?'more':section;
 const nav=navKeys.map(key=>{
  if(key==='academic')return `<a class="mainlink" ${primary==="academic"?'aria-current="page"':""} href="${oldHome}">${navigation(key)}</a>`;
  const current=key===primary?'aria-current="page"':'';
  return key==='more'?`<div class="more">${button('more',pick('more'),navigation(key),'mainlink',current+' aria-expanded="false" aria-controls="more-list"')}<div id="more-list" hidden>${extras.map(menuLink).join('')}</div></div>`:`<a class="mainlink" ${current} href="#/${key==='home'?'':key}">${navigation(key)}</a>`;
 }).join('');
 $('#header').innerHTML=logo()+`<nav>${nav}</nav><div class="utilities">
 ${cfg.tracks.length?button('player',t('音乐','Music'),ic('music',20),'header-player icon'):''}
 ${posts.length?button('search',t('搜索全文','Search'),ic('search',22),'icon'):''}
 ${button('theme',doc.dataset.theme==='dark'?t('浅色模式','Light mode'):t('深色模式','Dark mode'),ic(doc.dataset.theme==='dark'?'sun':'moon',22),'icon')}
 ${button('language',t('English interface','中文界面'),t('EN','中'),'lang')}
 ${button('menu',t('菜单','Menu'),ic('menu',24),'mobile icon')}
 </div>`;
 menuOpen=false;readerHeader();
}
function drawFooter(){
 const hidden=companionHidden();
 $('#footer').innerHTML=`<div class="footer-inner wrap">
 <div>${logo()}<span>© ${new Date().getFullYear()} ${esc(author)}</span></div>
 <div class="footlinks"><a href="#/now">${pick("now")}</a><a href="${oldHome}">${pick("academic")}</a><a href="#/archive">${pick("archive")}</a><a href="#/guestbook">${pick('guestbook')}</a>
 <a href="/feed.xml" data-subscribe>RSS ${ic('rss',14)}</a>${contactLinks()}
 <button data-act="companion-toggle" class="companion-link" ${prefs.companion ? '' : 'hidden'}>${hidden?t('唤回陪伴','Show companion'):t('隐藏陪伴','Hide companion')}</button>
 ${button('top',t('回到顶部','Back to top'),ic('up',20))}</div></div>
 <div class="visits"></div>`;
}
function drawLight(){
 const heroEl=$('#hero');if(!heroEl)return;
 const s=seasons[current()];
 heroEl.dataset.light=phase();heroEl.toggleAttribute('data-custom-art',artwork.has(s[0]));
 switchPainting(heroEl,current());
 $('#quote').textContent=t(...quotes[current()]);
 const control=ic(['spring','sun','leaf','winter'][current()],19)+`<span>${t(s[1],s[2])} <b>·</b> ${t(...lights[phase()])}</span>`;
 $('.weather').innerHTML=button('seasons',t('切换季节和时间','Seasons and time'),control,'now')+
 button('prev',t('上一季','Previous season'),ic('left',17),'ring')+button('next',t('下一季','Next season'),ic('right',17),'ring');
}
function chooseScene(){
 const heading=t('花园四时','The four seasons');
 modal(`<h2>${heading}</h2><div class="views">${seasons.map((s,i)=>button('season',s[3],img(s[0])+cnFr(t(s[1],s[2]),s[3]),'',`data-i="${i}" aria-pressed="${current()===i}"`)).join('')}</div>
 <div class="periods">${lights.map((x,i)=>button('period',t(...x),t(...x),'',`data-i="${i}" aria-pressed="${phase()===i}"`)).join('')}</div>
 ${button('auto',t('跟随系统时间','Follow local time'),ic('cloud',16)+' '+t('跟随系统时间','Follow local time'),'jump')}
 `,'scenes',heading);
}
function search(initial=''){
 const title=t('站内搜索','Search');
 const scopes=[t('全部','All'),pick('posts'),pick('fiction'),pick('books')];
 const hint=t('搜索标题、正文或标签，多词用空格隔开','Search titles, text or tags');
 modal(`<div class="search-panel">
   <h2>${title} <i lang="fr">Recherche</i></h2>
   <label class="finder">${ic('search',21)}
    <input type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="search-hits" aria-label="${title}" placeholder="${hint}" maxlength="180" enterkeyhint="search" autocomplete="off" spellcheck="false">
   </label>
   <div class="search-tools">
    <div role="group" aria-label="${t('搜索范围','Search in')}">${scopes.map((name,i)=>`<button type="button" data-scope="${i}" aria-pressed="${i===0}">${esc(name)}</button>`).join('')}</div>
    <span class="search-total" role="status" aria-live="polite"></span>
   </div>
   <div class="found" role="listbox" aria-label="${t('搜索结果','Search results')}" id="search-hits"></div>
   <div class="search-empty" hidden>${ic('book',29)}<strong>${t('没有找到匹配的内容','No matches found')}</strong>
    <p>${t('试试更短的关键词，或减少搜索词。','Try a shorter phrase or fewer words.')}</p>
    <button type="button">${t('查看全部','Show all')}</button>
   </div>
   <div aria-hidden="true" class="search-keys"><span>↑  ↓　${t('选择','Select')}</span><span>↵　${t('打开','Open')}</span><span>Esc　${t('关闭','Close')}</span></div>
  </div>`,'searchbox',title);
 const input=$('.finder input',dialog),list=$('.found',dialog),empty=$('.search-empty',dialog);
 const buttons=$$('[data-scope]',dialog);
 const cache=search.textCache??=new WeakMap();
 loadPageText().then(()=>{
  if(input.isConnected&&dialog.open){for(const v of volumes)cache.delete(v);update()}
 }).catch(()=>{
  if(input.isConnected&&dialog.open)toast(t('PDF 正文暂未载入，仍可查书名和文章。','PDF text unavailable. Title and article search still works.'))
 });
 // Normalise PDF line breaks once, retaining physical page boundaries.
 const tidy=s=>String(s||'').normalize('NFC').replace(/[Ａ-Ｚａ-ｚ０-９ﬀ-ﬆ]/g,c=>c.normalize('NFKC')).replace(/[\u00ad\u200b\ufeff]/g,'')
   .replace(/(\p{Script=Han})\s+(?=\p{Script=Han})/gu,'$1').replace(/\s+/g,' ').trim();
 const fold=s=>tidy(s).toLowerCase();
 function pages(item,pdf){
  if(!cache.has(item)){
   let body=item.text||'';
   if(!pdf)body=body.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/<\/?pre>|\*{2}/gi,' ');
   cache.set(item,body.split('\f').map(raw=>{const text=tidy(raw);return {text,lower:text.toLowerCase()}}));
  }
  return cache.get(item)
 }
 const labels={
  fiction:t('小说','Fiction'),notes:t('笔记','Notes'),
  exercises:t('习题解','Solutions'),paper:t('论文','Paper')
 };
 function record(item,pdf){
  const scope=pdf?(item.kind==='fiction'?2:3):item.note?3:1;
  const subject=pdf?t(item.subject,item.subjectEn||item.subject):category(item.category);
  const kind=pdf?labels[item.kind]:item.note?t('学习笔记','Study notes'):t('文章','Article');
  const meta=uniq([kind,subject,(!pdf&&simpleDate(item)),pdf&&'PDF'].filter(Boolean));
  const aliases=uniq([item.short,...(item.aliases||[]),...(item.tags||[]),item.subject,item.subjectEn,item.date,item.category,scopes[scope],pdf&&'PDF'].filter(Boolean));
  return {item,pdf,scope,meta,aliases,main:fold(item.title),extra:[...meta,...aliases].map(fold).join(' ')}
 }
 const records=[...[...posts,...readingNotes].sort((a,b)=>b.date.localeCompare(a.date)).map(p=>record(p,false)),...volumes.map(p=>record(p,true))];
 let scope=0,selected=-1,composing=false,results=[];
 function match(r,terms){
  let score=0;
  const needed=[];
  for(const term of terms){
   if(r.main.includes(term))score+=r.main===term?200:60;
   else if(r.extra.includes(term))score+=30;
   else needed.push(term);
  }
  if(!needed.length)return {r,score:score+100};
  // Each word must be present in this document. Prefer the first page
  // with all missing terms, or the page matching the most of them.
  const doc=pages(r.item,r.pdf),found=new Set();
  let best=0,page=0,pos=0;
  for(let i=0;i<doc.length;i++){
   let count=0,first=Infinity;
   for(const word of needed){
    const at=doc[i].lower.indexOf(word);
    if(at<0)continue;
    count++;found.add(word);
    first=Math.min(at,first);
   }
   if(count>best){best=count;page=i;pos=first}
   if(best===needed.length)break;
  }
  if(found.size===needed.length)return {r,score:score+best,page,pos}
 }
 function row(hit,i,terms,highlight){
  const {r,page,pos}=hit,{item,pdf,meta}=r;
  const pageHit=page!==undefined;
  const url=pdf?item.url+(pageHit?'#page='+(page+1):''):href(item);
  const attrs=pdf?' target="_blank" rel="noopener noreferrer"':'';
  const detail=meta.slice();
  if(pdf&&pageHit)detail.push(t('第 '+(page+1)+' 页','p. '+(page+1)));
  else if(pdf&&item.pageCount)detail.push(t(item.pageCount+' 页',item.pageCount+' pp.'));
  const hidden=terms.filter(k=>!r.main.includes(k)&&!meta.some(m=>fold(m).includes(k))&&r.extra.includes(k));
  const extras=uniq(hidden.map(k=>r.aliases.find(a=>fold(a).includes(k))).filter(Boolean));
  let excerpt='';
  if(pageHit){
   const sample=pages(item,pdf)[page].text;
   const from=Math.max(0,pos-23),to=pos+Math.max(54,...terms.map(k=>k.length));
   excerpt=(from?'…':'')+sample.slice(from,to)+(to<sample.length?'…':'');
  }
  const subtitle=[...extras,excerpt].filter(Boolean).join('　·　');
  return `<a href="${esc(url)}"${attrs} id="search-hit-${i}" role="option" aria-selected="false" tabindex="-1">
    <span class="search-kind">${detail.map(highlight).join(' <b>·</b> ')}</span>
    <strong>${highlight(item.title)}</strong>${subtitle?'<p>'+highlight(subtitle)+'</p>':''}
    ${ic('arrow',18)}${pdf?'<span class="sr-only">'+t('在新标签页打开 PDF','Open PDF in a new tab')+'</span>':''}
   </a>`
 }
 function select(i){
  results[selected]?.setAttribute('aria-selected','false');
  selected=i;
  const a=results[i];
  if(!a){input.removeAttribute('aria-activedescendant');return}
  a.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',a.id);
  a.scrollIntoView({block:'nearest'});
 }
 function update(){
  const raw=input.value.normalize('NFC').trim().toLowerCase();
  const terms=uniq(raw.split(/[\s,，、]+/).map(k=>fold(k.replace(/^[《「#]|[》」]$/g,''))).filter(Boolean));
  const tokens=terms.slice().sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  const pattern=tokens.length?new RegExp(tokens.join('|'),'giu'):null;
  function highlight(value){
   const text=tidy(value);
   if(!pattern)return esc(text);
   let start=0,html='';
   for(const m of text.matchAll(pattern)){
    html+=esc(text.slice(start,m.index))+'<mark>'+esc(m[0])+'</mark>';start=m.index+m[0].length;
   }
   return html+esc(text.slice(start))
  }
  const hits=records.filter(r=>!scope||r.scope===scope||
    (scope===2&&r.item.tags?.includes('追忆似水年华'))||
    (scope===3&&r.item.category==='学习笔记')
  ).map(r=>match(r,terms)).filter(Boolean).sort((a,b)=>b.score-a.score);
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===scope));
  $('.search-total',dialog).textContent=t(hits.length+' 项',hits.length+(hits.length===1?' result':' results'));
  list.innerHTML=hits.map((hit,i)=>row(hit,i,terms,highlight)).join('');
  empty.hidden=!!hits.length;list.hidden=!hits.length;
  list.scrollTop=0;results=$$('a',list);select(-1);
 }
 input.oncompositionstart=()=>{composing=true};
 input.oncompositionend=()=>{composing=false;update()};
 input.oninput=e=>{if(!e.isComposing&&!composing)update()};
 input.onkeydown=e=>{
  if(e.isComposing||composing||e.keyCode===229||!results.length)return;
  if(e.key==='Enter'){e.preventDefault();results[Math.max(selected,0)].click()}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault();
   const at=selected<0?(e.key==='ArrowUp'?0:-1):selected;
   select((at+(e.key==='ArrowDown'?1:-1)+results.length)%results.length);
  }
 };
 buttons.forEach((b,i)=>b.onclick=()=>{scope=i;update();input.focus()});
 $('button',empty).onclick=()=>{scope=0;input.value='';update();input.focus()};
 input.value=typeof initial==='string'?initial:'';
 update();input.focus();
}

// One explicit bookmark, saved only at the reader's request. Store no page text.
const readingFriend=(()=>{
 const key='bookmark.v1',returnKey=embedded?'alice.studio.preview.return':'alice.bookmark.return'
 let pending=null,suggestion=0
 const clamp=n=>Math.max(0,Math.min(n,1))
 function bookmark(){
  try{
   const item=JSON.parse(read(key))
   if(!item||typeof item.slug!=='string'||!bySlug(item.slug)||!Number.isInteger(item.index)||!Number.isFinite(item.fraction)||!Number.isFinite(item.ratio))return null
   return item
  }catch{return null}
 }
 const blocks=body=>Array.from(body.children).filter(e=>!e.classList.contains('fin')&&e.offsetHeight>0)
 const line=body=>parseFloat(getComputedStyle(body).scrollMarginTop)||110
 function capture(){
  const body=$('.body-text')
  if(!activePost||!body)return
  const nodes=blocks(body),y=line(body)
  const index=nodes.findIndex(e=>e.getBoundingClientRect().bottom>y)
  const rect=nodes[index]?.getBoundingClientRect()
  const fraction=rect?clamp((y-rect.top)/rect.height):1
  const ratio=clamp(scrollY/Math.max(1,body.getBoundingClientRect().bottom+scrollY-innerHeight))
  const value={slug:activePost.slug,index,fraction,ratio}
  save(key,JSON.stringify(value))
  return !!bookmark()&&read(key)===JSON.stringify(value)
 }
 function restore(mark){
  const body=$('.body-text')
  if(!body||activePost?.slug!==mark.slug)return
  // Wait for the new article’s font metrics. A paragraph anchor also survives a change of type size.
  const show=()=>{
   if(!body.isConnected||activePost?.slug!==mark.slug)return
   const block=blocks(body)[mark.index]
   const rect=block?.getBoundingClientRect()
   const fallback=mark.ratio*(body.getBoundingClientRect().bottom+scrollY-innerHeight)
   const y=mark.ratio===0?0:rect?scrollY+rect.top+clamp(mark.fraction)*rect.height-line(body):fallback
   body.setAttribute('tabindex','-1')
   body.focus({preventScroll:true})
   window.scrollTo({top:Math.max(0,y),behavior:'instant'})
  }
  requestAnimationFrame(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,650))]).then(show))
 }
 function resume(mark){
  if(activePost?.slug===mark.slug){restore(mark);return}
  pending={slug:mark.slug,until:Date.now()+60000}
  const destination=href(bySlug(mark.slug))
  // Hash routes reuse this page. A canonical article URL loads a fresh document.
  if(!destination.startsWith('#'))try{sessionStorage.setItem(returnKey,JSON.stringify(pending))}catch{}
  location.assign(destination)
 }
 function faceLabel(mark){
  const face=$('#companion .friend-face')
  const state=!!mark
  face.classList.toggle('has-bookmark',state)
  const label=t('花园里的陪伴','Garden companion')+(state?t('，已有书签',', bookmark saved'):'')
  face.title=label;face.setAttribute('aria-label',label)
 }
 const ribbon=`<svg width="15" height="18" viewBox="0 0 16 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M3 2h10v16l-5-3.6L3 18Z"/></svg>`
 function draw(){
  const bubble=$('#companion .bubble'),mark=bookmark()
  faceLabel(mark)
  const pinned=mark&&bySlug(mark.slug)
  const pick=pinned||activePost||posts[suggestion%posts.length]
  const hello=[t('早安','Good morning'),t('午安','Good afternoon'),t('傍晚好','Good evening'),t('晚上好','Good evening')][daylight()]
  const percent=mark?Math.round(100*clamp(mark.ratio))+'%':''
  const heading=pinned?t('上次的书签','Your bookmark'):activePost?t('正在阅读','Now reading'):t('今日选读','A page for you')
  const caption=pinned?t('继续阅读','Continue reading'):t('开始阅读','Read this')
  const title=pick?`<span class="friend-title">${esc(pick.title)}</span>`:''
  const feature=pinned?`<button class="friend-pick" data-friend="resume">${title}<span>${caption} ${ic('arrow',16)}</span></button>`:
    activePost?title:pick?`<a class="friend-pick" href="${esc(href(pick))}">${title}<span>${caption} ${ic('arrow',16)}</span></a>`:''
  const actions=[]
  if(activePost){
   actions.push(`<button data-friend="mark">${ribbon}${pinned===activePost?t('更新书签','Move bookmark'):pinned?t('移到此处','Bookmark here'):t('记住这里','Save my place')}</button>`)
   if(!activePost.studio)actions.push(`<a class="friend-related" href="#/garden/${encodeURIComponent(activePost.slug)}">${ic('leaf',16)}${t('本文关联','Related')}</a>`)
  }
  if(posts.length>1)actions.push(`<button data-friend="next">${ic('shuffle',16)}${activePost||pinned?t('随机漫游','Wander'):t('换一篇','Another')}</button>`)
  bubble.innerHTML=`<header>${ic('leaf',15)}<b>${hello}</b><i lang="fr">Marque-page</i>${button('companion',t('收起','Close'),ic('close',15),'x')}</header>
   <div class="friend-main"><div class="friend-caption">${heading}${mark?'<span>'+percent+'</span>':''}</div>${feature}</div>
   ${reminderSample()}<div class="friend-actions">${actions.join('')}</div>
   <div class="friend-foot">${mark?`<button data-friend="clear">${t('清除书签','Clear bookmark')}</button>`:`<span>${t('书签仅保存在本机','Saved on this device')}</span>`}${button('companion-toggle',t('隐藏陪伴','Hide companion'),t('隐藏陪伴','Hide companion'),'hide')}</div>`
 }
 function toggle(quiet=false){
  const bubble=$('#companion .bubble'),face=$('#companion .friend-face')
  const focusBack=bubble.contains(document.activeElement)
  bubble.hidden=!bubble.hidden;face.setAttribute('aria-expanded',String(!bubble.hidden))
  if(bubble.hidden){
   if(focusBack)face.focus({preventScroll:true})
   return
  }
  draw();if(!quiet)$('.x',bubble).focus({preventScroll:true})
 }
 function action(e){
  const btn=e.target.closest('[data-friend]')
  if(!btn)return
  e.stopPropagation()
  const cmd=btn.dataset.friend,mark=bookmark()
  if(cmd==='resume'&&mark){toggle();resume(mark);return}
  if(cmd==='next'&&(activePost||mark)){toggle();openRandom();return}
  if(cmd==='next')suggestion=(suggestion+1)%posts.length
  if(cmd==='mark'){
   const ok=capture()
   toast(ok?t('书签已留在这台设备上','Bookmark saved on this device'):t('浏览器无法保存书签','Browser storage unavailable'))
  }
  if(cmd==='clear'){
   forget(key)
   toast(bookmark()?t('未能清除书签','Could not clear bookmark'):t('书签已清除','Bookmark cleared'))
  }
  draw()
  const bubble=$('#companion .bubble')
  const focusTarget=$('[data-friend="'+cmd+'"]',bubble)||$('.x',bubble)
  focusTarget.focus({preventScroll:true})
 }
 function update(){
  const host=$('#companion'),mark=bookmark()
  host.hidden=companionHidden()
  host.innerHTML=`<div class="bubble" id="friend-panel" role="region" aria-label="${t('阅读书签','Reading bookmark')}" hidden></div>${button('companion',t('花园里的陪伴','Garden companion'),img(artwork.has('companion')?'companion':'alice','')+'<span class="friend-pin" aria-hidden="true"></span>','friend-face','aria-expanded="false" aria-controls="friend-panel"')}`
  host.onclick=action
  faceLabel(mark)
  if(!host.hidden&&cfg.model&&typeof window.mountCompanion==='function')window.mountCompanion($('.friend-face'),cfg.model)
  try{
   if(!pending)pending=JSON.parse(sessionStorage.getItem(returnKey))
   sessionStorage.removeItem(returnKey)
  }catch{}
  const target=pending;pending=null
  if(target&&mark&&activePost?.slug===mark.slug&&target.slug===mark.slug&&Date.now()<target.until)restore(mark)
 }
 function pocket(){
  const mark=bookmark(),post=mark&&bySlug(mark.slug)
  if(!activePost&&!post)return ''
  const first=activePost?`<button data-pocket="save">${ribbon}${!post?t('记住这里','Save my place'):activePost===post?t('更新书签','Move bookmark'):t('将书签移到这里','Bookmark this page')}</button>`:''
  const saved=post?`<div><button data-pocket="resume"><span>${t('继续阅读','Resume')} · ${Math.round(mark.ratio*100)}%</span><strong>${esc(post.title)}</strong></button>
   <button data-pocket="clear" aria-label="${t('清除书签','Clear bookmark')}">${t('清除','Clear')}</button></div>`:''
  return `<section class="pocket-bookmark">${first}${saved}</section>`
 }
 document.addEventListener('click',event=>{
  const cmd=event.target.closest('.mobile-sheet [data-pocket]')?.dataset.pocket
  if(!cmd)return
  const mark=bookmark()
  dialog.close()
  if(cmd==='resume'&&mark)return resume(mark)
  if(cmd==='save'){
   const ok=capture()
   toast(ok?t('书签已留在这台设备上','Bookmark saved on this device'):t('浏览器无法保存书签','Browser storage unavailable'))
  }
  if(cmd==='clear'){
   forget(key)
   toast(bookmark()?t('未能清除书签','Could not clear bookmark'):t('书签已清除','Bookmark cleared'))
  }
  faceLabel(bookmark())
 })
 return {update,toggle,pocket}
})()
function updateCompanion(){readingFriend.update();scheduleReminder()}
function companion(){readingFriend.toggle()}

function playTrack(index){
 if(!cfg.tracks.length)return
 chosenTrack=(index+cfg.tracks.length)%cfg.tracks.length;
 const src=trackSource(cfg.tracks[chosenTrack]); if(audio.getAttribute('src')!==src)audio.src=src;
 audio.play().catch(e=>{if(e.name!=='AbortError')toast(t('这首音乐暂时无法播放。','The track could not be played.'))});
 player();
}
const clock=seconds=>Math.floor((seconds||0)/60)+':'+String(Math.floor((seconds||0)%60)).padStart(2,'0');
function updateAudio(){
 const bar=$('#position');if(!bar)return;
 bar.value=audio.duration?1000*audio.currentTime/audio.duration:0;
 $('.times').textContent=clock(audio.currentTime)+' / '+clock(audio.duration);
}
function player(){
 if(!cfg.tracks.length){dock.hidden=true;return}
 const song=cfg.tracks[chosenTrack],action=audio.paused?t('播放','Play'):t('暂停','Pause');
 dock.classList.toggle('playing',!audio.paused);
 dock.innerHTML=`<div class="tunes">
 ${button('play',action,ic(audio.paused?'play':'pause',17),'ring listen')}
 ${button('player',t('播放列表','Playlist'),`<em>${esc(song.name)}</em><span class="wave">${[4,8,13,7,16,10,5,12,7,4].map((h,i)=>`<b style="height:${h}px;animation-delay:-${i*.17}s"></b>`).join('')}</span>`,'track','aria-expanded="'+playerOpen+'"')}
 </div><section class="playlist"><div>${ic('music',18)} Musique ${button('player',t('收起','Close'),ic('close',18))}</div>
 ${cfg.tracks.map((track,i)=>button('track',track.name,`<em>${esc(track.name)}</em><small>${esc(t(track.description,track.en))}</small>`,'song',`data-i="${i}" aria-pressed="${chosenTrack===i}"`)).join('')}
 <div><input type="range" id="position" min="0" value="0" max="1000" aria-label="${t('播放进度','Position')}"><small class="times"></small></div>
 <div>${button('play',action,ic(audio.paused?'play':'pause',18))}${button('skip',t('下一首','Next'),ic('next',18))}<label>${t('音量','Volume')} <input id="volume" type="range" min="0" max="1" step=".01" value="${audio.volume}"></label></div></section>`;
 $('#position').oninput=e=>{if(audio.duration)audio.currentTime=e.target.value*audio.duration/1000};
 $('#volume').oninput=e=>{audio.volume=Number(e.target.value);save('volume',audio.volume)};
 updateAudio();
}
audio.volume=read('volume')===null ? 0.6 : Math.max(0,Math.min(1,Number(read('volume'))||0));
audio.onpause=audio.onplay=player;
audio.ondurationchange=audio.ontimeupdate=updateAudio;
audio.onended=()=>playTrack(chosenTrack+1);
function onScroll(){
 const h=$('#hero'),front=!!h&&scrollY<60;
 document.body.classList.toggle('front',front);
 document.body.classList.toggle('on-art',!!h&&scrollY<h.offsetHeight-105);
 if(h&&!film.matches&&scrollY<h.offsetHeight+100)$('.landscape').style.transform='translate3d(0,'+scrollY*.19+'px,0)';
 const body=$('.body-text');
 const end=body?body.getBoundingClientRect().bottom+scrollY-innerHeight:0;
 const amount=body?Math.min(100,Math.max(0,100*scrollY/Math.max(1,end))):0;
 $('#progress').style.width=amount+'%';
 if(body)markSection();
}
function collapsePlayer(){playerOpen=false;dock.classList.remove('open');$('.track')?.setAttribute('aria-expanded','false')}
function openRandom(){
 const pool=posts.filter(p=>p!==activePost);
 const pick=pool[Math.floor(Math.random()*pool.length)]||posts[0];
 if(!pick){toast(t('还没有文章。','No articles yet.'));return}
 dialog.close();location.assign(href(pick));
}
function handleAction(btn){
 const {act,id,kind,name}=btn.dataset,i=Number(btn.dataset.i);
 switch(act){
  case 'menu':mobileSheet();break;
  case 'outline':switchTOC();break;
  case 'reader-search':dialog.close();search();break;
  case 'reader-music':dialog.close();$('.header-player').click();break;
  case 'more':menuOpen=!menuOpen;$('#more-list').hidden=!menuOpen;btn.setAttribute('aria-expanded',menuOpen);break;
  case 'theme':
   doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';save(themeKey,doc.dataset.theme);drawHeader();renderComments();break;
  case 'language':dialog.close();lang=lang==='zh'?'en':'zh';save('lang',lang);buildPage(true);break;
  case 'explore':scrollToItem($('#welcome'));break;
  case 'top':window.scrollTo({top:0,behavior:film.matches?'instant':'smooth'});break;
  case 'prev':case 'next':chosen=(current()+(act==='next'?1:3))%4;drawLight();break;
  case 'seasons':chooseScene();break;
  case 'season':chosen=i;drawLight();dialog.close();break;
  case 'period':period=i;drawLight();dialog.close();break;
  case 'auto':period=chosen=null;drawLight();dialog.close();break;
  case 'search':search();break;
  case 'random':openRandom();break;
  case 'close':dialog.close();break;
  case 'toc':goReadingPart(id);break;
  case 'smaller':case 'larger':readingSize=Math.max(15,Math.min(25,readingSize+(act==='larger'?1:-1)));doc.style.setProperty('--reading',readingSize+'px');save('size',readingSize);for(const e of $$('.reading-tools [role=status]'))e.textContent=readingSize+' px';onScroll();break;
  case 'filter':
   if(kind==='category')filters.tag='';
   if(!["tag","category"].includes(kind))break;
   filters[kind]=filters[kind]===name?'':name;
   const selected=filters.tag?'tag':filters.category?'category':'';
const hash=selected?'#/posts/'+selected+'/'+encodeURIComponent(filters[selected]):'#/posts';
const withCat=filters.tag&&filters.category?'/'+encodeURIComponent(filters.category):'';
history.replaceState(history.state,'',hash+withCat);
   $('#catalogue').innerHTML=catalogue();
   $$('#catalogue [data-kind]').find(x=>x.dataset.kind===kind&&x.dataset.name===name)?.focus({preventScroll:true});break;
  case 'companion':companion();break;
  case 'companion-toggle':save('companion',companionHidden()?'show':'hidden');updateCompanion();drawFooter();break;
  case 'play':if(audio.paused)playTrack(chosenTrack);else audio.pause();break;
  case 'skip':playTrack(chosenTrack+1);break;
  case 'track':playTrack(i);break;
  case 'player':playerOpen=!playerOpen;dock.classList.toggle('open',playerOpen);$$('[data-act="player"]').forEach(el=>el.setAttribute('aria-expanded',playerOpen));break;
  case 'photo':lightbox(i);break;
  case 'prev-photo':case 'next-photo':lightbox(artIndex+(act==='prev-photo'?-1:1));break;
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]'),a=e.target.closest('a');
 if(!e.target.closest('.more')||a)closeMore();
 if(!dock.contains(e.target)&&btn?.dataset.act!=='player')collapsePlayer();
 if(!e.target.closest('#companion')&&!$('.bubble').hidden)companion();
 if(a&&a.getAttribute('href')?.startsWith('#/')){
  dialog.close();
  if(a.pathname===location.pathname&&(a.hash===location.hash||(location.hash===''&&a.hash==='#/'))){e.preventDefault();buildPage()}
 }
 if(btn)handleAction(btn);
 if(e.target===dialog){const bounds=dialog.getBoundingClientRect();if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)dialog.close()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeMore();collapsePlayer();if(!$('.bubble').hidden)companion()}
 if(dialog.open){
  if(dialog.className==='lightbox'&&['ArrowLeft','ArrowRight'].includes(e.key))lightbox(artIndex+(e.key==='ArrowRight'?1:-1));
  return;
 }
 if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))&&!e.target.matches('input,textarea')){e.preventDefault();search()}
});
window.addEventListener('scroll',()=>{if(!glow)glow=requestAnimationFrame(()=>{glow=0;onScroll()})},{passive:true});
window.addEventListener('resize',onScroll);
window.addEventListener('hashchange',()=>{dialog.close();closeMore();buildPage();routeMotion()});
setInterval(drawLight,60000)
document.addEventListener('visibilitychange',scheduleReminder)
if('scrollRestoration' in history)history.scrollRestoration='manual';

;// Public, dated entries only. The notebook is editorial copy, separate from the manuscripts.
const originalNotes = [
  {
    date:'2026-06-07', art:'archive-2017-06-30', target:'read/BytheBridge/7',
    title:['六月，写到第三节','A June entry'],
    from:['《在桥边》更新日记','By the Bridge · revision diary'],
    lines:[
      ['五月中旬到六月初，《在桥边》的第一章添了一个新人物，名叫萧笙尤。第二节《消无栖愁》也在这段时间收了尾。','Between mid-May and early June, a new character, 萧笙尤, joined the first chapter of By the Bridge. The second section drew to a close.'],
      ['六月七日的日记只有一行。那一天又写了约一千四百字，故事走进第三节《幽兰笙生》。','The entry for June 7 takes a single line. Around 1,400 more Chinese characters carried the story into the third section.']
    ]
  }
]
const originalYears = {
  '2026':['从源西学院的实验室，到《在桥边》里的早读课，两个故事在校园里相遇。','Two school stories, one set in a laboratory and one in a classroom.'],
  '2025':['书房里添了一份 PyTorch 笔记，从准备环境开始。','A new PyTorch notebook begins with setting up an environment.'],
  '2024':['从一篇机器学习导读出发，翻到 Python 笔记。','An introduction to machine learning leads to a Python notebook.'],
  '2017':['从故乡的回忆写起。夏天快结束时，有栖走进了故事。','Memories of home, and a school story at the end of summer.']
}
// Keep translations and the original manuscript link for the source entry.
  const timeNotes = prefs.notes.filter(entry => /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
    Number.isFinite(Date.parse(entry.date))).slice().sort((a,b) => b.date.localeCompare(a.date))
    .map(entry => {
      const original = originalNotes.find(n => n.date === entry.date && n.title[0] === entry.title &&
        n.lines.map(line => line[0]).join('\n\n') === entry.text)
      if (original) return original
      const month = Number(entry.date.slice(5, 7))
      const art = seasons[Math.floor(((month + 9) % 12) / 3)][0]
      const heading = entry.title.trim() || entry.date
      return { date:entry.date, art, title:[heading, heading],
        lines:entry.text.trim().split(/\n\s*\n/).map(p => [p,p]) }
    })
  const yearCopy = Object.fromEntries(Object.entries(prefs.years)
    .filter(([key]) => /^\d{4}$/.test(key)).map(([key, value]) =>
      [key, value === originalYears[key]?.[0] ? originalYears[key] : [value, value]]))
const bridgeHref = '#/read/BytheBridge'
function bridgeLink(){
  return `<a class="time-open" href="${bridgeHref}">${ic('book',18)}${bookLinkText()}</a>`
}
function welcome(){
  const rows=[
    ['garden/?trail=youqi','有栖的故事','Stories of Youqi','三篇故事，从告别初中读到源西学院。','Three stories, from school to university.'],
    ['post/archive-2017-06-30','写在前面的话','A preface','一篇关于故乡、离别与记忆的随笔。','An essay on home, memory and parting.'],
    ['garden/?trail=learning','从入门到实践','Learning by doing','从机器学习导读，读到 Python 和 PyTorch。','Machine learning, Python and PyTorch.'],
    ['garden','漫游花园','Wander the garden','在文学、数学与物理之间，循着一朵花出发。','Follow a flower through stories, maths and physics.']
  ]
  return `<section class="time-welcome" id="welcome" tabindex="-1">
    ${heading('初次来访','Start here','Pour commencer',jump('now',t('近况与回顾','Journal')))}
    <div class="time-pair">
      <div class="time-feature">
        <a class="time-scene" href="${bridgeHref}" aria-label="${t('阅读《在桥边》','Read By the Bridge')}">${img('summer','','loading="lazy"')}<span lang="fr">Tome I</span></a>
        <div class="time-feature-copy">
          <div><h3><a href="${bridgeHref}">${t('在桥边','By the Bridge')}</a></h3><span>${t('追忆似水年华　·　第一卷','In Search of Lost Time · Vol. I')}</span></div>
          ${bridgeLink()}
        </div>
        <p>${t('一篇没写好的作文，一场放学后的谈话。故事从秋婉老师叫住有栖的那一刻说起。','An essay gone wrong and a conversation after class. A school story begins when a teacher calls out a name.')}</p>
      </div>
      <div class="time-index">${rows.map(([path,zh,en,sub,desc],i)=>`<a href="${path.startsWith('post/')?href(bySlug(path.slice(5))):'#/'+path}"><i>0${i+1}</i><div><h3>${t(zh,en)}</h3><p>${t(sub,desc)}</p></div>${ic('arrow',19)}</a>`).join('')}</div>
    </div>
  </section>`
}
function volumeIntro(){
  return `<section class="time-novel">
    <div><span class="time-kicker">${t('第一卷','Volume I')} <i lang="fr">Au bord du pont</i></span>
      <h2>${t('在桥边','By the Bridge')}</h2>
      <p>${t('“老实说，写作是我学生生涯最讨厌的事，不管是语文还是外文。”','A school story told by a student who would rather do anything than write.')}</p>
      <div class="time-novel-actions">${bridgeLink()}<a class="jump" href="${bridgeHref}/2">${t('从第一节读起','First section')} ${ic('arrow',16)}</a></div>
    </div>
    <a class="time-scene" href="${bridgeHref}" aria-label="${t('阅读《在桥边》','Read By the Bridge')}">${img('summer','')}</a>
  </section>`
}
function timeRecords(){
  const notes=timeNotes.map((n,i)=>({date:n.date,kind:t('写作日记','Diary'),title:t(...n.title),url:'#/now/letter-'+i}))
  const entries=printWorks.map(p=>({date:p.date,title:p.title,url:href(p),kind:p.note?t('书房','Library'):category(p.category)}))
  return [...notes,...entries].sort((a,b)=>b.date.localeCompare(a.date))
}
function yearView(wanted){
  const records=timeRecords()
  const years=uniq([...records.map(r=>r.date.slice(0,4)),...Object.keys(yearCopy)]).sort().reverse()
  const year=years.includes(wanted)?wanted:years[0]
  const list=records.filter(r=>r.date.startsWith(year+'-'))
  return `<nav class="time-years" aria-label="${t('回顾年份','Choose a year')}">${years.map(y=>`<a href="#/now/${y}" ${y===year?'aria-current="page"':''}>${y}</a>`).join('')}</nav>
    <div class="time-review"><div><h3>${year}</h3><p>${yearCopy[year]?esc(t(...yearCopy[year])):''}</p></div>
      <div>${list.map(r=>`<a href="${esc(r.url)}"><time datetime="${r.date}">${r.date.slice(5).replace('-','.')}</time><span>${esc(r.kind)}</span><strong>${esc(r.title)}</strong>${ic('arrow',17)}</a>`).join('')}</div>
    </div>`
}
function nowPage(year) {
  const index = /^letter-\d+$/.test(year) ? Number(year.slice(7)) : 0
  const note = timeNotes[index] || timeNotes[0]
  const cursor = timeNotes.indexOf(note)
  const menu = timeNotes.length > 1 ? `<nav class="journal-nav" aria-label="${t('翻阅近况','Journal pages')}">
    ${cursor > 0 ? `<a href="#/now/letter-${cursor-1}">${ic('left',16)} ${t('更新一篇','Newer')}</a>` : '<span></span>'}
    <span>${cursor+1} / ${timeNotes.length}</span>
    ${cursor+1 < timeNotes.length ? `<a href="#/now/letter-${cursor+1}">${t('更早一篇','Older')} ${ic('right',16)}</a>` : '<span></span>'}
  </nav>` : ''
  const letter = note ? `<article class="time-letter">
    <figure>${img(note.art,'')}<figcaption lang="fr">${new Intl.DateTimeFormat('fr',{month:'long',timeZone:'UTC'}).format(new Date(note.date))}</figcaption></figure>
    <div>
      <div class="time-date"><time datetime="${note.date}">${note.date.replaceAll('-','.')}</time><i lang="fr">Carnet</i></div>
      <h2>${esc(t(...note.title))}</h2>
      ${note.lines.map(line=>`<p>${esc(t(...line))}</p>`).join('')}
      ${note.target ? `<a class="jump" href="#/${note.target}">${t(...note.from)} ${ic('arrow',18)}</a>` : ''}
      ${menu}
    </div></article>` : ''
  return `<div class="time-now">
    ${digPage('now')}${letter}
    <section id="time-archive" tabindex="-1">
      ${heading('年度回顾','Year by year','Au fil des ans',jump('archive',pick('archive')))}
      <div id="time-years">${yearView(/^letter-/.test(year) ? note?.date.slice(0,4) : year)}</div>
    </section></div>`
}
function switchYear(event){
  const link=event.target.closest('.time-years a')
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return
  event.preventDefault()
  const dest=link.getAttribute('href')
  if(dest!==location.hash)history.pushState(null,'',dest)
  $('#time-years').innerHTML=yearView(dest.split('/').at(-1))
  $('.time-years a[aria-current]').focus({preventScroll:true})
}
document.addEventListener('click',switchYear)
function mountTime(key,param,preserve){
  if(!preserve){
    const target=key==='now'&&/^\d{4}$/.test(param)?$('#time-archive'):key==='start'?$('#welcome'):null
    if(target){if(!embedded)target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'})}
  }
}

;
// The full-text search and the reader share these in-memory article records.
function prepareProofs(){
 const study=bySlug('note-pytorch')
 if(study){
  const before='conda create -n pytorch(此处名称任意) python=3.12(此处指定环境的python版本，建议3.9及以上，如果需要导入d2l库，采取3.9版本即可)'
  const after='conda create -n pytorch python=3.12'
  const note='（pytorch 是自定的环境名称，3.12 是示例 Python 版本。原笔记建议使用 3.9 及以上版本，使用 d2l 时可选 3.9。）'
  study.html=study.html.replace(before+'</code>',after+'</code>'+note)
  study.text=study.text.replace(before+'`',after+'`'+note)
 }
 const post=bySlug('archive-2024-10-26')
 if(!post)return
 const fixes=[
  ['seb search','web search'],
  ['diagnore','diagnose'],
  ['DNA micoarray(','DNA microarray ('],
  ['predict categories, only two possible outputs(cat or dog, benign or malignant)',
   'Classification predicts a class label. Binary classification has two possible classes (cat or dog, for example). Multiclass classification has three or more.']
 ]
 for(const field of ['html','text']){
  if(typeof post[field]==='string'){
   for(const [before,after] of fixes)post[field]=post[field].replaceAll(before,after)
  }
 }
}

// Use the same paths, descriptions and order that the garden presents.
const pathNames={
 BytheBridge:'volumes',
 'archive-2017-08-31':'youqi',
 StudyThinking1:'equations',
 'archive-2024-10-26':'learning'
}
const pathName=route=>pathNames[route.keys[0]]
const trailURL=route=>'#/garden/?trail='+pathName(route)
const trailNumber=n=>String(n).padStart(2,'0')
function trailAsList(route,post){
 const current=route.keys.indexOf(post.slug)
 const name=t(route.zh,route.en)
 const rows=route.keys.map((slug,i)=>{
  const node=atlasData.nodes.find(n=>n.key===slug)
  const article=bySlug(slug),file=bookByKey(slug)
  if(!node||(!article&&!file))return ''
  const label=article&&!article.note&&!article.english?article.title:t(node.zh,node.en)
  const entry=`<i aria-hidden="true">${trailNumber(i+1)}</i><span>${esc(label)}${file?' · PDF':''}</span>`
  if(i===current)return `<li aria-current="step">${entry}<small>${t('正在读','Reading')}</small></li>`
  const move=i===current+1?t('下一站','Next'):i===current-1?t('上一站','Previous'):''
  const url=file?file.url:href(article)
  return `<li><a href="${esc(url)}" ${file?'target="_blank" rel="noopener noreferrer"':''}>
    ${entry}<small>${move} ${ic(file?'open':'arrow',16)}</small></a></li>`
 }).join('')
 return `<nav class="time-path" aria-label="${esc(name)}">
   <div class="time-path-title">
    <h2>${esc(name)} <i>${trailNumber(current+1)} / ${trailNumber(route.keys.length)}</i></h2>
    <a href="${trailURL(route)}">${t('阅读路线','Reading path')}${ic('arrow',16)}</a>
   </div>
   <ol>${rows}</ol>
  </nav>`
}
function enhanceArticle(post){
 const page=$('.reading'),turns=$('#continue-reading .page-turns')
 if(!page||!turns||page.dataset.timeReady)return
 page.dataset.timeReady='true'
 if(post.slug==='archive-2026-01-20'){
  const folio=$('.opening-inner .folio',page)
  const status=`<a href="#/garden/${post.slug}" class="time-status">${ic('leaf',15)}${stageName(post.stage)}</a>`
  if(folio){
   const line=document.createElement('div')
   line.className='time-folio'
   folio.before(line)
   line.append(folio)
   line.insertAdjacentHTML('beforeend',status)
  }
  const end=$('.fin',page)
  if(end){
   end.classList.add('time-finish')
   end.insertAdjacentHTML('beforeend',status)
  }
 }
 const route=atlasData.routes.find(r=>r.keys.includes(post.slug))
 const dates=t('按发表时间翻篇','Browse by publication date')
 if(route){
  turns.insertAdjacentHTML('beforebegin',trailAsList(route,post))
  const fold=document.createElement('details')
  fold.className='time-turns'
  fold.innerHTML=`<summary>${dates} ${ic('down',15)}</summary>`
  turns.before(fold)
  fold.append(turns)
 }else{
  turns.insertAdjacentHTML('beforebegin',`<div class="time-dates">${dates}</div>`)
 }
}

// Keep the garden's own controls and their event handlers. Direct links and
// small screens put the path before the map, except for a focused node.
function enhanceTrails(preserve=false){
 const map=$('#map.knowledge')
 if(!map)return
 const paths=$('.g-routes',map),tabs=$('.g-tabs',map),steps=$('.g-steps',map)
 if(!paths||!tabs||!steps)return
 const key=location.hash.split('/')[2]||''
 const requested=new URLSearchParams(key.startsWith('?')?key:'').get('trail')
 const index=atlasData.routes.findIndex(r=>pathName(r)===requested)
 const compact=matchMedia('(max-width:960px)')
 const focused=key&&index<0
 const head=$('.g-top',map)
 const toggle=document.createElement('button')
 toggle.className='time-fold'
 toggle.type='button'
 tabs.id='time-choices'
 steps.id='time-steps'
 steps.setAttribute('aria-live','polite')
 toggle.setAttribute('aria-controls','time-choices time-steps')
 $('.g-row>div',paths).append(toggle)
 const setFold=closed=>{
  paths.classList.toggle('time-closed',closed)
  toggle.setAttribute('aria-expanded',String(!closed))
  toggle.innerHTML=(closed?t('展开','Show'):t('收起','Hide'))+ic('down',15)
 }
 toggle.addEventListener('click',()=>setFold(toggle.getAttribute('aria-expanded')==='true'))
 function arrange(){
  const first=!focused&&(compact.matches||index>=0)
  paths.classList.toggle('time-raised',first)
  if(first)head.after(paths)
  else map.append(paths)
  setFold(false)
 }
 arrange()
 compact.addEventListener('change',arrange)
 const dispose=disposeMap
 disposeMap=()=>{compact.removeEventListener('change',arrange);dispose?.()}

 function labelSteps(){
  // Where a browser edition exists, link the novel itself instead of a PDF.
  const active=$('[data-route][aria-pressed=true]',tabs)
  const route=atlasData.routes[Number(active?.dataset.route)]
  const online=route?.keys[0]==='BytheBridge'?$('a',steps):null
  if(online&&window.ALICE_BRIDGE?.length){
   online.href='#/read/BytheBridge'
   online.removeAttribute('target')
   online.removeAttribute('rel')
   online.innerHTML=`<i>01</i> ${t('在桥边','By the Bridge')} · ${bookLinkText()}`
  }
  for(const file of $$('a[target="_blank"]',steps)){
   const end=file.lastChild
   if(end?.nodeType===3&&!end.textContent.includes('PDF'))end.textContent=end.textContent.replace(/\s*↗\s*$/,' · PDF ↗')
  }
 }
 if(index>=0)$(`[data-route="${index}"]`,tabs)?.click()
 labelSteps()
 map.addEventListener('click',event=>{
  const button=event.target.closest('button[data-route]')
  if(!button)return
  const route=atlasData.routes[Number(button.dataset.route)]
  if(!route)return
  labelSteps()
  const url=trailURL(route)
  if(location.hash!==url){
   try{history.replaceState(history.state,'',url)}
   catch{location.hash=url}
  }
 })
}

;
// One local set of garden keys, without timestamps, URLs, counts or reading positions.
const {trackBloom,stopBloom}=(()=>{
  const key='alice.tempo.bloom', pause='alice.reading.paused.v5'
  const keys=new Set(atlasData.nodes.map(n=>n.key))
  const originals=new WeakMap()
  let cleanup

  function enabled(){
    if(embedded)return false
    try{
      return !navigator.globalPrivacyControl && !['1','yes'].includes(navigator.doNotTrack)
        && localStorage.getItem(pause)!=='1'
    }catch{return false}
  }
  function records(){
    try{
      const values=JSON.parse(localStorage.getItem(key))
      if(Array.isArray(values))return new Set(values.filter(k=>keys.has(k)))
    }catch{}
    return new Set()
  }
  function paint(field,caption){
    const active=enabled(), marks=active?records():new Set()
    const label=t('读过','Read here')
    let count=0
    for(const node of field.querySelectorAll('[data-pick]')){
      const on=marks.has(node.dataset.pick)
      if(on)count++
      if(on===node.classList.contains('is-bloomed'))continue
      node.classList.toggle('is-bloomed',on)
      if(on){
        const old=node.getAttribute('aria-label')
        originals.set(node,old)
        node.setAttribute('aria-label',(old||node.innerText.trim())+' · '+label)
      }else{
        const old=originals.get(node)
        if(old==null)node.removeAttribute('aria-label')
        else node.setAttribute('aria-label',old)
      }
    }
    let legend=caption.querySelector('.bloom-legend')
    if(!active){legend?.remove();return}
    if(!legend){
      legend=document.createElement('span')
      legend.className='bloom-legend'
      legend.title=t('只在此浏览器点亮读过的文字，可在页脚的统计设置中关闭或清除。',
        'Reading highlights stay in this browser. Turn them off or clear them in Counting preferences.')
      caption.append(legend)
    }
    legend.textContent=t('读过 '+count+' 篇',count+' read here')
  }
  function stop(){cleanup?.();cleanup=null}
  function start(page,post){
    stop()
    if(page==='garden'){
      const field=document.querySelector('#map .g-field'), caption=document.querySelector('#map .g-caption')
      if(!field||!caption)return
      const refresh=()=>paint(field,caption)
      const observer=new MutationObserver(refresh)
      observer.observe(field,{childList:true})
      refresh()
      cleanup=()=>observer.disconnect()
      return
    }
    const book=page==='read'&&document.querySelector('#bridge-book .bb-text')
    const id=book?'BytheBridge':page==='post'?post?.slug:null
    if(!keys.has(id)||!enabled()||records().has(id))return
    const text=book||document.getElementById('start-reading')
    if(!text)return
    const abort=new AbortController(), signal=abort.signal
    let timer
    function light(){
      if(signal.aborted||!text.isConnected||document.hidden||!enabled())return
      const marks=records()
      marks.add(id)
      try{localStorage.setItem(key,JSON.stringify([...marks]))}catch{}
      stop()
    }
    function visible(){
      clearTimeout(timer)
      if(!document.hidden)timer=setTimeout(light,12000)
    }
    function progress(){
      const {top,height}=text.getBoundingClientRect()
      if(height>0&&scrollY>50&&innerHeight-top>=height*.6)light()
    }
    cleanup=()=>{clearTimeout(timer);abort.abort()}
    document.addEventListener('visibilitychange',visible,{signal})
    window.addEventListener('scroll',progress,{signal,passive:true})
    visible()
  }
  function refresh(){start(section,activePost)}
  window.addEventListener('alice-reading-toggle',refresh)
  window.addEventListener('alice-reading-clear',()=>{
    try{localStorage.removeItem(key)}catch{}
    stop()
    if(section==='garden')refresh()
  })
  window.addEventListener('storage',e=>{
    if(e.key===pause)refresh()
    else if(e.key===key||e.key===null){
      if(section==='garden')refresh()
      else if(e.newValue===null)stop()
    }
  })
  return {trackBloom:start,stopBloom:stop}
})();

;
// This fragment runs inside the reader, before its first buildPage().
const bridgeRoute = '#/read/BytheBridge';
const bridgePdf = '/files/BytheBridge.pdf';
const bridgeChapters = window.ALICE_BRIDGE || [];
const bridgeOutline = window.ALICE_BRIDGE_OUTLINE || [];
const bridgeTones = ['paper','leaf','night'];
let bridgeOff, bridgeMemory, bridgeSize, bridgeTone;

function bridgeBookmark(){
  let mark = bridgeMemory;
  if(!mark)try{mark = JSON.parse(read('bridge.position'))}catch{}
  if(mark && Number.isInteger(mark.index) && bridgeChapters[mark.index])return mark;
  return null;
}
function bookLinkText(){
  const mark = bridgeBookmark();
  return mark && (mark.index || mark.top > 0) ? t('继续阅读','Resume') : t('在线阅读','Read online');
}
function bridgeButton(cmd,label,html,cls=''){
  return `<button type="button" class="${cls}" data-bridge="${cmd}" title="${esc(label)}" aria-label="${esc(label)}">${html}</button>`;
}
function bridgeSource(page,label){
  return `<a href="${bridgePdf}#page=${Number(page)}" target="_blank" rel="noopener">${label} ${ic('open',14)}</a>`;
}
function bridgeArrow(index,next){
  const item = bridgeChapters[index];
  const go = item ? bridgeRoute+'/'+index : '#/fiction';
  const text = item ? esc(item.title) : pick('fiction');
  const tip = item ? (next ? t('下一篇','Next') : t('上一篇','Previous')) : t('返回','Back to');
  return `<a href="${go}" class="${next?'bb-forward':'bb-back'}"><small>${next?'':ic('left',14)}${tip}${next?ic('right',14):''}</small><span>${text}</span></a>`;
}
function bookPage(parts){
  const value = Array.isArray(parts) ? parts[2] : parts;
  const index = /^\d+$/.test(value) && bridgeChapters[+value] ? +value : bridgeBookmark()?.index || 0;
  const item = bridgeChapters[index];
  if(!item)return `<div class="page-head"><h1>在桥边</h1>${bridgeSource(1,t('阅读 PDF','Read PDF'))} · ${jump('fiction',pick('fiction'))}</div>`;
  bridgeSize ??= Math.min(26,Math.max(15,parseInt(read('bridge.size'),10)||19));
  bridgeTone ??= bridgeTones.includes(read('bridge.tone')) ? read('bridge.tone') : (doc.dataset.theme==='dark'?'night':'paper');
  const toc = t('目录','Contents'), styles = t('阅读设置','Reading settings');
  const headingParts = item.title.match(/^(第[一二三四五六七八九十百〇零\d]+[章节]|(?:附录\s*)?A)\s*(.+)$/u);
  const titleText = headingParts?.[2] || item.title;
  const volume = t('追忆似水年华　·　第一卷','À la recherche du temps perdu · I');
  const appendix = index === bridgeChapters.length-1;
  const body = item.paragraphs.map(str=>{
    const date = appendix && /^\d{4}\//.test(str);
    return date ? `<h2>${esc(str)}</h2>` : `<p>${esc(str)}</p>`;
  }).join('');
  const more = index === bridgeChapters.length-2 && bridgeOutline.length
    ? `<p class="bb-note">${t('正文暂至此节。后续篇目仅有标题，可在目录中查看。','The available text ends here. Later titles are listed in Contents.')}</p>` : '';
  return `<div id="bridge-book" data-chapter="${index}" style="--bb-size:${bridgeSize}px">
    <header class="bb-bar">
      <a href="#/fiction" class="bb-return">${ic('return',17)}${pick('fiction')}</a>
      <a href="#/" class="bb-home" title="${pick('home')}" aria-label="${esc(author)} · ${pick('home')}">${esc(signature)}</a>
      <div class="bb-caption"><b>在桥边</b><i>By the Bridge</i></div>
      <div class="bb-tools">
        ${cfg.tracks.length ? button('player',t('音乐','Music'),ic('music',18),'bb-music','aria-expanded="false"'):''}
        ${bridgeButton('toc',toc,ic('list',18)+'<span>'+toc+'</span>','bb-toc')}
        ${bridgeButton('style',styles,'Aa','bb-type')}
      </div>
      <div class="bb-progress" aria-hidden="true"><div></div></div>
    </header>
    <article class="bb-page" lang="zh-CN" aria-labelledby="bb-title">
      <header class="bb-front">
        <div class="bb-sky">${img('winter','','fetchpriority="high"')}</div>
        <div class="bb-kicker">${appendix?t('附录 A','Appendix A'):esc(headingParts?.[1] || volume)}</div>
        <h1 id="bb-title">${esc(titleText)}</h1>
        ${botanica()}
      </header>
      <div class="bb-text${index===0?' bb-preface':appendix?' bb-log':''}">${body}</div>
      ${more}
      <footer class="bb-tail">
        <nav aria-label="${t('切换篇目','Chapter navigation')}">
          ${bridgeArrow(index-1,false)}
          ${bridgeButton('toc',toc,ic('book',22))}
          ${bridgeArrow(index+1,true)}
        </nav>
        <div class="bb-endline">
          ${bridgeSource(item.page,t('查看原版 PDF','Original PDF'))}
          ${bridgeButton('top',t('回到篇首','Back to top'),t('回到篇首','Back to top')+ic('up',15))}
        </div>
      </footer>
    </article>
  </div>`;
}
function bridgeContents(index){
  const other = bridgeOutline.length ? `<details><summary>${t('其余篇目 · 仅标题','Remaining titles only')} <i>PDF</i></summary>
    ${bridgeOutline.map(part=>bridgeSource(part.page,esc(part.title))).join('')}</details>` : '';
  const links = bridgeChapters.map(({title,page},i)=>{
    const entry = `<span>${esc(title)}</span><small>p. ${page}</small>`;
    const row = i===index
      ? `<button type="button" aria-current="page" data-bridge="top">${entry}</button>`
      : `<a href="${bridgeRoute}/${i}">${entry}</a>`;
    return (i===bridgeChapters.length-1?other:'')+row;
  }).join('');
  modal(`<h2>在桥边 <i>By the Bridge</i></h2>
    <nav class="bb-entries" aria-label="${t('篇目','Chapters')}">${links}</nav>
    <div class="bb-source">${bridgeSource(1,t('原版 PDF · 71 页','Original PDF · 71 pages'))}</div>`,
    'bb-dialog bb-index',t('在桥边 · 目录','By the Bridge · Contents'));
  dialog.scrollTop = 0;
}
function bridgeSettings(){
  const tones = [t('纸张','Paper'),t('护眼','Sage'),t('夜间','Night')];
  modal(`<h2>${t('阅读设置','Reading settings')}</h2>
    <div class="bb-scale">
      ${bridgeButton('smaller',t('缩小字号','Decrease font size'),'A−')}
      <output aria-live="polite"></output>
      ${bridgeButton('larger',t('放大字号','Increase font size'),'A+')}
    </div>
    <div class="bb-tones">${bridgeTones.map((tone,i)=>bridgeButton(tone,tones[i],'<b></b>'+tones[i])).join('')}</div>
    <p class="bb-status"></p>`, 'bb-dialog bb-settings', t('阅读设置','Reading settings'));
  bridgeUpdateControls();
}
function bridgeUpdateControls(){
  const settings = $('.bb-settings[open]');
  if(!settings)return;
  $('output',settings).textContent = bridgeSize+' px';
  $('[data-bridge=smaller]',settings).disabled = bridgeSize<=15;
  $('[data-bridge=larger]',settings).disabled = bridgeSize>=26;
  for(const btn of $$('.bb-tones button',settings))btn.setAttribute('aria-pressed',String(btn.dataset.bridge===bridgeTone));
  $('.bb-status',settings).textContent = read('bridge.position')
    ? t('阅读位置和偏好保存在当前浏览器。','This browser saves your place and preferences.')
    : t('当前浏览器仅在本次阅读中记住进度。','Your place is kept for this session only.');
}

function unmountBook(){
  bridgeOff?.();
  bridgeOff = undefined;
}
function mountBook(){
  const host = $('#bridge-book');
  if(!host)return;
  const index = Number(host.dataset.chapter);
  const item = bridgeChapters[index];
  document.title = item.title+' · 在桥边 · '+author;
  document.body.dataset.bookTone = bridgeTone;
  const bar = $('.bb-bar',host), meter = $('.bb-progress div',host);
  const text = $('.bb-text',host), paras = Array.from(text.children);
  const events = new AbortController(), signal = events.signal;
  let timer, frame;
  const offset = ()=>bar.offsetHeight+18;
  // Store a paragraph and the fraction already read, even if the line length changes.
  function capture(){
    const mark = {index,top:Math.max(0,scrollY)};
    if(!mark.top || !paras.length)return mark;
    let lo=0,hi=paras.length-1;
    const edge = offset();
    while(lo<hi){
      const mid = Math.ceil((lo+hi)/2);
      if(paras[mid].getBoundingClientRect().top<=edge)lo=mid;
      else hi=mid-1;
    }
    const rect = paras[lo].getBoundingClientRect();
    if(rect.top<=edge){
      mark.para=lo;
      mark.part=Math.min(1,(edge-rect.top)/Math.max(1,rect.height));
    }
    return mark;
  }
  function restore(mark){
    if(!mark || mark.index!==index)return;
    let y = Number(mark.top)||0;
    const p = paras[mark.para];
    if(p){
      const r = p.getBoundingClientRect();
      y = scrollY+r.top+Math.max(0,Math.min(1,Number(mark.part)||0))*r.height-offset();
    }
    window.scrollTo({top:Math.max(0,y),behavior:'instant'});
  }
  function remember(){
    clearTimeout(timer);
    // A visit from the journal to the appendix must never replace the novel bookmark.
    if(index===bridgeChapters.length-1)return;
    bridgeMemory = capture();
    save('bridge.position',JSON.stringify(bridgeMemory));
  }
  function update(){
    frame = 0;
    const end = Math.max(1,text.getBoundingClientRect().bottom+scrollY-innerHeight);
    meter.style.transform = 'scaleX('+Math.max(0,Math.min(1,scrollY/end))+')';
  }
  function scroll(){
    if(!frame)frame=requestAnimationFrame(update);
    clearTimeout(timer);
    timer=setTimeout(remember,180);
  }
  function action(event){
    const btn = event.target.closest('[data-bridge]');
    if(!btn || (btn.tagName==='A' && (event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)))return;
    const cmd = btn.dataset.bridge;
    if(cmd==='toc')return bridgeContents(index);
    if(cmd==='style')return bridgeSettings();
    if(cmd==='top'){
      event.preventDefault();
      dialog.close();
      window.scrollTo({top:0,behavior:film.matches?'instant':'smooth'});
      $('#main').focus({preventScroll:true});
      return;
    }
    if(bridgeTones.includes(cmd)){
      bridgeTone=cmd;
      document.body.dataset.bookTone=cmd;
      save('bridge.tone',cmd);
    }else if(cmd==='larger'||cmd==='smaller'){
      const mark = capture();
      bridgeSize = Math.min(26,Math.max(15,bridgeSize+(cmd==='larger'?1:-1)));
      host.style.setProperty('--bb-size',bridgeSize+'px');
      save('bridge.size',bridgeSize);
      restore(mark);
      update();
    }
    bridgeUpdateControls();
  }
  const last = bridgeBookmark();
  restore(last);
  update();
  remember();
  const start = scrollY;
  document.fonts?.ready.then(()=>{
    if(signal.aborted)return;
    if(Math.abs(scrollY-start)<2)restore(last);
    update();
  });
  window.addEventListener('scroll',scroll,{signal,passive:true});
  window.addEventListener('resize',scroll,{signal,passive:true});
  window.addEventListener('pagehide',remember,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()},{signal});
  document.addEventListener('click',action,{signal});
  bridgeOff = ()=>{
    remember();
    events.abort();
    cancelAnimationFrame(frame);
    delete document.body.dataset.bookTone;
  };
}

;
prepareProofs();
bySlug('archive-2026-01-20').excerpt='有栖从源西学院毕业后，仍对一年前那间实验室里发生的事耿耿于怀。';
buildPage();
if (window.ALICE_PANEL === 'music' && cfg.tracks.length) handleAction($('.header-player'))
if (window.ALICE_PANEL === 'companion' && !companionHidden()) readingFriend.toggle(true)
if (window.ALICE_PANEL === 'social') $('.about-links')?.scrollIntoView({block:'center',behavior:'instant'})
if(activePost&&location.hash&&!location.hash.startsWith('#/')){
 const id=location.hash==='#comments'?'responses':location.hash.slice(1);
 requestAnimationFrame(()=>scrollToItem(document.getElementById(id)));
}

})()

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
   toggle.onclick=()=>{try{localStorage.setItem(off,active?'1':'0');draw()}catch{}}
   info.append(toggle)
   const clear=document.createElement('button')
   clear.className='edition-option';clear.type='button';clear.textContent=zh?'清除记录':'Clear counts'
   clear.onclick=()=>{if(confirm(zh?'清除此浏览器里的阅读统计？书签与草稿会保留。':'Clear counts in this browser? Bookmarks and drafts will stay.')){localStorage.removeItem(key);draw()}}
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

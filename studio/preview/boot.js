;(()=>{
 'use strict'
 const args=new URLSearchParams(location.search)
 const token=args.get('frame')
 const embedded=!!token&&window.parent!==window
 let begun=false
 function open(prefs,season='',panel='',reply=null){
  if(begun)return
  begun=true
  window.ALICE_TRIAL=true
  window.ALICE_PREFS=prefs||AliceState.defaults()
  window.ALICE_SEASON=season
  window.ALICE_PANEL=panel
  window.ALICE_EMBEDDED=embedded
  const script=document.createElement('script')
  script.src='/alice-classic/edition7.js?v=personal-4e56066bcf84'
  script.onload=async()=>{
   if(!reply)return
   await document.fonts.ready
   const cover=document.querySelector('#hero img, .biography img')
   if(cover)await cover.decode().catch(()=>{})
   reply.postMessage({ready:true})
   reply.close()
  }
  script.onerror=()=>{document.getElementById('main').textContent='未能加载本地博客，请检查预览文件是否完整解压。'}
  document.head.appendChild(script)
 }
 if(embedded){
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!event.defaultPrevented&&!document.querySelector('dialog[open]')){
    parent.postMessage({type:'alice-escape',token},location.origin)
   }
  },true)
  const pair=new MessageChannel()
  pair.port1.onmessage=({data})=>open(data.prefs,data.season,data.panel,pair.port1)
  parent.postMessage({type:'alice-frame',token},location.origin,[pair.port2])
 }else{
  AliceState.readPublished().then(async p=>open(p||await AliceSite.read())).catch(()=>{
   open()
   const info=document.createElement('p')
   info.textContent='无法读取本机试发布，当前显示默认设置。'
   info.style.cssText='position:fixed;bottom:1em;left:1em;z-index:1000;background:#fffaf1;color:#442c29;padding:1em'
   document.body.append(info)
  })
 }
})()

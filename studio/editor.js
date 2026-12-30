import {putImage} from './web-store.js'
import {art,readURL,icon,escape as e,btn,api,$,$$,toast,dialog} from './icons.js'
const seasons={spring:'春',summer:'夏',autumn:'秋',winter:'冬'}
const formats=[
 ['undo','撤销',icon('undo')],['redo','重做',icon('redo')],null,['p','正文','正文'],['h2','小标题','H₂'],['h3','三级标题','H₃'],null,
 ['bold','加粗','<b>B</b>'],['italic','斜体','<i>I</i>'],['underline','下划线','<u>U</u>'],['blockquote','引用','<b class="quote">“</b>'],
 ['insertUnorderedList','项目列表',icon('list')],['insertOrderedList','编号列表','1.'],null,['link','添加链接',icon('link')],['image','插入图片',icon('pic')],['insertHorizontalRule','分隔线',icon('rule')]
]
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
const sample={
 title:'春天从一扇窗开始',category:'随笔',cover:'spring',tags:['日常','春天'],
 html:'<p>清晨推开窗，楼下的梨树开了。昨晚回来时，枝头还是一粒粒紧闭的白点。只隔了一场雨，花就开到了窗前。</p><p>我把书桌向窗边挪了半米。现在写字的时候，只要一抬头，就能看见风翻动树叶的背面。</p><h2>窗边的书桌</h2><p>桌上摊着上个冬天没读完的书。翻到折角的那页，夹在里面的那张车票掉了出来。</p>'
}
const categories=['随笔','故事','小说','读书笔记','学习笔记','科研笔记','技术文章','光影','碎片']
const empty=demo=>({id:crypto.randomUUID(),rev:0,date:today(),title:'',tags:[],category:'随笔',cover:'spring',excerpt:'',html:'',...demo?sample:{}})
const allowed=new Set(['p','br','h2','h3','b','strong','i','em','s','u','blockquote','pre','code','img','ol','ul','li','a','hr'])
function serialize(el){
 return Array.from(el.childNodes).flatMap(node=>{
  if(node.nodeType===3)return [{t:'text',v:node.nodeValue.replaceAll('\xa0',' ')}]
  if(node.nodeType!==1)return []
  let t=node.tagName.toLowerCase()
  if(t==='div')t='p'
  if(t==='img')return [{t,src:node.getAttribute('src'),alt:node.alt.slice(0,150)}]
  const c=serialize(node)
  if(!allowed.has(t))return c
  if(t==='a')return [{t,href:node.href,c}]
  return [{t,c}]
 })
}
const count=s=>s.replace(/\s/g,'').length
const shortTime=()=>new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
export function openEditor(initial,{demo=false,onSave,refresh}){
 let doc=initial||empty(demo),touch=0,committed=0,timer=0,saving,remember,closed=false,uploading=false,composing=false
 const status=$('#saved')
 const coverFig=(key)=>`<figure class="paper-art"><img src="${art(key,true)}" alt="${seasons[key]}季封面">${btn('cover','pic','更换封面')}</figure>`
 const ctl=(act,label,content)=>`<button type="button" title="${label}" aria-label="${label}" data-format="${act}">${content}</button>`
 $('#main').innerHTML=`<div id="desk">
 <article class="sheet">
 <div id="artbox">${coverFig(doc.cover)}</div>
 <div class="page-head">
 <div class="dateline"><span id="kind">${e(doc.category)}</span><i></i><time>${doc.date.replaceAll('-',' . ')}</time></div>
 <textarea rows="1" id="title" maxlength="140" aria-label="文章标题" placeholder="在这里写下标题">${e(doc.title)}</textarea></div>
 <div class="tools" role="toolbar" aria-label="文字排版">${formats.map(f=>f?ctl(...f):'<i></i>').join('')}<input type="file" id="pick" accept="image/jpeg,image/png,image/webp" hidden></div>
 <div class="prose" id="body" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="文章正文" data-placeholder="从这里开始写作，或粘贴一段文字…">${doc.html}</div>
 <div class="footline"><span id="length"></span><span>Ctrl + S 保存</span></div>
 </article>
 <div class="settings">
 <section><h2>文章设置</h2>
 <label>分类<select id="category">${[...new Set([...categories,doc.category])].map(c=>'<'+'option '+(doc.category===c?'selected':'')+'>'+e(c)+'</option>').join('')}</select></label>
 <label>日期<input type="date" id="date" min="1000-01-01" max="9999-12-31" value="${doc.date}" required></label>
 <label>标签<input id="tags" maxlength="260" value="${e(doc.tags.join('，'))}" placeholder="用逗号分隔"></label>
 <label>摘要 <small>选填</small><textarea id="excerpt" maxlength="360" rows="3" placeholder="留空时自动摘取正文开头">${e(doc.excerpt)}</textarea></label>
 </section>
 <section class="checklist"><h2>试发布前检查</h2><div id="checks"></div>
 <p>草稿与试读版只保存在此浏览器。请下载发布文件备份，清除网站数据会丢失草稿。</p></section>
 <div id="reader-link"></div>
 </div></div>`
 const body=$('#body'),title=$('#title')
 function resize(){
  if(closed)return
  title.style.height='auto';title.style.height=(title.scrollHeight+2)+'px'
 }
 const active=()=>!closed&&body.isConnected
 const hasText=()=>body.textContent.trim()||body.querySelector('img')
 const hasDraft=()=>doc.rev||title.value.trim()||hasText()
 const checks=()=>{
  const n=count(body.textContent)
  $('#length').textContent=n.toLocaleString()+' 字  ·  约 '+Math.max(1,Math.ceil(n/400))+' 分钟读完'
  $('#kind').textContent=$('#category').value
  $('#desk time').textContent=$('#date').value.replaceAll('-',' . ')
  $('#checks').innerHTML=[[title.value.trim(),'文章标题'],[hasText(),'正文内容'],[doc.cover,'文章封面']].map(([ok,label])=>`<div class="${ok?'pass':''}"><i>${ok?icon('check'):''}</i>${label}</div>`).join('')
  $('#reader-link').innerHTML=doc.published?`<a class="btn" target="_blank" rel="noopener" href="${readURL(doc)}">查看试读版 ${icon('external')}</a>`:''
  resize()
 }
 const say=(msg,error=false)=>{if(active()){status.textContent=msg;status.classList.toggle('error',error)}}
 const payload=()=>({id:doc.id,rev:doc.rev,title:title.value,category:$('#category').value,cover:doc.cover,date:$('#date').value,tags:$('#tags').value,excerpt:$('#excerpt').value,doc:serialize(body)})
 async function flush(force=false){
  clearTimeout(timer)
  if(uploading)throw Error('图片处理中，请稍等')
  if(!active())return
  if(saving){await saving;return flush(force)}
  if(!force&&touch===committed)return
  if(!hasDraft()){committed=touch;say('新稿');if(force)throw Error('请先填写标题或正文');return}
  if(!$('#date').validity.valid)throw Error('请补充有效日期')
  const target=touch
  say('正在保存…')
  saving=api('save',payload()).then(saved=>{
   const cover=doc.cover
   doc=saved;committed=target;demo=false
   if(target!==touch)doc={...saved,cover}
   if(active()){onSave(saved);checks();say(target===touch?'已保存 '+shortTime():'待保存')}
  }).catch(err=>{say(err.message,true);throw err}).finally(()=>{saving=null})
  await saving
  if(touch!==committed)return flush()
 }
 function change(){
  if(!active())return
  touch++;say('待保存');clearTimeout(timer);checks()
  if(!composing)timer=setTimeout(()=>flush().catch(err=>say(err.message,true)),650)
 }
 $('#desk').addEventListener('input',event=>{if(event.target.id!=='pick')change()})
 title.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();body.focus()}})
 body.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer)})
 body.addEventListener('compositionend',()=>{composing=false;change()})
 const saveRange=()=>{
  const sel=getSelection()
  if(sel.rangeCount&&body.contains(sel.anchorNode)&&body.contains(sel.focusNode))remember=sel.getRangeAt(0).cloneRange()
 }
 function restore(){
  body.focus()
  const sel=getSelection(),r=remember?.startContainer?.isConnected&&body.contains(remember.startContainer)?remember:document.createRange()
  if(r!==remember){r.selectNodeContents(body);r.collapse(false)}
  sel.removeAllRanges();sel.addRange(r)
 }
 function formatState(){
  if(!active())return
  saveRange()
  for(const name of ['bold','italic','underline','insertUnorderedList','insertOrderedList']){
   const b=$('[data-format="'+name+'"]')
   b.setAttribute('aria-pressed',body.contains(document.activeElement)&&document.queryCommandState(name)?'true':'false')
  }
 }
 body.onmouseup=body.onkeyup=body.onfocus=formatState
 body.onblur=saveRange
 function command(act,v){
  restore()
  document.execCommand(act,false,v)
  formatState();change()
 }
 document.execCommand('defaultParagraphSeparator',false,'p')
 $('.tools').onmousedown=ev=>ev.preventDefault()
 $('.tools').onclick=ev=>{
  const act=ev.target.closest('[data-format]')?.dataset.format
  if(!act)return
  saveRange()
  if(act==='image')return $('#pick').click()
  if(act==='link'){
   const d=dialog(`<h2>插入链接</h2><label>显示文字<input id="linktext" maxlength="500" value="${e(remember?.toString()||'')}"></label><label>网址<input id="linkurl" type="url" placeholder="https://"></label><div class="actions">${btn('close','','取消')}${btn('putlink','link','插入','primary')}</div>`)
   $('#linkurl').focus()
   d.querySelector('[data-act=putlink]').onclick=()=>{
    let link
    try{link=new URL($('#linkurl').value.trim());if(!['http:','https:','mailto:'].includes(link.protocol))throw Error()}
    catch{$('#linkurl').setCustomValidity('请填入完整的网页或邮件地址');$('#linkurl').reportValidity();$('#linkurl').oninput=()=>$('#linkurl').setCustomValidity('');return}
    const label=$('#linktext').value.trim()||link.href
    d.close();command('insertHTML','<a href="'+e(link.href)+'" target="_blank" rel="noopener noreferrer">'+e(label)+'</a> ')
   }
   return
  }
  if(['h2','h3','p','blockquote'].includes(act))command('formatBlock',act)
  else command(act)
 }
 async function image(file){
  if(!file||uploading)return
  try{
   if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>24000000)throw Error('请选择小于 24 MB 的 JPG、PNG 或 WebP 图片')
   uploading=true;say('正在插图…')
   const img=await createImageBitmap(file)
   const scale=Math.min(1,2100/Math.max(img.width,img.height))
   const canvas=document.createElement('canvas')
   canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
   const c=canvas.getContext('2d')
   c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height);img.close()
   const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',0.9))
   if(!blob)throw Error('图片处理失败')
   const data=await putImage(doc.id,blob)
   if(active())command('insertHTML','<img src="'+data.src+'" alt=""><br>')
  }catch(err){say('插图失败',true);toast(err.message)}
  finally{uploading=false;$('#pick').value=''}
 }
 $('#pick').onchange=ev=>image(ev.target.files[0])
 body.onpaste=ev=>{
  ev.preventDefault()
  const data=ev.clipboardData
  if(data.files.length){saveRange();image(data.files[0]);return}
  document.execCommand('insertText',false,data.getData('text/plain'))
 }
 body.ondragover=ev=>ev.preventDefault()
 body.ondrop=ev=>{ev.preventDefault();saveRange();if(ev.dataTransfer.files.length)image(ev.dataTransfer.files[0]);else command('insertText',ev.dataTransfer.getData('text/plain'))}
 function cover(){
  const d=dialog(`<h2>选择文章封面</h2><div class="seasons">${Object.entries(seasons).map(([k,v])=>`<button data-cover="${k}" aria-pressed="${k===doc.cover}"><img src="${art(k)}" alt=""><span>${v}季 ${k===doc.cover?icon('check'):''}</span></button>`).join('')}</div><div class="actions">${btn('close','','取消')}</div>`)
  d.querySelectorAll('[data-cover]').forEach(b=>b.onclick=()=>{doc.cover=b.dataset.cover;$('#artbox').innerHTML=coverFig(doc.cover);d.close();change()})
 }
 function preview(){
  if(!hasDraft())throw Error('先写下标题或一段正文再预览')
  const d=dialog(`<div class="previewbar"><b>文章预览</b>${btn('desktop','desktop','电脑','flat')}${btn('phone','phone','手机','flat')}${btn('close','close','关闭','flat')}</div>
   <div class="previewpaper"><img class="hero" src="${art(doc.cover,true)}" alt="">
   <article><span>${e($('#category').value)}　·　${e($('#date').value)}</span><h1>${e(title.value.trim()||'未命名')}</h1><div class="prose">${body.innerHTML}</div></article></div>`,'preview')
  const device=phone=>{d.classList.toggle('phone',phone);d.querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',b.dataset.act===(phone?'phone':'desktop')))}
  d.querySelector('[data-act=desktop]').onclick=()=>device(false)
  d.querySelector('[data-act=phone]').onclick=()=>device(true)
  device(false)
 }
 async function publish(){
  if(!title.value.trim()||!hasText())throw Error('请先填写标题和正文')
  if(demo&&touch===0)throw Error('这是一篇排版示例，请先修改内容或新建文章')
  await flush(true)
  dialog(`<div class="eyebrow">此浏览器试读</div><h2>确认试发布</h2>
  <div class="confirm-cover"><img src="${art(doc.cover)}" alt=""><div><b>${e(doc.title)}</b><p>${e(doc.category)} · ${count(doc.text)} 字 · ${doc.images.length} 张插图</p></div></div>
  <p>将当前版本保存为此浏览器中的试读版。${doc.published?'之前的试读版会被替换。':''}可以随时撤回，草稿保留。此操作不会上传到 GitHub。</p>
  <div class="actions">${btn('close','','再改改')}${btn('confirm','check','确认试发布','primary')}</div>`)
 }
 async function confirm(){
  doc=await api('publish',{id:doc.id,rev:doc.rev,approve:true})
  checks();onSave(doc);say('已试发布')
  dialog(`<h2>已生成试读版</h2><p>可以打开试读或生成文件，再由你登录 GitHub 确认发布。下一次修改会先保留为草稿。</p><div class="actions">${btn('close','','关闭')}${btn('export','download','下载发布文件')}<a class="btn primary" href="${readURL(doc)}" target="_blank" rel="noopener">打开试读 ${icon('external')}</a></div>`)
 }
 const resizeObserver=new ResizeObserver(()=>{if(active()&&title.clientWidth!==resize.last){resize.last=title.clientWidth;resize()}})
 resizeObserver.observe(title)
 checks();say(doc.rev?doc.published===doc.rev?'已试发布':'已保存至此浏览器':demo?'示例稿 · 可直接修改':'新稿')
 return {flush,dirty:()=>touch!==committed||!!saving||uploading,
  dispose(){closed=true;clearTimeout(timer);resizeObserver.disconnect()},
  async handle(act){
   if(act==='save'){await flush(true);toast('稿件已保存在此浏览器中')}
   if(act==='cover')cover()
   if(act==='preview')preview()
   if(act==='publish')await publish()
   if(act==='confirm')await confirm()
   if(act==='export')await refresh('export',doc)
  }
 }
}

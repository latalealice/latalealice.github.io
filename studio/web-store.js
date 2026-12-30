// Portable writing desk. Only user-confirmed snapshots may be previewed or exported.
// All requests are IndexedDB operations; this module has no network client.
const keyPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const slugPattern=/^note-[a-f0-9]{12}$/
const prefix='data:image/jpeg;base64,'
const maxImage=8*1024*1024
const block=new Set(['h2','h3','blockquote','p','li','ul','ol','pre'])
const tags=new Set([...block,'b','strong','i','em','s','code','u','a'])
const fail=message=>{throw Error(message)}
const checked=(s,max)=>{
 if(typeof s!=='string'||s.length>max||s.includes('\0'))fail('请检查文字内容和长度')
 return s
}
const flat=(s,max)=>checked(s,max).replace(/[\u0001-\u001f\u007f-\u009f\u2028\u2029]+/g,' ').trim()
const validDate=s=>typeof s==='string'&&/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
const checkID=id=>{if(typeof id!=='string'||!keyPattern.test(id))fail('无效的稿件编号')}
// Entities keep the original text visible while preventing Liquid tags in published HTML.
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;').replaceAll('{','&#123;').replaceAll('}','&#125;')
function validLink(href){
 try{
  const u=new URL(href)
  return !u.username&&!u.password&&['http:','https:','mailto:'].includes(u.protocol)&&!/[\u0000-\u0020]/.test(href)
 }catch{return false}
}
function checkImage(src){
 if(typeof src!=='string'||!src.startsWith(prefix)||src.length>prefix.length+4*Math.ceil(maxImage/3))fail('请重新插入 JPEG 图片')
 const data=src.slice(prefix.length)
 if(data.length<48||data.length%4||!data.startsWith('/9j/')||/[^A-Za-z0-9+/=]/.test(data)||data.slice(0,-2).includes('='))fail('图片格式无效')
 let tail
 try{tail=atob(data.slice(-8))}catch{fail('图片格式无效')}
 if(!tail.endsWith('\xff\xd9'))fail('图片数据不完整')
}
export async function putImage(id,blob){
 checkID(id)
 if(!(blob instanceof Blob)||blob.type!=='image/jpeg'||!blob.size||blob.size>maxImage)fail('请选择小于 8 MB 的 JPEG 插图')
 const src=await new Promise((resolve,reject)=>{
  const file=new FileReader()
  file.onload=()=>resolve(file.result)
  file.onerror=()=>reject(Error('图片无法读取，请重新选择'))
  file.readAsDataURL(blob)
 })
 checkImage(src)
 return {src}
}
function compile(nodes){
 let count=0,size=0
 const seen=new Set(),toc=[]
 function render(children,depth){
  if(!Array.isArray(children)||depth>32)fail('请减少正文的嵌套层级')
  let html='',plain=''
  for(const part of children){
   if(++count>24000)fail('段落数量太多，请分篇保存')
   const tag=part?.t
   if(tag==='text'){
    const s=checked(part.v,300000)
    html+=escapeHTML(s);plain+=s;size+=s.length
   }else if(tag==='br'||tag==='hr'){
    html+='<'+tag+'>';plain+='\n'
   }else if(tag==='img'){
    checkImage(part.src);seen.add(part.src);size+=part.src.length
    html+='<img src="'+part.src+'" alt="'+escapeHTML(flat(part.alt??'',150))+'">'
   }else{
    if(!tags.has(tag))fail('不支持的正文格式')
    const child=render(part.c,depth+1)
    let attr=''
    if(tag==='a'){
     const href=checked(part.href,1600)
     if(!validLink(href))fail('只支持网页和邮件链接')
     attr=' href="'+escapeHTML(href)+'" target="_blank" rel="noopener noreferrer"'
    }else if(tag==='h2'||tag==='h3'){
     const id='part-'+(toc.length+1)
     toc.push({id,title:child.plain.trim(),level:Number(tag[1])})
     attr=' id="'+id+'"'
    }
    html+='<'+tag+attr+'>'+child.html+'</'+tag+'>'
    plain+=child.plain+(block.has(tag)?'\n':'')
   }
   if(size>22*1024*1024)fail('这篇文章较大，请缩小图片后再保存')
  }
  return {html,plain}
 }
 const {html,plain}=render(nodes,0),text=plain.trim()
 return {html,text,toc,words:text.replace(/\s/g,'').length,images:Array.from(seen.keys(),(_,i)=>i+1)}
}
function article(data,slug,canonical){
 const {date,cover}=data
 if(!validDate(date))fail('请选择有效日期')
 if(!['winter','spring','summer','autumn'].includes(cover))fail('请选择封面')
 if(!slugPattern.test(slug)||typeof canonical!=='string'||!canonical.endsWith('-'+slug+'/')||!/^\/posts\/\d{4}-\d{2}-\d{2}-note-[0-9a-f]{12}\/$/.test(canonical))fail('文章地址无效')
 const title=flat(data.title,140),category=flat(data.category,36)||'随笔',excerpt=flat(data.excerpt,360)
 const tags=[...new Set(flat(data.tags,260).split(/[，,、\s]+/).filter(Boolean))]
 return {slug,canonical,title,category,date,cover,tags,excerpt,...compile(data.doc)}
}
let opening
function storage(){
 if(!opening)opening=new Promise((resolve,reject)=>{
  const r=indexedDB.open('alice.web-studio.v1',1)
  r.onupgradeneeded=()=>{
   const db=r.result
   db.createObjectStore('manuscripts',{keyPath:'id'}).createIndex('slug','slug',{unique:true})
   // Keep the list lightweight even when a draft contains large embedded pictures.
   db.createObjectStore('catalogue',{keyPath:'id'})
  }
  r.onsuccess=()=>{
   const db=r.result
   db.onversionchange=()=>{db.close();opening=null}
   resolve(db)
  }
  r.onerror=()=>reject(r.error)
 }).catch(()=>{opening=null;fail('无法打开浏览器草稿库，请允许此站点在本机存储数据')})
 return opening
}
async function transact(write,request,act){
 const db=await storage()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['manuscripts','catalogue'],write?'readwrite':'readonly')
  const manuscripts=tx.objectStore('manuscripts'),catalogue=tx.objectStore('catalogue')
  let result
  tx.oncomplete=()=>resolve(result)
  tx.onabort=()=>reject(Error(tx.error?.name==='QuotaExceededError'?'浏览器空间不足，请缩小图片或释放空间':'浏览器存储失败，请保留当前页面再试'))
  const r=request(manuscripts,catalogue)
  r.onsuccess=()=>{
   try{result=act(r.result,manuscripts,catalogue)}
   catch(e){reject(e);tx.abort()}
  }
 })
}
// Rebuild from the same allowlist on every load, including previously stored records.
function asDraft(row){
 if(!row)fail('当前浏览器没有这篇稿件')
 checkID(row.id)
 return {id:row.id,rev:row.rev,changed:row.changed,published:row.snapshot?.rev||0,...article(row.data,row.slug,row.canonical)}
}
function snapshot(row){
 if(!row?.snapshot)return null
 const {images,...item}=article(row.snapshot.data,row.slug,row.canonical)
 item.excerpt||=Array.from(item.text.replace(/\s+/g,' ')).slice(0,105).join('')
 return item
}
function summary(row,draft){
 const {id,slug,canonical,title,rev,changed,published,date,category,cover,excerpt,words}=draft
 const trial=row.snapshot&&{slug,canonical,title:flat(row.snapshot.data.title,140),cover:row.snapshot.data.cover}
 return {id,draft:{id,slug,canonical,title,rev,changed,published,date,category,cover,excerpt,words},trial}
}
export async function trial(slug){
 if(typeof slug!=='string'||!slugPattern.test(slug))return null
 return transact(false,store=>store.index('slug').get(slug),snapshot)
}
const yamlValue=v=>JSON.stringify(v).replace(/[{}<>&\u0085\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
function download(item){
 const {slug,canonical,title,date,category,tags,cover,excerpt,html,images}=item
 const fields={layout:'alice-reader',alice_studio:true,alice_entry:'/post/'+slug,permalink:canonical,slug,title,date,category,tags,cover,excerpt}
 const file=['---',...Object.entries(fields).map(([k,v])=>k+': '+yamlValue(v)),'---','',html,''].join('\n')
 const blob=new Blob([file],{type:'text/html;charset=utf-8'})
 if(blob.size>24*1024*1024)fail('发布文件过大，请缩小插图并重新试发布')
 const name=date+'-'+slug+'.html'
 const link=document.createElement('a')
 link.download=name;link.href=URL.createObjectURL(blob)
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 return {name,images:images.length}
}
export async function api(url,data){
 if(url==='list')return transact(false,(_,catalogue)=>catalogue.getAll(),rows=>{
  rows.sort((a,b)=>b.draft.changed-a.draft.changed)
  return {drafts:rows.map(r=>r.draft),posts:window.ALICE_PUBLIC_POSTS||[],trials:rows.map(r=>r.trial).filter(Boolean)}
 })
 if(url.startsWith('draft?')){
  const id=new URLSearchParams(url.slice(6)).get('id')
  checkID(id)
  return transact(false,store=>store.get(id),asDraft)
 }
 if(!['save','publish','withdraw','export'].includes(url))fail('当前浏览器不支持这个操作')
 const {id,rev}=data
 checkID(id)
 const item=await transact(url!=='export',store=>store.get(id),(row,store,catalogue)=>{
  if((row?.rev??0)!==rev)fail('稿件已在另一窗口修改，请先复制需要的文字再刷新')
  if(url==='save'){
   const slug=row?.slug||'note-'+crypto.randomUUID().replaceAll('-','').slice(0,12)
   const canonical=row?.canonical||'/posts/'+data.date+'-'+slug+'/'
   const {title,date,category,cover,tags,excerpt,doc}=data
   const next={title,date,category,cover,tags,excerpt,doc}
   const parsed=article(next,slug,canonical)
   if(!row&&!parsed.title&&!parsed.text&&!parsed.images.length)fail('请先写下标题或正文')
   if(row&&JSON.stringify(row.data)===JSON.stringify(next))return asDraft(row)
   row={id,rev:rev+1,slug,canonical,changed:Date.now(),data:next,snapshot:row?.snapshot||null}
  }else if(url==='publish'){
   if(data.approve!==true)fail('请先确认要试发布的版本')
   const d=asDraft(row)
   if(!d.title||(!d.text&&!d.images.length))fail('请补充标题和正文')
   row.snapshot={data:row.data,rev}
  }else if(url==='withdraw'){
   if(!row?.snapshot)fail('尚未试发布')
   row.snapshot=null
  }else{
   if(!row?.snapshot||row.snapshot.rev!==rev)fail('请先试发布当前版本')
   const approved=article(row.snapshot.data,row.slug,row.canonical)
   approved.excerpt||=Array.from(approved.text.replace(/\s+/g,' ')).slice(0,105).join('')
   return approved
  }
  const saved=asDraft(row)
  store.put(row);catalogue.put(summary(row,saved))
  return saved
 })
 return url==='export'?download(item):item
}

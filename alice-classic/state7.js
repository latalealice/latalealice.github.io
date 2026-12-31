// The preview keeps its two snapshots separate from the writing desk and the live site.
;(() => {
  'use strict'
  const MiB = 1024 * 1024
  const seasons = {spring:'春日', summer:'夏日', autumn:'秋日', winter:'冬日'}
  const format = 'alice.personal-settings'
  const version = 1
  const fail = message => { throw new Error(message) }

  function defaults() {
    return {
      nickname:'ALICE',
      bio:'我把读过的书、写下的故事，和一些舍不得忘记的小事，收在这座花园里。',
      avatar:'',
      tracks:[
        {name:'Reflets sur l’eau', description:'钢琴与大提琴', en:'Piano & cello', src:'/alice-classic/assets/reflets.mp3'},
        {name:'En terrasse', description:'午后爵士', en:'Acoustic jazz', src:'/alice-classic/assets/terrasse.mp3'}
      ],
      backgrounds:{spring:'', summer:'', autumn:'', winter:''},
      title:'À la recherche du temps perdu',
      subtitle:'追忆似水年华',
      quotes:{
        spring:'花开时，连旧日的信纸也有了香气。',
        summer:'水面留住的光，比一个夏天更长。',
        autumn:'风翻过一页，落叶便有了去处。',
        winter:'记忆是时间开出的花。'
      },
      font:'serif', accent:'#783d45', theme:'light',
      companion:true, face:'', minutes:30, reminder:'读了半小时，抬头看看远处吧。',
      homepage:'https://github.com/latalealice', email:'', friends:[],
      notes:[{
        date:'2026-06-07', title:'六月，写到第三节',
        text:'五月中旬到六月初，《在桥边》的第一章添了一个新人物，名叫萧笙尤。第二节《消无栖愁》也在这段时间收了尾。\n\n六月七日的日记只有一行。那一天又写了约一千四百字，故事走进第三节《幽兰笙生》。'
      }],
      years:{
        '2017':'从故乡的回忆写起。夏天快结束时，有栖走进了故事。',
        '2024':'从一篇机器学习导读出发，翻到 Python 笔记。',
        '2025':'书房里添了一份 PyTorch 笔记，从准备环境开始。',
        '2026':'从源西学院的实验室，到《在桥边》里的早读课，两个故事在校园里相遇。'
      }
    }
  }

  const builtInTracks = new Set(defaults().tracks.map(track => track.src))
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  function fields(value, keys, label) {
    if (!object(value) || Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
      fail(label + '的配置不完整或有未知字段')
    }
  }
  function text(value, max, label, required = false, multiline = false) {
    if (typeof value !== 'string' || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/.test(value)) fail('请检查' + label + '的文字')
    const clean = multiline ? value.trim().replace(/\r\n?/g, '\n') : value.trim().replace(/[\n\r\t\u2028\u2029]+/g, ' ')
    if (required && !clean) fail('请填写' + label)
    if (clean.length > max) fail(label + '最多可填 ' + max + ' 个字符')
    return clean
  }
  function url(value, label, required = false) {
    const link = text(value, 1024, label, required)
    if (!link) return ''
    let target
    try { target = new URL(link) } catch {}
    if (!target || !/^https?:\/\/[^/]/i.test(link) || !['http:', 'https:'].includes(target.protocol)
        || target.username || target.password || /[\s\\<>"']/.test(link)) {
      fail('请为' + label + '填写完整的 HTTP 或 HTTPS 网页地址')
    }
    return link
  }

  // Reject unexpected data URL types and malformed base64 without decoding an entire music file.
  function media(src, prefix, limit, label) {
    const match = typeof src === 'string' && src.slice(0, 48).match(prefix)
    const invalid = () => fail(label + '格式不符或数据不完整，请重新选择文件')
    if (!match) invalid()
    const body = src.slice(match[0].length)
    if (body.length < 24 || body.length % 4) invalid()
    const padding = body.endsWith('==') ? 2 : body.endsWith('=') ? 1 : 0
    const size = body.length / 4 * 3 - padding
    if (size > limit * MiB) fail(label + '不能超过 ' + limit + ' MB')
    if (/[^0-9a-zA-Z+/]/.test(body.slice(0, body.length - padding))) invalid()
    const tail = body.slice(-4)
    let head
    try {
      if (btoa(atob(tail)) !== tail) invalid()
      head = atob(body.slice(0, 24))
    } catch { invalid() }
    const kind = match[1]
    let valid
    switch (kind) {
      case 'webp': valid = head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP'; break
      case 'png': valid = head.startsWith('\x89PNG\r\n\x1a\n'); break
      case 'jpeg': valid = head.startsWith('\xff\xd8\xff'); break
      case 'mpeg': valid = head.startsWith('ID3') || (head.charCodeAt(0) === 255 && (head.charCodeAt(1) & 224) === 224); break
      case 'mp4': valid = ['ftyp', 'moov', 'mdat'].includes(head.slice(4, 8)); break
      case 'aac': valid = /^(ADIF|ID3)/.test(head) || (head.charCodeAt(0) === 255 && (head.charCodeAt(1) & 246) === 240); break
      case 'ogg': valid = head.startsWith('OggS'); break
      case 'wav': valid = /^(RIFF|RF64|RIFX)/.test(head) && head.slice(8, 12) === 'WAVE'; break
    }
    if (!valid) invalid()
    return size
  }
  function image(src, label) {
    if (src !== '') media(src, /^data:image\/(webp|jpeg|png);base64,/, 2, label)
    return src
  }
  function audioSize(src, label) {
    if (builtInTracks.has(src)) return 0
    return media(src, /^data:audio\/(mpeg|wav|mp4|aac|ogg);base64,/, 15, label)
  }
  function validateAudio(src) { audioSize(src, '音频') }

  // Build a new object from known fields only. Import and publish share this gate.
  function validate(input) {
    const out = defaults()
    fields(input, Object.keys(out), '网站设置')
    out.nickname = text(input.nickname, 24, '昵称', true)
    out.bio = text(input.bio, 240, '个人简介', false, true)
    out.avatar = image(input.avatar, '头像')
    if (!Array.isArray(input.tracks) || input.tracks.length > 10) fail('歌单最多可放 10 首曲目')
    let bytes = 0
    out.tracks = Array.from(input.tracks, (track, i) => {
      const label = '第 ' + (i+1) + ' 首曲目'
      fields(track, ['src', 'name', 'description', 'en'], label)
      bytes += audioSize(track.src, label)
      if (bytes > 40 * MiB) fail('自选音乐总大小不能超过 40 MB')
      return {
        name:text(track.name, 60, label + '的曲名', true),
        description:text(track.description, 80, label + '的介绍'),
        en:text(track.en, 80, label + '的英文介绍'),
        src:track.src
      }
    })
    out.title = text(input.title, 80, '首页标题', true)
    out.subtitle = text(input.subtitle, 60, '首页副标题')
    fields(input.backgrounds, Object.keys(seasons), '四季背景')
    fields(input.quotes, Object.keys(seasons), '四季寄语')
    for (const [key, label] of Object.entries(seasons)) {
      out.backgrounds[key] = image(input.backgrounds[key], label + '背景')
      out.quotes[key] = text(input.quotes[key], 120, label + '寄语')
    }
    if (!['serif', 'sans', 'kai'].includes(input.font)) fail('请选择可用的字体')
    if (!['light', 'dark', 'auto'].includes(input.theme)) fail('请选择明暗模式')
    if (typeof input.accent !== 'string' || !/^#[a-f0-9]{6}$/i.test(input.accent)) fail('请使用六位十六进制主题色')
    out.font = input.font
    out.theme = input.theme
    out.accent = input.accent
    if (typeof input.companion !== 'boolean') fail('请选择是否显示陪伴')
    out.companion = input.companion
    out.face = image(input.face, '陪伴形象')
    if (!Number.isInteger(input.minutes) || input.minutes < 1 || input.minutes > 180) fail('提醒间隔应为 1 至 180 之间的整数分钟')
    out.minutes = input.minutes
    out.reminder = text(input.reminder, 120, '提醒语', true)
    out.homepage = url(input.homepage, '个人主页')
    out.email = text(input.email, 254, '邮箱')
    if (out.email) {
      const [local, host, extra] = out.email.split('@')
      const labels = host?.split('.') || []
      if (extra !== undefined || local.length > 64 || !/^[^\s@<>"?&#%/\\,:;]+$/.test(local)
          || /^\.|\.$|\.\./.test(local) || labels.length < 2
          || labels.some(part => !/^[\p{L}\p{N}-]{1,63}$/u.test(part) || /^-|-$/.test(part))) {
        fail('请填写有效的邮箱地址')
      }
    }
    if (!Array.isArray(input.friends) || input.friends.length > 30) fail('最多可添加 30 条友情链接')
    out.friends = Array.from(input.friends, (friend, i) => {
      const label = '第 ' + (i+1) + ' 条友链'
      fields(friend, ['name', 'url', 'note'], label)
      return {
        name:text(friend.name, 40, label + '的名称', true),
        url:url(friend.url, label, true),
        note:text(friend.note, 120, label + '的介绍')
      }
    })
    if (!Array.isArray(input.notes) || !input.notes.length || input.notes.length > 100) fail('请保留 1 至 100 条近况')
    out.notes = Array.from(input.notes, (entry, i) => {
      const label = '第 ' + (i+1) + ' 条近况'
      fields(entry, ['date', 'title', 'text'], label)
      const date = entry.date
      if (typeof date !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)
          || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
        fail('请检查' + label + '的日期')
      }
      return {date, title:text(entry.title, 80, label + '的标题', true), text:text(entry.text, 5000, label + '的正文', true, true)}
    })
    if (!object(input.years) || Object.keys(input.years).length > 100) fail('年度回顾格式不符，最多可写 100 年')
    out.years = {}
    for (const [year, review] of Object.entries(input.years)) {
      if (!/^[1-9]\d{3}$/.test(year)) fail('请检查年度回顾中的年份')
      out.years[year] = text(review, 800, year + ' 年回顾', false, true)
    }
    return out
  }

  function backup(prefs) {
    return JSON.stringify({format, version, prefs:validate(prefs)}, null, 2)
  }
  function restore(raw) {
    if (typeof raw !== 'string' || raw.length > 80 * MiB || new Blob([raw]).size > 80 * MiB) fail('请选择 80 MB 以内的设置备份')
    let bundle
    try { bundle = JSON.parse(raw.replace(/^\uFEFF/, '')) } catch { fail('无法读取 JSON，请重新选择设置备份') }
    fields(bundle, ['format', 'version', 'prefs'], '备份文件')
    if (bundle.format !== format || bundle.version !== version) fail('这份备份与当前版本不兼容')
    if(Array.isArray(bundle.prefs?.tracks))for(const t of bundle.prefs.tracks){
      if(typeof t?.src==='string')t.src=t.src.replace(/^\u56db\u671f\u8d44\u6e90\/assets\//,'/alice-classic/assets/')
    }
    return validate(bundle.prefs)
  }

  // Keep distinct unpacked preview folders independent, including on file://.
  const store = 'snapshots'
  const folder = '/studio/'
  const storageError = error => new Error(error?.name === 'QuotaExceededError'
    ? '本机空间不足，请先导出备份并减少音乐或图片'
    : '浏览器无法读写本机设置，请允许本地存储或导出备份')
  let connection
  async function open() {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        const request = indexedDB.open('alice.studio.personal.v7', 1)
        request.onupgradeneeded = () => request.result.createObjectStore(store)
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const db = request.result
          db.onversionchange = () => { db.close(); connection = null }
          db.onclose = () => { connection = null }
          resolve(db)
        }
      }).catch(error => { connection = null; throw storageError(error) })
    }
    return connection
  }
  async function transaction(mode, start) {
    const db = await open()
    return new Promise((resolve, reject) => {
      let tx
      try {
        tx = db.transaction(store, mode)
        tx.onabort = () => reject(storageError(tx.error))
        const result = start(tx.objectStore(store))
        tx.oncomplete = () => resolve(result)
      } catch (error) {
        if (tx) tx.abort()
        reject(storageError(error))
      }
    })
  }
  const draftKey = [folder, 'draft']
  const publishedKey = [folder, 'published']
  async function load() {
    const [d, p] = await transaction('readonly', table => [table.get(draftKey), table.get(publishedKey)])
    return {
      draft:d.result?.prefs ?? null,
      published:p.result ? validate(p.result.prefs) : null,
      draftAt:d.result?.at ?? null,
      publishedAt:p.result?.at ?? null
    }
  }
  async function readPublished() {
    const record = await transaction('readonly', table => table.get(publishedKey))
    return record.result ? validate(record.result.prefs) : null
  }
  function write(prefs, publishBoth) {
    return transaction('readwrite', table => {
      const snapshot = {prefs, at:Date.now()}
      table.put(snapshot, draftKey)
      if (publishBoth) table.put(snapshot, publishedKey)
      return snapshot.at
    })
  }
  // A draft may contain an unfinished URL, missing name or incomplete date.
  async function save(prefs) { return write(prefs, false) }
  async function publish(prefs) { return write(validate(prefs), true) }
  window.AliceState = Object.freeze({defaults, validate, validateAudio, backup, restore, load, readPublished, save, publish})
})()

// Public configuration is data. Only the preview screen reads a browser's trial.
// A release can point to local images and audio so visitors only fetch what they use.
;(()=>{
 'use strict'
 const S=window.AliceState
 const media=/^\/alice-classic\/p7-[a-f0-9]{32}\.(webp|jpg|png|mp3|m4a|wav|aac|ogg)$/
 const types={webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',aac:'audio/aac',ogg:'audio/ogg'}
 function asset(src,kind){
  if(typeof src!=='string')return false
  const ext=src.match(media)?.[1]
  return !!ext&&types[ext].startsWith(kind+'/')
 }
 function parts(p){
  return [[p,'avatar','image'],[p,'face','image'],...['spring','summer','autumn','winter'].map(k=>[p.backgrounds,k,'image']),...p.tracks.map(t=>[t,'src','audio'])]
 }
 function restore(raw){
  const bundle=JSON.parse(raw),pending=[]
  for(const [obj,k,kind] of parts(bundle.prefs)){
   const src=obj[k]
   if(!asset(src,kind))continue
   pending.push({obj,k,src})
   obj[k]=kind==='image'?'':S.defaults().tracks[0].src
  }
  const prefs=S.restore(JSON.stringify(bundle))
  const original=parts(bundle.prefs),clean=parts(prefs)
  for(const {obj,k,src} of pending){
   const i=original.findIndex(([entry,key])=>entry===obj&&key===k)
   clean[i][0][k]=src
  }
  return prefs
 }
 async function get(url,ms){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),ms)
  try{
   const r=await fetch(url,{cache:'no-cache',credentials:'omit',mode:'same-origin',redirect:'error',signal:controller.signal})
   if(!r.ok)throw Error('无法读取网站设置')
   return await r.blob()
  }finally{clearTimeout(timer)}
 }
 async function read(){
  const data=await get('/alice-classic/personal.json',5500)
  if(data.size>80*1048576)throw Error('网站设置超出大小限制')
  return restore(await data.text())
 }
 async function editable(){
  const prefs=await read()
  await Promise.all(parts(prefs).map(async([obj,key,kind])=>{
   const src=obj[key]
   if(!asset(src,kind))return
   const blob=await get(src,30000)
   if(blob.size>(kind==='image'?2:15)*1048576)throw Error('媒体文件过大')
   obj[key]=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(blob.slice(0,blob.size,types[src.match(media)[1]]))
   })
  }))
  return S.validate(prefs)
 }
 window.AliceSite=Object.freeze({read,editable,asset,types,parts})
})()

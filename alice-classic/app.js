'use strict';
const dialog=$('#dialog'), audio=$('#audio'), dock=$('#player');
let glow,toastTimer,readingSize=Math.min(25,Math.max(Number(read('size'))||18,15)),chosenTrack=0;
let menuOpen=false,playerOpen=false,remindAt=Date.now()+30*60000;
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
 ${button('player',t('音乐','Music'),ic('music',20),'header-player icon')}
 ${posts.length?button('search',t('搜索全文','Search'),ic('search',22),'icon'):''}
 ${button('theme',doc.dataset.theme==='dark'?t('浅色模式','Light mode'):t('深色模式','Dark mode'),ic(doc.dataset.theme==='dark'?'sun':'moon',22),'icon')}
 ${button('language',t('English interface','中文界面'),t('EN','中'),'lang')}
 ${button('menu',t('菜单','Menu'),ic('menu',24),'mobile icon')}
 </div>`;
 menuOpen=false;readerHeader();
}
function drawFooter(){
 const hidden=read('companion')==='hidden';
 $('#footer').innerHTML=`<div class="footer-inner wrap">
 <div>${logo()}<span>© ${new Date().getFullYear()} ALICE</span></div>
 <div class="footlinks"><a href="${oldHome}">${pick("academic")}</a><a href="#/archive">${pick("archive")}</a><a href="#/guestbook">${pick('guestbook')}</a>
 <a href="https://latalealice.github.io/feed.xml" target="_blank" rel="noopener">RSS ${ic('rss',14)}</a><a href="https://github.com/${cfg.github}" target="_blank" rel="noopener">GitHub ↗</a>
 <button data-act="companion-toggle" class="companion-link">${hidden?t('唤回陪伴','Show companion'):t('隐藏陪伴','Hide companion')}</button>
 ${button('top',t('回到顶部','Back to top'),ic('up',20))}</div></div>
 <div class="visits">${t('你在这台设备上的访问次数','Reads in this browser')} · ${Number(read('visits'))||1}</div>`;
}
function drawLight(){
 const heroEl=$('#hero');if(!heroEl)return;
 const s=seasons[current()];
 heroEl.dataset.light=phase();
 $$('[data-picture]').forEach((e,i)=>e.classList.toggle('on',i===current()));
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

function updateCompanion(){
 const host=$('#companion');
 host.hidden=read('companion')==='hidden';
 const label=t('花园里的陪伴','Garden companion');
 host.innerHTML=`<div class="bubble" hidden></div>${button('companion',label,img('alice',label),'friend-face','aria-expanded="false"')}`;
 if(!host.hidden&&cfg.model&&typeof window.mountCompanion==='function')window.mountCompanion($('.friend-face'),cfg.model);
}
function companion(){
 const bubble=$('.bubble');
 bubble.hidden=!bubble.hidden;
 $('.friend-face').setAttribute('aria-expanded',!bubble.hidden);
 if(bubble.hidden)return;
 const hi=[t('早安','Good morning'),t('午安','Hello'),t('傍晚好','Good evening'),t('夜深了','Hello, night owl')][daylight()];
 const words=!posts.length?t('欢迎来花园散步。','Welcome to the garden.'):activePost?t('读到喜欢的段落，记得在页边留一笔。','Leave a note by your favorite lines.'):section==='garden'?t('选一朵花，看看它和谁相连。','Pick a flower and see where it leads.'):t('要不要随手翻开一页？','Shall we pick a page?');
 bubble.innerHTML=button('companion',t('收起','Close'),ic('close',14),'x')+`<p>${hi}${t('，','! ')}${words}</p>${travel()} ${button('companion-toggle',t('隐藏陪伴','Hide companion'),t('隐藏','Hide'),'hide')}`;
}
function playTrack(index){
 chosenTrack=(index+cfg.tracks.length)%cfg.tracks.length;
 if(audio.getAttribute('src')!==cfg.tracks[chosenTrack].src)audio.src=cfg.tracks[chosenTrack].src;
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
   doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';save('theme',doc.dataset.theme);drawHeader();renderComments();break;
  case 'language':dialog.close();lang=lang==='zh'?'en':'zh';save('lang',lang);buildPage(true);break;
  case 'explore':scrollToItem($('.home-content'));break;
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
   $('#catalogue').innerHTML=catalogue();
   $$('#catalogue [data-kind]').find(x=>x.dataset.kind===kind&&x.dataset.name===name)?.focus({preventScroll:true});break;
  case 'companion':companion();break;
  case 'companion-toggle':save('companion',read('companion')==='hidden'?'show':'hidden');updateCompanion();drawFooter();break;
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
window.addEventListener('hashchange',()=>{dialog.close();closeMore();buildPage()});
setInterval(()=>{
 drawLight();
 if(document.hidden||!activePost||read('companion')==='hidden'){remindAt=Date.now()+1800000;return}
 if(Date.now()>=remindAt){toast(t('读了半小时，抬头看看远处吧。','A half hour of reading. Rest your eyes for a moment.'));remindAt=Date.now()+1800000}
},60000);
if('scrollRestoration' in history)history.scrollRestoration='manual';

buildPage();
if(activePost&&location.hash&&!location.hash.startsWith('#/')){
 const id=location.hash==='#comments'?'responses':location.hash.slice(1);
 requestAnimationFrame(()=>scrollToItem(document.getElementById(id)));
}

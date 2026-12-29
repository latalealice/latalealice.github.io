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
 const primary=section==='post'?'posts':extras.includes(section)?'more':section;
 const nav=navKeys.map(key=>{
  if(key==='academic')return `<a class="mainlink" href="${oldHome}">${navigation(key)}</a>`;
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
 menuOpen=false;
}
function drawFooter(){
 const hidden=read('companion')==='hidden';
 $('#footer').innerHTML=`<div class="footer-inner wrap">
 <div>${logo()}<span>© ${new Date().getFullYear()} ALICE</span></div>
 <div class="footlinks"><a href="#/friends">${pick('friends')}</a><a href="#/guestbook">${pick('guestbook')}</a>
 <a href="feed.xml">RSS ${ic('rss',14)}</a><a href="https://github.com/${cfg.github}" target="_blank" rel="noopener">GitHub ↗</a>
 <button data-act="companion-toggle" class="companion-link">${hidden?t('唤回陪伴','Show companion'):t('隐藏陪伴','Hide companion')}</button>
 ${button('top',t('回到顶部','Back to top'),ic('up',20))}</div></div>
 <div class="visits">${t('此浏览器累计阅读','Reads in this browser')} · ${Number(read('visits'))||1}</div>`;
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
function search(){
 if(!posts.length)return;
 const label=t('搜索花园','Search the garden');
 modal(`<h2>${label}</h2><label class="finder">${ic('search')}<input type="search" placeholder="${t('搜索标题、正文或标签…','Search titles, text or tags…')}" aria-label="${label}"></label><div class="found" aria-live="polite"></div>`,'searchbox',label);
 const input=$('input',dialog);
 function update(){
  const key=input.value.trim().toLowerCase();
  const hits=posts.filter(p=>[p.title,p.text,p.category,...p.tags,p.excerpt].join(' ').toLowerCase().includes(key));
  $('.found').innerHTML=hits.map(p=>{
   const i=key?p.text.toLowerCase().indexOf(key):-1;
   const start=Math.max(i-24,0);
   const text=i<0?esc(p.excerpt):[start?'…':'',esc(p.text.slice(start,i)),'<mark>',esc(p.text.slice(i,i+key.length)),'</mark>',esc(p.text.slice(i+key.length,i+key.length+52)),'…'].join('');
   return `<a href="${href(p)}"><strong>${esc(p.title)}</strong>${demoMark(p)}<p>${text}</p></a>`
  }).join('')||`<p class="quiet">${t('没有找到相符的文章。','No matching entries.')}</p>`
 }
 input.oninput=update;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('.found a')?.click()};
 input.focus();update();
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
 const words=!posts.length?t('欢迎来花园散步。','Welcome to the garden.'):activePost?t('读到喜欢的段落，记得在页边留一笔。','Leave a note by your favorite lines.'):section==='garden'?t('点一颗星，看看它和谁相连。','Pick a star and see where it leads.'):t('要不要随手翻开一页？','Shall we pick a page?');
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
 const amount=body?Math.max(0,Math.min(100,100*(innerHeight-body.getBoundingClientRect().top)/body.offsetHeight)):0;
 $('#progress').style.width=amount+'%';
 if(body){
  const current=$$('.body-text [id]').filter(node=>node.getBoundingClientRect().top<innerHeight*.4).at(-1);
  $$('[data-act="toc"]').forEach(btn=>btn.classList.toggle('here',current?.id===btn.dataset.id));
 }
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
  case 'menu':modal('<div class="mobile-links">'+[...navKeys.slice(0,-1),...extras].map(menuLink).join('')+'</div>','mobile-sheet',t('菜单','Menu'));break;
  case 'more':menuOpen=!menuOpen;$('#more-list').hidden=!menuOpen;btn.setAttribute('aria-expanded',menuOpen);break;
  case 'theme':
   doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';save('theme',doc.dataset.theme);drawHeader();renderComments();break;
  case 'language':lang=lang==='zh'?'en':'zh';save('lang',lang);buildPage(true);break;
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
  case 'toc':scrollToItem(document.getElementById(id));break;
  case 'smaller':case 'larger':readingSize=Math.max(15,Math.min(25,readingSize+(act==='larger'?1:-1)));doc.style.setProperty('--reading',readingSize+'px');save('size',readingSize);break;
  case 'filter':
   if(kind==='category')filters.tag='';
   filters[kind]=filters[kind]===name?'':name;
   $('#catalogue').innerHTML=catalogue();break;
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
  if(a.hash===location.hash||(location.hash===''&&a.hash==='#/')){e.preventDefault();buildPage()}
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
// The offline preview does not send browsing data. Count only published page paths.
if(location.hostname===cfg.github+'.github.io' && location.protocol==='https:' && /^[a-z0-9-]+$/.test(cfg.statistics)){
 window.goatcounter={no_onload:true};
 const counter=document.createElement('script');
 const measure=()=>window.goatcounter.count?.({path:activePost?'/post/'+activePost.slug:section==='home'?'/':Object.hasOwn(names,section)?'/'+section:'/404'});
 counter.dataset.goatcounter='https://'+cfg.statistics+'.goatcounter.com/count';
 counter.src='https://gc.zgo.at/count.js';
 counter.onload=()=>{measure();window.addEventListener('hashchange',measure)};
 document.head.append(counter);
}

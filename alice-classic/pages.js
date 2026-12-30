'use strict';
const filters={category:'',tag:''};
let disposeMap,section='home',activePost,artIndex=0;
function hero(){
 return `<section id="hero" data-light="${phase()}">
  <div class="landscape">${seasons.map(([s],i)=>img(s,'',`data-picture="${i}" class="${i===current()?'on':''}" fetchpriority="${current()===i?'high':'low'}"`)).join('')}</div>
  <div class="shade"></div>
  <div class="title-block">
   ${botanica()}
   <h1 lang="fr">À la recherche <em>du temps perdu</em></h1>
   <div class="translation"><span>${t('追忆似水年华','In Search of Lost Time')}</span></div>
   <p id="quote">${t(...quotes[current()])}</p>
  </div>
  ${button('explore',t('向下探索','Explore'),`<i>Découvrir</i><svg width="22" height="35" viewBox="0 0 22 35" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M11 0v33M5 26l6 7 6-7"/></svg>`,'discover')}
  <div class="weather"></div>
 </section>`;
}
function intro(){
 return `<div class="intro"><a href="#/about" class="portrait">${img('alice','ALICE','loading="lazy"')}</a>
 <div><i lang="fr">Préface</i><h2>${t('你好，我是','Bonjour, I’m')} ALICE</h2>
 <p>${t('我把读过的书、写下的故事，和一些舍不得忘记的小事，收在这座花园里。','A garden of books, stories, and small things I’d like to remember.')}</p>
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
 const parts=[intro()];
 if(latest.length)parts.push(`<section>${heading('最近的文字','Latest writing','Écrits',jump('posts',t('全部文章','All posts')))}${cards(latest)}</section>`);
 if(posts.length>1)parts.push(`<section>${heading('记忆花园','Memory garden','Le Jardin',jump('garden',t('完整图谱','Full map')))}<div id="map" class="compact"></div></section>`);
 if(!posts.length)parts.push(`<section style="padding-bottom:72px">${heading('四季','Four Seasons','Les saisons',jump('gallery',pick('gallery')))}${gallery()}</section>`);
 if(posts.some(p=>p.category==='碎片'||p.demo)||cfg.fragments.length)parts.push(`<section class="last">${heading('时间碎片','Moments','Fragments',jump('fragments',t('所有碎片','All moments')))}${fragmentList(3)}</section>`);
 if(posts.length>1)parts.push(`<div class="wander">${travel()}</div>`);
 return hero()+'<div class="wrap home-content">'+parts.join('')+'</div>';
}
function catalogue(){
 if(!posts.length)return empty();
 const cats=uniq(posts.map(p=>p.category));
 const list=posts.filter(p=>(!filters.category||p.category===filters.category));
 const tags=uniq(list.flatMap(p=>p.tags));
 const results=list.filter(p=>!filters.tag||p.tags.includes(filters.tag));
 function option(kind,name,label){
   return `<button class="filter" data-act="filter" data-kind="${kind}" data-name="${esc(name)}" aria-pressed="${filters[kind]===name}">${esc(label)}</button>`
 }
 return `<div class="filterbar">${option('category','',t('全部','All'))}${cats.map(c=>option('category',c,category(c))).join('')}</div>
 <div class="tagbar">${tags.map(tag=>option('tag',tag,'# '+tag)).join('')}</div>${cards(results)}`
}
function archives(){
 return uniq(posts.map(p=>p.date.slice(0,4))).map(year=>`<div class="year"><h2>${year}</h2><div>${brief(posts.filter(p=>p.date.startsWith(year)))}</div></div>`).join('')||empty()
}
function comments(term){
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
 const attrs={...cfg.giscus,mapping:'specific',term:'ALICE / '+box.dataset.term,strict:'1',reactionsEnabled:'1',inputPosition:'top',lang:lang==='zh'?'zh-CN':'en',theme,loading:'lazy'};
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
  ${button('reader-music',t('音乐','Music'),ic('music',18)+' '+t('音乐','Music'))}
  ${button('language',t('英文界面','中文界面'),t('English','中文'))}
 </div>`:'';
 modal(`<div class="menu-heading">${t('菜单','Menu')}</div>${tools}<nav class="mobile-links" aria-label="${t('网站导航','Site navigation')}">${items.map(menuLink).join('')}</nav>`,'mobile-sheet',t('菜单','Menu'));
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
 const picks=relatedTo(p,prev,next);
 return `<section id="continue-reading" class="further">
 <div class="page-turns">${leaf(prev,true)}${leaf(next,false)}</div>
 ${picks.length?heading('延伸阅读','Read next','À lire aussi')+'<div class="also-read">'+picks.map(q=>`<a href="${href(q)}">${img(q.cover,'','loading="lazy"')}<div><time>${simpleDate(q)}</time><strong>${esc(q.title)}</strong></div>${ic('arrow',17)}</a>`).join('')+'</div>':''}
 </section>`;
}
function relatedTo(p,prev,next){
 const same=p.links.map(bySlug);
 const cross=readingNotes.filter(n=>n.links.includes(p.slug));
 const all=[...cross,...same,...posts.filter(q=>q.links.includes(p.slug))];
 return uniq(all).filter(q=>q&&q!==p&&q!==prev&&q!==next).slice(0,3)
}
function article(p){
 const bodyLabel=p.note?t('学习笔记','Study notes'):p.tags.includes('追忆似水年华')?t('追忆似水年华','In Search of Lost Time'):p.english?t('机器学习','Machine learning'):p.archive?t('博文','Essays'):category(p.category);
 const collection=p.note?'Carnet':p.english?'Études':p.archive?'Écrits':'Journal';
 const epigraph=p.epigraph?`<p class="epigraph">${esc(p.epigraph)}</p>`:'';
 const length=t('约 '+Math.max(1,Math.ceil(p.words/(p.english?200:300)))+' 分钟',''+Math.max(1,Math.ceil(p.words/(p.english?200:300)))+' min');
 const label=t('目录','Contents');
 const mobile=`<div class="mobile-reading">${rAction('outline',label,ic('list',18)+label,'outline')}${readingTools()}${rAction('toc',t('查看评论','View comments'),ic('chat',18)+t('评论','Discuss'),'outline','data-id="responses"')}</div>`;
 const book=p.note?'#/books':'#/posts';
 const source=p.paperurl?`<p class="source-link"><a target="_blank" rel="noopener noreferrer" href="${esc(p.paperurl)}">${t('原文所附资料','Further material')} ↗</a></p>`:'';
 return `<article class="reading" aria-labelledby="essay-title">
  <header class="opening season-${p.cover}">
   <div class="panorama">${img(p.cover,'','fetchpriority="high"')}</div>
   <div class="opening-inner">
    <a class="folio" href="${book}">${esc(bodyLabel)} <i lang="fr">${collection}</i></a>
    <h1 id="essay-title" ${p.english||p.note?'lang="en"':''}>${esc(p.title)}</h1>
    <div class="imprint"><a href="#/about">${img('alice','')}ALICE</a><time datetime="${p.date}">${simpleDate(p)}</time><span>${ic('clock',15)}${length}</span></div>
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
 const docs=list=>list.map(([title,url])=>`<a href="${oldSite+url}" target="_blank" rel="noopener noreferrer" class="friend archive-doc"><span>${esc(title)}</span><small>PDF ↗</small></a>`).join('');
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
 return `<div class="album">${pictures().map((x,i)=>button('photo',x.title,`<div class="cover"><img src="${esc(x.src)}" alt="${esc(x.title)}"></div><p>${esc(t(x.title,x.en||x.title))}<i>${esc(x.fr)}</i></p>`,'',`data-i="${i}"`)).join('')}</div>`
}
function lightbox(i){
 const list=pictures();
 artIndex=(list.length+i)%list.length;
 const x=list[artIndex];
 const label=esc(t(x.title,x.en||x.title));
 modal(`<img src="${esc(x.src)}" alt="${label}"><div>${button('prev-photo',t('上一幅','Previous'),ic('left'))}<span>${label}　${artIndex+1} / ${list.length}</span>${button('next-photo',t('下一幅','Next'),ic('right'))}</div>`,'lightbox',label);
}
function about(){
 return `<div class="biography"><div class="portrait">${img('alice','ALICE')}</div><h2>ALICE</h2>
 <p>${t('欢迎来到《追忆似水年华》。这座花园里有书页边的笔记、还在生长的故事，也有从日常生活中拾来的问题。','Welcome to In Search of Lost Time. This garden holds notes from the margins of books, growing stories, and questions gathered from everyday life.')}</p>
 <p>${posts.length?t('点开花园里的一处圆点，就能沿着文字之间的连线，从一个念头走向另一个。','Pick a dot on the garden map and follow the lines from one thought to the next.'):jump('gallery',t('逛逛四季相册','Explore the four seasons'))}</p>
 <div class="about-links"><a href="https://github.com/${cfg.github}" target="_blank" rel="noopener">GitHub ↗</a><a href="https://latalealice.github.io/feed.xml" target="_blank" rel="noopener">RSS ${ic('rss',15)}</a>${jump('guestbook',pick('guestbook'))}</div>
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
function page(key){
 if(key==='academic')return academic();
 const match={books:['读书笔记','书评','书单'],film:['光影','影评','观影记录'],fiction:['小说','诗歌','文集','散文']};
 if(Object.hasOwn(match,key)){
   const entries=posts.filter(p=>match[key].includes(p.category));
   const files=key==='books'?library.slice(4):key==='fiction'?library.slice(0,4):[];
   const collection=files.length?`<div class="narrow">${files.map(([name,path])=>`<a class="friend archive-doc" href="${esc(oldSite+path)}" target="_blank" rel="noopener"><span>${esc(name)}</span><small>PDF ↗</small></a>`).join('')}</div>`:'';
   return pageHead(key)+(key==='books'?notesList():'')+(entries.length||!files.length?shelf(key,entries):'')+collection;
 }
 switch (key){
   case 'posts':return pageHead(key)+'<div id="catalogue">'+catalogue()+'</div>';
   case 'archive':return pageHead(key)+archives();
   case 'garden':return posts.length?pageHead(key,t('每个圆点都是一篇文章。原站博文按共同标签连线，点击圆点阅读原文。','Each dot opens an article. Shared tags connect posts from the original site.'))+`<div id="map"></div>${posts.length>1?'<div class="wander">'+travel()+'</div>':''}`:pageHead(key)+empty();
   case 'gallery':return pageHead(key)+gallery();
   case 'fragments':return pageHead(key)+'<section class="fragments">'+fragmentList()+'</section>';
   case 'friends':return pageHead(key)+`<div class="narrow">${cfg.friends.length?cfg.friends.map(x=>`<a class="friend" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗<p>${esc(x.note)}</p></a>`).join(''):`<p class="quiet">${t('还没有收录友链。欢迎到留言簿留下你的博客地址。','No links yet. Leave your blog in the guestbook.')}</p><div class="wander">${jump('guestbook',pick('guestbook'))}</div>`}</div>`;
   case 'guestbook':return pageHead(key,t('读到这里，有什么想留给花园的话吗？','What would you like to leave in the garden?'))+'<section class="narrow">'+comments('guestbook')+'</section>';
   case 'about':return pageHead(key)+about();
   case 'post':if(activePost)return article(activePost);
 }
 return `<div class="page-head"><h1>404</h1><p>${t('这一页已经不在这里了。','This page is no longer here.')}</p>${jump('',pick('home'))}</div>`;
}
function buildPage(preserve=false){
 disposeMap?.();disposeMap=undefined;
 const main=$('#main');
 const prev=scrollY;
 const route=location.hash.startsWith('#/')?location.hash.slice(1):document.body.dataset.entry||'/';
 const [key,param,value]=(route.replace(/^\//,'')||'home').split('/');
 section=key;activePost=key==='post'?bySlug(param):null;
 if(activePost?.canonical && location.pathname.replace(/\.html$/,'').replace(/\/$/,'')!==activePost.canonical.replace(/\/$/,'')){
   location.replace(activePost.canonical+location.search);return
 }
 if(activePost?.original){location.replace(activePost.original);return}
 if(section==='posts'&&!preserve){
   filters.category=filters.tag='';
   if(['tag','category'].includes(param)&&value){try{filters[param]=decodeURIComponent(value)}catch{}}
 }
 document.title=section==='home'?title+' · ALICE':(activePost?.title||(Object.hasOwn(names,key)?pick(key):'404'))+' · ALICE';
 doc.lang=t('zh-CN','en');
 document.body.dataset.page=section;
 main.innerHTML=section==='home'?homeView():`<div class="wrap page">${page(section)}</div>`;
 if(!preserve){
   if(activePost||key==='home')save('visits',1+(Number(read('visits'))||0));
   window.scrollTo(0,0);main.focus({preventScroll:true});
 }
 drawHeader();drawFooter();drawLight();player();updateCompanion();
 if($('#map'))disposeMap=window.mountGarden($('#map'),posts,{compact:key==='home',lang});
 if(preserve)window.scrollTo(0,prev);
 renderComments();onScroll();
}

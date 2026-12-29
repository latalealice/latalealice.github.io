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
function articleLinks(p){
 const links=p.links.map(bySlug).filter(Boolean);
 const back=posts.filter(x=>x.links.includes(p.slug));
 return `<section class="links"><div>${heading('文中提及','Referenced here','Liens')}${brief(links)}</div><div>${heading('提到本文','Backlinks','Échos')}${brief(back)}</div></section>`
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
  </p>${ready?`<div class="giscus" id="${esc(path)}"></div>`:''}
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
 const hash='#'+container.id;
 let meta=$('meta[name="giscus:backlink"]');
 if(!meta){meta=document.createElement('meta');meta.name='giscus:backlink';document.head.append(meta)}
 meta.content=location.origin+location.pathname+hash;
 const el=document.createElement('script');
 el.src=origin+'/client.js';
 const attrs={...cfg.giscus,mapping:'specific',term:'ALICE / '+box.dataset.term,strict:'1',reactionsEnabled:'1',inputPosition:'top',lang:lang==='zh'?'zh-CN':'en',theme,loading:'lazy'};
 Object.assign(el.dataset,attrs);
 el.async=true;el.crossOrigin='anonymous';
 el.onload=()=>{
  if(container.isConnected&&!location.hash)history.replaceState(history.state,'',location.pathname+location.search+hash);
 };
 el.onerror=()=>{container.textContent=t('评论区加载失败，请通过上方链接访问。','Comments could not load. Use the link above.')};
 box.append(el);
}
function article(p){
 const classic=['随笔','小说','读书笔记','文集','散文','诗歌','光影'].includes(p.category);
 const topics=p.tags.map(tag=>`<a href="#/posts/tag/${encodeURIComponent(tag)}"># ${esc(tag)}</a>`).join(' ');
 const toc=p.toc.map(item=>button('toc',item.title,esc(item.title),'level-'+item.level,`data-id="${item.id}"`)).join('');
 const name=esc(category(p.category));
 return `<article class="reader">
 <div class="heading">
  <div class="meta"><a href="#/posts/category/${encodeURIComponent(p.category)}">${name}</a> <b>·</b> ${stateOf(p)}${demoMark(p)}</div>
  <h1>${esc(p.title)}</h1>
  <div class="meta"><time>${simpleDate(p)}</time> <b>·</b> ${p.words} ${t('字','words')} <b>·</b> ${Math.max(1,Math.ceil(p.words/280))} ${t('分钟阅读','min read')}</div>
 </div>
 <div class="reading-area">
  <aside class="toc">${toc?`<div>${t('目录','Contents')} <i>Sommaire</i></div>${toc}`:''}
    <div class="sizes">${button('smaller',t('缩小字号','Smaller text'),'A−')}${button('larger',t('增大字号','Larger text'),'A+')}</div>
  </aside>
  <div class="body-text ${classic?'classic':'modern'}">${p.html}<div class="fin">${botanica()}</div><div class="topics">${topics}</div></div>
 </div>
 ${articleLinks(p)}
 <section>${heading('评论','Discussion','Commentaires')}${comments('post-'+p.slug)}</section>
 </article>`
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
 <div class="about-links"><a href="https://github.com/${cfg.github}" target="_blank" rel="noopener">GitHub ↗</a><a href="feed.xml">RSS ${ic('rss',15)}</a>${jump('guestbook',pick('guestbook'))}</div>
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
 const match={books:['读书笔记','书评','书单'],film:['光影','影评','观影记录'],fiction:['小说','诗歌','文集','散文']};
 if(Object.hasOwn(match,key)){
   const entries=posts.filter(p=>match[key].includes(p.category));
   const files=key==='books'?library.slice(4):key==='fiction'?library.slice(0,4):[];
   const collection=files.length?`<div class="narrow">${files.map(([name,path])=>`<a class="friend archive-doc" href="${esc(oldSite+path)}" target="_blank" rel="noopener"><span>${esc(name)}</span><small>PDF ↗</small></a>`).join('')}</div>`:'';
   return pageHead(key)+(entries.length||!files.length?shelf(key,entries):'')+collection;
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
 const [key,param,value]=(location.hash.replace(/^#\/?/,'')||'home').split('/');
 section=key;activePost=key==='post'?bySlug(param):null;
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

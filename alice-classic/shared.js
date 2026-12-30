'use strict';
const $ = (s, p=document) => p.querySelector(s);
const $$ = (s,p=document) => Array.from(p.querySelectorAll(s));
const cfg = window.ALICE, posts = window.BLOG_POSTS || [];
const esc = text => String(text??'').replace(/[<>&"']/g, c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const read = key=>{try{return localStorage.getItem('alice.'+key)}catch{return null}};
const save = (key,value)=>{try{localStorage.setItem('alice.'+key,value)}catch{}};
let lang=read('lang')==='en'?'en':'zh';
const t=(zh,en)=>lang==='en'?en:zh;
const film=window.matchMedia('(prefers-reduced-motion: reduce)');
const doc=document.documentElement;
doc.dataset.theme=read('theme')==='dark'?'dark':'light';
const title='À la recherche du temps perdu';
const names={
  academic:['原主页','Original','Ancien site'],
  home:['首页','Home','Accueil'],garden:['花园','Garden','Jardin'],posts:['文章','Essays','Écrits'],
  books:['书房','Library','Bibliothèque'],archive:['年轮','Archive','Archives'],about:['关于','About','À propos'],
  more:['更多','More','Plus'],gallery:['相册','Gallery','Galerie'],fragments:['碎片','Moments','Fragments'],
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
let chosen=null, period=null;
const current=()=>chosen??seasonNow();
const phase=()=>period??daylight();
const pick=(key)=>t(...names[key]);
const art=key=>'/alice-classic/assets/'+key+'.webp';
const pictures=()=>seasons.map(s=>({src:art(s[0]),title:s[4],en:s[5],fr:s[3]})).concat(cfg.album);
const img=(key,alt='',extra='')=>`<img src="${esc(art(key))}" alt="${esc(alt)}" ${extra}>`;
const href=p=>p.canonical||p.original||'#/post/'+p.slug;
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
const logo=()=>`<a class="logo" href="#/" aria-label="ALICE · ${pick('home')}">Alice</a>`;
const cnFr=(title,fr)=>`<span>${title}</span><i lang="fr">${fr}</i>`;
const navKeys=['home','posts','fiction','books','garden','about','more'];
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
  <div class="cover">${img(p.demo&&cfg.illustrations.includes(p.slug)?p.slug:p.cover,'','loading="lazy"')}</div>
  <div class="meta"><time>${simpleDate(p)}</time><b>·</b>${esc(category(p.category))}${demoMark(p)}</div>
  <h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p>
  </a>`).join('')}</div>`;
}
function brief(list){return list.length?list.map(p=>`<a class="row" href="${href(p)}"><time>${simpleDate(p)}</time><span>${esc(p.title)} ${demoMark(p)}</span>${stateOf(p)}${ic('arrow',18)}</a>`).join(''):empty()}
function travel(){return posts.length?button('random',pick('random'),ic('shuffle',19)+' '+pick('random')+' <i>Flânerie</i>','travel'):''}

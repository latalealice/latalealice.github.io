'use strict';
const atlasData={"nodes":[{"key":"BytheBridge","group":"lit","stage":"sprout","zh":"在桥边","en":"By the Bridge","xy":[28,36,28,18],"about":"《追忆似水年华》第一卷。秋天，有栖的高中生活从这里展开。卷末附更新日记。","description":"Volume I opens on an autumn at high school. A writing log follows the chapters."},{"key":"TheBellToweronSwanLake","group":"lit","stage":"seed","zh":"天鹅湖上的钟楼","en":"The Bell Tower","xy":[13,20,18,6],"about":"《追忆似水年华》第二卷。现有序言与五章的目录框架。","description":"Volume II contains a preface and the outline of five chapters."},{"key":"WithinShenGarden","group":"lit","stage":"seed","zh":"沈园庭中","en":"Shen Garden","xy":[29,10,51,9],"about":"《追忆似水年华》第三卷。现有序言与章节框架。","description":"Volume III contains a preface and a chapter outline."},{"key":"WhentheWutongBlooms","group":"lit","stage":"seed","zh":"盛放的梧桐","en":"Wutong in Bloom","xy":[44,19,82,5],"about":"《追忆似水年华》第四卷。现有序言与章节框架。","description":"Volume IV contains a preface and a chapter outline."},{"key":"archive-2017-06-30","group":"lit","stage":"tree","zh":"写在前面的话","en":"A Preface","xy":[11,51,15,31],"about":"“我眼中的我不是我。” 从记忆中的故乡、同学和朋友，写到自己为什么开始讲故事。","description":"An early essay about the past, old friends and the impulse to tell stories."},{"key":"archive-2017-08-31","group":"lit","stage":"tree","zh":"懊悔总是在事后","en":"Hindsight","xy":[15,76,48,37],"about":"盛夏将尽，有栖踏上熟悉的路。升入高中的日子里，他又遇到了秭雪。","description":"Summer, a familiar road and an encounter with Zixue at the start of high school."},{"key":"archive-2017-09-04","group":"lit","stage":"tree","zh":"序章后的突如其来","en":"After the Prologue","xy":[32,59,63,21],"about":"从一句带着挖苦的问候开始，有栖、秭雪和诗妍的校园故事继续展开。","description":"A teasing greeting opens a school story involving Youqi, Zixue and Shiyan."},{"key":"archive-2026-01-20","group":"lit","stage":"sprout","zh":"叙事逻辑 01","en":"Narrative Logic 01","xy":[30,85,83,32],"about":"自称有栖的叙述者，记下源西学院和实验室里的往事。","description":"A narrator who calls himself Youqi recalls campus and the laboratory."},{"key":"StudyThinking1","group":"math","stage":"sprout","zh":"数学分析笔记","en":"Analysis notes","xy":[62,14,31,49],"about":"刘玉琏《数学分析讲义》第六版笔记，从集合符号、不等式读到函数和反函数。","description":"Notes on sets, inequalities, functions and inverse functions."},{"key":"ExerciseThinking1","group":"math","stage":"sprout","zh":"数学分析习题","en":"Analysis problems","xy":[82,10,73,44],"about":"《数学分析讲义》第一章习题解，包含函数的定义域、奇偶性与周期。","description":"Chapter one exercises on domains, parity and periodicity."},{"key":"StudyThinking3","group":"math","stage":"sprout","zh":"线性代数","en":"Linear algebra","xy":[51,41,20,66],"about":"从矩阵乘法的列空间视角，读到四大基本子空间和消元法。","description":"Matrix multiplication, column spaces, four fundamental subspaces and elimination."},{"key":"StudyThinking2","group":"physics","stage":"sprout","zh":"数学物理方法","en":"Math physics","xy":[76,30,55,57],"about":"从傅里叶变换的性质入手，记录波动方程与热方程的求解方法。","description":"Fourier transforms and methods for solving the wave and heat equations."},{"key":"ExerciseThinking2","group":"physics","stage":"sprout","zh":"数学物理方程习题","en":"PDE problems","xy":[87,46,81,64],"about":"《数学物理方程简明教程》习题解，涉及方程分类、定解问题和傅里叶变换。","description":"Exercises on classifying equations, boundary conditions and Fourier transforms."},{"key":"boltzman","group":"physics","stage":"sprout","zh":"气体分子热平衡","en":"Gas equilibrium","xy":[67,49,54,71],"about":"玻尔兹曼 1872 年论文的中文译文，讨论气体分子的分布函数和热平衡。","description":"A Chinese translation of Boltzmann’s 1872 paper on distribution functions and thermal equilibrium."},{"key":"archive-2024-10-26","group":"ml","stage":"tree","zh":"机器学习入门","en":"ML overview","xy":[57,66,28,80],"about":"一篇英文导读，从监督学习与无监督学习讲起，介绍回归和分类。","description":"An overview of supervised and unsupervised learning, regression and classification."},{"key":"note-python","group":"ml","stage":"tree","zh":"Python 笔记","en":"Python notes","xy":[52,85,16,91],"about":"开始用 Python 学习机器学习前，准备解释器、Anaconda 和书中的示例工具。","description":"Preparing Python, Anaconda and the tools used in the book."},{"key":"note-pytorch","group":"ml","stage":"tree","zh":"PyTorch 笔记","en":"PyTorch notes","xy":[89,68,82,81],"about":"从显卡和 CUDA 到 PyTorch，逐步搭建本地学习环境。","description":"Setting up a local environment for PyTorch, from the graphics card to CUDA."},{"key":"ExerciseThinking3","group":"ml","stage":"sprout","zh":"深度学习习题","en":"Deep learning","xy":[73,78,57,90],"about":"《动手学深度学习》PyTorch 版习题解，从张量运算、线性代数走到线性回归。","description":"PyTorch exercises from Dive into Deep Learning on tensors, linear algebra and linear regression."}],"edges":[{"from":"BytheBridge","to":"TheBellToweronSwanLake","type":"order","zh":"下一卷","en":"Next volume","basis":"两卷扉页分别标明第一卷和第二卷。","details":"Volumes I and II on the title pages."},{"from":"TheBellToweronSwanLake","to":"WithinShenGarden","type":"order","zh":"下一卷","en":"Next volume","basis":"按扉页卷次，从第二卷读到第三卷。","details":"Volumes II and III on the title pages."},{"from":"WithinShenGarden","to":"WhentheWutongBlooms","type":"order","zh":"下一卷","en":"Next volume","basis":"按扉页卷次，从第三卷读到第四卷。","details":"Volumes III and IV on the title pages."},{"from":"archive-2017-06-30","to":"BytheBridge","type":"related","zh":"序言重现","en":"Shared text","basis":"《在桥边》PDF 第 3、4 页沿用了随笔开头的文字。","details":"The opening of the essay reappears on PDF pages 3–4 of volume I."},{"from":"archive-2017-08-31","to":"archive-2017-09-04","type":"related","zh":"校园人物","en":"Schoolmates","basis":"两篇都写到有栖、秭雪与高中生活。","details":"Both stories feature Youqi and Zixue in high school."},{"from":"BytheBridge","to":"archive-2017-09-04","type":"related","zh":"共同人物","en":"Characters","basis":"有栖、诗妍也出现在《在桥边》PDF 第 5、40 页。","details":"Youqi and Shiyan also appear on PDF pages 5 and 40 of volume I."},{"from":"archive-2017-09-04","to":"archive-2026-01-20","type":"related","zh":"同名叙述者","en":"Same name","basis":"两篇都出现“有栖”这个名字。是否为同一人物留给读者判断。","details":"Both use the name Youqi. Their identity is left open."},{"from":"archive-2017-08-31","to":"BytheBridge","type":"related","zh":"相同句式","en":"Parallel text","basis":"故事开头与《在桥边》PDF 第 12 页都写到“踏上已经走过无数遍的坡道”。","details":"The story and PDF page 12 of volume I use the same phrase for a familiar slope."},{"from":"StudyThinking1","to":"ExerciseThinking1","type":"related","zh":"同版教材","en":"Same textbook","basis":"两份 PDF 第 10 页分别介绍周期函数和最小正周期习题。","details":"Page 10 of each PDF pairs periodic functions with a problem on least periods."},{"from":"StudyThinking3","to":"StudyThinking2","type":"related","zh":"傅里叶变换","en":"Fourier methods","basis":"线代笔记第 4 页提到的傅里叶变换，在数学物理笔记第 3 页给出定义。","details":"The transform named on page 4 of the algebra notes is defined on page 3 of the physics notes."},{"from":"boltzman","to":"StudyThinking3","type":"related","zh":"最小二乘法","en":"Least squares","basis":"译文第 5 页借最小二乘法作类比，线代笔记第 4 页提到用它求最佳解。","details":"The analogy on page 5 of the translation and page 4 of the algebra notes both involve least squares."},{"from":"StudyThinking1","to":"StudyThinking3","type":"related","zh":"数学基础","en":"Foundations","basis":"从函数转到线性映射，换一个角度看输入与输出。","details":"A suggested path from functions to linear maps."},{"from":"StudyThinking2","to":"ExerciseThinking2","type":"related","zh":"傅里叶变换","en":"Fourier methods","basis":"两本不同教材。笔记第 3–4 页的方法可对照习题第 16–17 页。","details":"Different books. Compare the notes on pages 3–4 with the exercises on pages 16–17."},{"from":"boltzman","to":"StudyThinking2","type":"related","zh":"偏微分方程","en":"PDEs","basis":"译文第 1–2 页与笔记第 7 页都涉及偏微分方程，研究的问题不同。","details":"The paper and the notes apply partial differential equations to different problems."},{"from":"StudyThinking3","to":"ExerciseThinking3","type":"related","zh":"矩阵运算","en":"Matrices","basis":"对照线代笔记第 4–6 页与深度学习习题第 7–8 页的矩阵运算。","details":"Compare notes on pages 4–6 with matrix operations on pages 7–8 of the exercises."},{"from":"note-python","to":"archive-2024-10-26","type":"source","zh":"原文链接","en":"In the text","basis":"笔记开头的“简明介绍”指向这篇文章。","details":"The introductory link in the Python notes points to this essay."},{"from":"note-pytorch","to":"archive-2024-10-26","type":"source","zh":"原文链接","en":"In the text","basis":"笔记开头的“简明介绍”指向这篇文章。","details":"The introductory link in the PyTorch notes points to this essay."},{"from":"archive-2024-10-26","to":"ExerciseThinking3","type":"related","zh":"回归实践","en":"Regression","basis":"从导读里的回归概念读到习题第 15 页的线性回归网络。","details":"From regression in the essay to a linear regression network on PDF page 15."},{"from":"note-pytorch","to":"ExerciseThinking3","type":"related","zh":"配套环境","en":"Setup","basis":"笔记链接到《动手学深度学习》，习题第 4 页用到 d2l 与 torch。","details":"The notes link to the textbook. The exercises use d2l and torch on page 4."},{"from":"note-python","to":"note-pytorch","type":"related","zh":"环境准备","en":"Setup","basis":"两篇分别记录 Python 和 PyTorch 的环境配置。","details":"The two notes cover setup for Python and PyTorch."}],"routes":[{"zh":"追忆似水年华","en":"In Search of Lost Time","type":"按扉页卷次","order":"Volume order","keys":["BytheBridge","TheBellToweronSwanLake","WithinShenGarden","WhentheWutongBlooms"]},{"zh":"有栖的故事","en":"Stories of Youqi","type":"按发表时间","order":"Publication dates","keys":["archive-2017-08-31","archive-2017-09-04","archive-2026-01-20"]},{"zh":"从函数到方程","en":"Functions to equations","type":"建议顺序","order":"Suggested order","keys":["StudyThinking1","ExerciseThinking1","StudyThinking2","ExerciseThinking2"]},{"zh":"从入门到实践","en":"Learning by doing","type":"建议顺序","order":"Suggested order","keys":["archive-2024-10-26","note-python","note-pytorch","ExerciseThinking3"]}]};
// All views use the same directed edges. Reverse links are derived, never duplicated.
const gardenIndex=(()=>{
 const {nodes,edges,routes}=atlasData
 const groups={lit:['文学','Literature'],math:['数学','Math'],physics:['物理','Physics'],ml:['机器学习','Machine learning']}
 const stages=['seed','sprout','tree']
 const lookup=new Map(nodes.map(n=>{
  const p=bySlug(n.key)||volumes.find(v=>v.key===n.key)
  if(p.slug)p.stage=n.stage
  return [n.key,{...n,p}]
 }))
 const get=k=>lookup.get(k),all=[...lookup.values()]
 const label=n=>t(n.zh,n.en)
 const title=n=>n.p.slug?n.p.title:t(n.p.short,n.p.kind==='fiction'?n.p.aliases[2]:n.p.kind==='paper'?n.p.title:n.en)
 const kind=n=>({
  notes:t('读书笔记','Notes'),exercises:t('习题解','Exercises'),paper:t('论文译文','Translation'),
  fiction:t(n.p.aliases[0],'Vol. '+(routes[0].keys.indexOf(n.key)+1))
 }[n.p.kind]|| (n.p.note?t('读书笔记','Notes'):category(n.p.category)))
 const meta=n=>[kind(n),n.p.slug?n.p.date:'PDF · '+n.p.pageCount+t(' 页',' pp.')].join(' · ')
 const addr=n=>n.p.url?`href="${esc(n.p.url)}" target="_blank" rel="noopener noreferrer"`:`href="${esc(href(n.p))}"`
 const links=(key,reverse)=>edges.filter(e=>(reverse?e.to:e.from)===key)
 const relation=(e,reverse)=>reverse&&e.type==='order'?t('上一卷','Previous volume'):label(e)
 const cite=(e,reverse)=>`<small class="g-reason">${esc(relation(e,reverse))}</small>`
 function references(n,article=false){
  return [false,true].map(reverse=>{
   const list=links(n.key,reverse)
   if(!list.length)return ''
   return `<div class="g-links"><h3>${reverse?t('反向链接','Backlinks'):t('指向','Links to')} <i>${list.length}</i></h3>${list.map(e=>{
    const dest=get(reverse?e.from:e.to)
    const attrs=article?addr(dest):`data-pick="${dest.key}"`
    const tag=article?'a':'button'
    return `<${tag} ${attrs} class="g-rel" data-group="${dest.group}" title="${esc(t(e.basis,e.details))}"><span>${reverse?'↙':'↗'}</span><b>${esc(article?title(dest):label(dest))}${article&&dest.p.url?' · PDF':''}</b>${cite(e,reverse)}</${tag}>`
   }).join('')}</div>`
  }).join('')
 }
 function flower(n){
  const seed=n.stage==='seed',open=n.stage==='tree'
  const petals=Array.from({length:open?9:seed?3:5},(_,i)=>{
   const a=seed?i*37-37:i*(open?40:72)+9
   return `<g transform="rotate(${a})"><path d="M0 1 C-4 -2 -10 -12 -4 -15 Q-1 -18 0 -15 Q3 -18 5 -14 C9 -9 4 -2 0 1Z" opacity="${i%2?.84:.68}"/><path d="M0 0 Q-2 -7 0 -13 M-1 -5 L3 -11" fill="none" stroke="var(--paper)" stroke-width=".62" opacity=".52"/></g>`
  }).join('')
  return `<svg class="g-flower" viewBox="-23 -23 46 46" fill="currentColor" aria-hidden="true">${seed?'<path d="M0 9 Q-1 2 -13 -2 Q-12 10 0 9 M0 12 Q1 1 12 1 Q10 11 0 12 M-1 15 H1 V3 H-1Z" fill="var(--green)"/>':''}${petals}<circle r="4.6" fill="var(--paper)"/><circle r="3" fill="var(--gold)"/>${open?Array.from({length:7},(_,i)=>'<circle cy="-6.5" r=".95" transform="rotate('+i*51.43+')" fill="var(--paper)"/>').join(''):''}</svg>`
 }
 const graphIcon=`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="6" r="3"/><circle cx="17" cy="9" r="2.7"/><circle cx="10" cy="17" r="2.6"/><path d="m9 7 5.3 1.4m-2.6 6.7 3.5-4M7 9l2 5"/></svg>`
 const listIcon=`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 5h2m3 0h13M2 11h2m3 0h13M2 17h2m3 0h13"/></svg>`
 function article(p){
  const n=get(p.slug)
  if(!n)return ''
  return `<div class="g-article"><div class="g-row"><h2>${t('知识花园','Knowledge garden')}</h2><a href="#/garden/${n.key}">${graphIcon} ${t('查看局部图谱','Local map')}</a></div><div class="g-columns">${references(n,true)}</div></div>`
 }
 function compactView(el){
  el.innerHTML=`<div class="g-entries">${Object.entries(groups).map(([group,text])=>{
   const cards=all.filter(n=>n.group===group)
   return `<div data-group="${group}"><a href="#/garden/?group=${group}">${flower(cards.find(n=>n.stage!=='seed'))}${t(...text)} <i>${cards.length}</i></a>${cards.slice(0,3).map(n=>`<a href="#/garden/${n.key}">${esc(label(n))}</a>`).join('')}</div>`
  }).join('')}</div>`
 }
 // Line art in the two margins of the full map.
 function sprig(){
  const blades=[[6,138,20,.85],[14,116,99,.75],[21,93,14,1],[35,74,103,.92],[50,55,18,.86],[67,43,103,.7],[87,32,38,.83],[102,26,89,.65]]
  return `<svg class="g-sprig" viewBox="0 0 150 160" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M0 160Q25 44 102 26Q130 19 137 3M21 96Q45 52 82 75M44 62Q65 36 52 9"/><g fill="currentColor">${blades.map(([x,y,a,s])=>`<g transform="translate(${x} ${y}) rotate(${a-30}) scale(${s})"><path fill-opacity=".16" d="M0 0Q-17 -17 -1 -41 Q13 -22 0 0Z"/><path fill="none" stroke-width=".7" d="M0 0 Q-3 -23 -1 -38 M-2 -11l-5 -11 M-2 -18l6 -9"/></g>`).join('')}<circle cx="82" cy="75" r="3"/><circle cx="52" cy="9" r="2.7"/><circle cx="137" cy="3" r="2.6"/></g></svg>`
 }
 function panel(n,local){
  const pic=n.p.cover||({math:'autumn',physics:'summer',ml:'spring'})[n.group]
  return `<section class="g-card" data-group="${n.group}" data-detail="${n.key}">
   <div class="g-art">${img(pic,'')}</div>
   <div class="g-copy"><div class="g-row g-facts"><span>${t(...groups[n.group])} · ${meta(n)}</span><span>${flower(n)}${stageName(n.stage)}</span></div>
   <h2>${esc(title(n))}</h2><p>${esc(t(n.about,n.description))}</p>
   <div class="g-actions"><a ${addr(n)}>${n.p.url?t('打开 PDF ↗','Open PDF ↗'):t('阅读原文 →','Read →')}</a>
   <button data-g="focus">${graphIcon}${local?t('返回全图','Full map'):t('局部图谱','Local map')}</button></div>
   ${references(n)}
   <details class="g-notes"><summary>${t('查看关联依据','Why these links?')}</summary>${[false,true].flatMap(rev=>links(n.key,rev).map(e=>`<p><b>${esc(label(get(rev?e.from:e.to)))}</b>　${t(e.basis,e.details)}</p>`)).join('')}</details>
   </div></section>`
 }
 function help(){
  const words=[
   ['花色代表分类，花形代表当前收录版本的成长状态。','Colour shows the subject. Flower shapes describe the edition on the shelf.'],
   ['有序言或框架','Preface or outline'],['已有正文，部分章节待续','Partly written'],['可独立阅读的文章或笔记','Standalone writing or notes'],
   ['虚线是按人物、文字或主题整理的延伸阅读。实线表示卷次或原文链接。选中后，箭头指向关联的下一项，反向链接列出指向这里的内容。','Dashed lines suggest related reading. Solid lines show volume order or original hyperlinks. Arrows on selected links point to their destinations.'],
   ['点花查看详情和关联依据。局部图谱只保留所选内容和直接关联项，选择相邻的花可以继续探索。','Select a flower to see its links and evidence. Local maps show one item and its neighbours. Select a neighbour to move on.']
  ]
  return `<h2>${t('如何读这张图','Reading the map')}</h2><p>${t(...words[0])}</p>${stages.map((stage,i)=>`<div data-group="lit">${flower({stage})}${stageName(stage)} · ${t(...words[i+1])}</div>`).join('')}<p>${t(...words[4])}</p><p>${t(...words[5])}</p>`
 }
 function mount(el,posts,options){
  if(options.compact){compactView(el);return}
  const urlKey=location.hash.split('/')[2]||''
  let local=lookup.has(urlKey),chosen=local?urlKey:'BytheBridge'
  let group=new URLSearchParams(urlKey.startsWith('?')?urlKey:'').get('group')||''
  if(!Object.hasOwn(groups,group))group=''
  let list=false,stage='',query='',route=0,scale=1,dx=0,dy=0,drag=null
  const mobile=matchMedia('(max-width:960px)')
  const abort=new AbortController(),listen=(target,event,func)=>target.addEventListener(event,func,{signal:abort.signal})
  const msg=t('搜索花园内的标题、主题和人物','Search titles, topics and characters')
  const groupLabel=g=>g?t(...groups[g]):t('全部','All')
  el.innerHTML=`<div class="g-top g-row"><div><h1>${t('知识花园','Knowledge garden')}</h1><i lang="fr">Le Jardin des savoirs</i></div>
   <div class="g-views"><button data-g="map">${graphIcon}${t('图谱','Map')}</button><button data-g="list">${listIcon}${t('列表','List')}</button>
   <button data-g="help" aria-label="${t('图谱说明','Map guide')}" title="${t('图谱说明','Map guide')}">?</button></div></div>
   <div class="g-row g-toolbar"><div class="g-groups">${['',...Object.keys(groups)].map(g=>`<button data-filter="${g}" data-group="${g}">${g?'<u></u>':''}${groupLabel(g)} <i>${all.filter(n=>!g||n.group===g).length}</i></button>`).join('')}</div>
   <div class="g-fields"><select aria-label="${t('成长状态','Growth stage')}"><option value="">${t('全部状态','All stages')}</option>${stages.map(s=>`<option value="${s}">${stageName(s)}</option>`).join('')}</select><label>${ic('search',17)}<input type="search" placeholder="${t('搜索节点','Search garden')}" aria-label="${msg}" autocomplete="off"></label></div></div>
   <div class="g-context" hidden></div>
   <div class="g-board"><div class="g-field"></div><aside class="g-detail" aria-live="polite"></aside></div>
   <div class="g-row g-caption"><span role="status"></span><button data-g="help">${stages.map(stage=>`<span>${flower({stage})}${stageName(stage)}</span>`).join('')}</button></div>
   <section class="g-routes"><div class="g-row"><div><h2>${t('阅读路线','Reading paths')}</h2><i lang="fr">Itinéraires</i></div>
    <div class="g-tabs">${routes.map((r,i)=>`<button data-route="${i}">${label(r)}</button>`).join('')}</div></div><div class="g-steps"></div></section>`
  const find=s=>$(s,el),field=find('.g-field'),detail=find('.g-detail'),input=find('input'),select=find('select')
  let visible=[],lines=[]
  function steps(){
   const r=routes[route]
   for(const b of $$('[data-route]',el))b.setAttribute('aria-pressed',+b.dataset.route===route)
   find('.g-steps').innerHTML=`<span>${t(r.type,r.order)}</span>${r.keys.map((k,i)=>{
    const n=get(k)
    return `<a ${addr(n)} data-group="${n.group}" title="${esc(title(n))}"><i>0${i+1}</i> ${label(n)} ${n.p.url?'↗':''}</a>`
   }).join('')}`
  }
  function filter(){
   const norm=s=>s.toLowerCase().replace(/[\s·_-]+/g,'')
   const needle=norm(query)
   visible=all.filter(n=>(!group||group===n.group)&&(!stage||stage===n.stage)&&(!needle||
    [n.zh,n.en,n.p.title,n.p.short,n.about,n.description,...groups[n.group],...(n.p.tags||[]),...n.p.aliases||[]].some(v=>v&&norm(v).includes(needle))))
   if(local){
    const adjacent=edges.filter(e=>[e.from,e.to].includes(chosen)).flatMap(e=>[e.from,e.to])
    visible=[get(chosen),...visible.filter(n=>chosen!==n.key&&adjacent.includes(n.key))]
   }
   if(!visible.some(n=>n.key===chosen))chosen=visible[0]?.key
   const keys=new Set(visible.map(n=>n.key))
   lines=edges.filter(e=>keys.has(e.from)&&keys.has(e.to)&&(!local||[e.from,e.to].includes(chosen)))
  }
  function positions(){
   const tall=field.clientWidth<565, size=visible.length
   if(size===all.length)return visible.map(n=>n.xy.slice(tall?2:0,tall?4:2))
   // Keep the sequence of volumes on one branch when the literature shelf is isolated.
   if(size===8&&visible.every(n=>n.group==='lit')){
    return tall?[[34,38],[17,16],[48,8],[82,17],[16,62],[43,80],[67,48],[82,71]]:
     [[37,39],[16,19],[44,10],[75,18],[13,56],[32,78],[65,57],[82,79]]
   }
   if(size===1)return [[50,44]]
   if(size===2)return tall?[[38,29],[62,65]]:[[29,38],[71,54]]
   if(local||size<=8){
    const offset=local?1:0, count=size-offset
    return visible.map((n,i)=>{
     if(local&&i===0)return [50,47]
     const angle=(i-offset)*2*Math.PI/count+(count===2?-.6:-Math.PI/2)
     return [50+Math.cos(angle)*(tall?31:34),45+Math.sin(angle)*32]
    })
   }
   const cols=tall?2:4,rows=Math.ceil(size/cols)
   return visible.map((n,i)=>{
    const row=Math.floor(i/cols),num=Math.min(size-row*cols,cols)
    return [50+(i%cols-(num-1)/2)*(tall?46:24),6+(row+.38)*84/rows+(i%2)*3]
   })
  }
  function graph(){
   const tall=field.clientWidth<565
   field.classList.toggle('g-tall',tall)
   field.classList.toggle('g-small',visible.length<=8)
   field.style.setProperty('--rows',Math.ceil(visible.length/2))
   field.innerHTML=`<div class="g-window">${sprig()}${sprig()}<div class="g-plane"></div>
    <div class="g-scale"><button data-g="less" aria-label="${t('缩小','Zoom out')}">−</button><button data-g="reset" title="${t('恢复原图','Reset zoom')}" aria-label="${t('重置缩放','Reset zoom')}">100%</button><button data-g="more" aria-label="${t('放大','Zoom in')}">+</button></div></div>`
   const pos=positions(),plane=find('.g-plane')
   const w=plane.clientWidth,h=plane.clientHeight
   const points=new Map(visible.map((n,i)=>[n.key,[pos[i][0]*w/100,pos[i][1]*h/100]]))
   plane.innerHTML=`<svg viewBox="0 0 ${w} ${h}" class="g-lines" preserveAspectRatio="none" aria-hidden="true"><defs>
    <marker id="g-tip" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" refX="5" refY="5" orient="auto"><path d="M1 1 L8 5 L1 9 L4 5Z" fill="var(--muted)"/></marker></defs>
    ${lines.map((e,i)=>{
     const [x,y]=points.get(e.from),[a,b]=points.get(e.to)
     const bow=(i%2?1:-1)*.13
     let cx=(x+a)/2+(y-b)*bow,cy=(y+b)/2+(a-x)*bow
     if(visible.length===all.length&&e.from==='note-python'&&e.to==='note-pytorch'){
      cx=tall?w*.72:w*.76;cy=tall?h:1.05*h
     }
     const mx=(x+a+2*cx)/4,my=(y+b+2*cy)/4
     return `<g data-from="${e.from}" data-to="${e.to}" data-group="${get(e.from).group}" class="${e.type}"><path d="M${x} ${y} Q${(x+cx)/2} ${(y+cy)/2} ${mx} ${my} Q${(cx+a)/2} ${(cy+b)/2} ${a} ${b}"/></g>`
    }).join('')}</svg>
    ${visible.map((n,i)=>`<button class="g-node" data-pick="${n.key}" data-group="${n.group}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" title="${esc(title(n))} · ${stageName(n.stage)}" aria-label="${esc(title(n))} · ${kind(n)} · ${stageName(n.stage)}"><span>${flower(n)}</span><b>${esc(label(n))}</b></button>`).join('')}`
   move()
  }
  function mark(){
   for(const b of $$('.g-field [data-pick]',el))b.setAttribute('aria-pressed',b.dataset.pick===chosen)
   for(const path of $$('.g-lines g',el))path.classList.toggle('g-connected',[path.dataset.from,path.dataset.to].includes(chosen))
  }
  function move(){
   const plane=find('.g-plane')
   if(!plane)return
   const clamp=(v,len)=>Math.max(-len,Math.min(len,v))
   dx=clamp(dx,plane.clientWidth*(scale-1)/2)
   dy=clamp(dy,plane.clientHeight*(scale-1)/2)
   plane.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`
   plane.classList.toggle('g-zoomed',scale>1)
   find('[data-g="reset"]').textContent=Math.round(scale*100)+'%'
   find('[data-g="more"]').disabled=scale>=2.5
   find('[data-g="less"]').disabled=scale<=1
  }
  function fields(){
   const extra=!!(group||stage||query)
   const context=find('.g-context')
   context.hidden=!local&&!extra
   context.innerHTML=local?`<span>${graphIcon} ${t('局部图谱','Local map')} · ${esc(label(get(chosen)))}</span><button data-g="clear">← ${t('返回全图','Full map')}</button>`:extra?`<span>${visible.length} ${t('项匹配','results')}</span><button data-g="clear">${t('清除筛选','Clear filters')} ×</button>`:''
   for(const b of $$('[data-filter]',el))b.setAttribute('aria-pressed',b.dataset.filter===group&&!local)
   find('[data-g="list"]').setAttribute('aria-pressed',list)
   find('[data-g="map"]').setAttribute('aria-pressed',!list)
   find('.g-board').classList.toggle('g-empty',!visible.length)
   find('.g-board').classList.toggle('g-list',list)
   find('[role="status"]').textContent=t(`${visible.length} 个节点　·　${lines.length} 条关联`,`${visible.length} nodes　·　${lines.length} links`)
  }
  function draw(){
   filter();fields()
   if(!visible.length){
    detail.innerHTML=''
    field.innerHTML=`<p>${t('没有找到匹配的内容','No matching items')}<button data-g="clear">${t('查看全部','Show all')}</button></p>`
    return
   }
   if(list){
    field.innerHTML=`<div class="g-ledger">${visible.map(n=>`<button data-group="${n.group}" data-pick="${n.key}">${flower(n)}<span>${esc(title(n))}<small>${t(...groups[n.group])} · ${meta(n)}</small></span><span>${stageName(n.stage)}</span>${ic('arrow',16)}</button>`).join('')}</div>`
   }else graph()
   mark()
   detail.innerHTML=mobile.matches?'':panel(get(chosen),local)
   detail.scrollTop=0
  }
  function clear(){
   local=false;query=input.value='';group=stage=select.value=''
   if(location.hash!=='#/garden')history.replaceState(null,'','#/garden')
   scale=1;dx=dy=0
  }
  function showCard(){
   if(!chosen)return
   const n=get(chosen)
   modal(panel(n,local),'g-sheet',title(n))
   dialog.scrollTop=0
   $('.x',dialog)?.focus({preventScroll:true})
  }
  function click(e){
   const b=e.target.closest('button')
   if(!b)return
   const {filter:f,pick:key,g:act,route:i}=b.dataset
   if(i!==undefined){route=Number(i);steps();return}
   if(f!==undefined){
    local=false;group=f;scale=1
    if(location.hash!=='#/garden')history.replaceState(null,'','#/garden')
    draw();return
   }
   if(key&&lookup.has(key)){
    const fromCard=b.classList.contains('g-rel')
    if(!visible.some(n=>n.key===key))clear()
    chosen=key
    if(local){
     history.replaceState(null,'','#/garden/'+chosen)
     scale=1;draw()
    }else{
     mark()
     if(!mobile.matches){detail.innerHTML=panel(get(key),false);detail.scrollTop=0}
    }
    if(mobile.matches)showCard()
    else if(fromCard||local){
     const target=find('.g-field [data-pick="'+chosen+'"]')
     if(fromCard&&list)target.scrollIntoView({block:'nearest'})
     if(fromCard&&!list&&scale>1){scale=1;move()}
     target?.focus({preventScroll:true})
    }
    return
   }
   switch(act){
    case 'help':modal(help(),'g-help',t('图谱说明','Map guide'));dialog.scrollTop=0;return
    case 'map':case 'list':list=act==='list';scale=1;draw();return
    case 'focus':case 'clear':{
     const zoomIn=act==='focus'&&!local
     if(dialog.open)dialog.close()
     clear()
     if(zoomIn){local=true;list=false;history.replaceState(null,'','#/garden/'+chosen)}
     else if(act==='focus')list=false
     draw()
     if(act==='focus'||mobile.matches)el.scrollIntoView({block:'start',behavior:'instant'})
     return
    }
    case 'less':case 'more':case 'reset':{
     const old=scale
     scale=act==='reset'?1:Math.max(1,Math.min(2.5,scale+(act==='more'?.25:-.25)))
     const anchor=find('.g-node[aria-pressed="true"]')
     const plane=find('.g-plane')
     dx-=(anchor.offsetLeft-plane.clientWidth/2)*(scale-old)
     dy-=(anchor.offsetTop-plane.clientHeight/2)*(scale-old)
     move();return
    }
   }
  }
  const update=()=>{
   if(local||location.hash!=='#/garden')history.replaceState(null,'','#/garden')
   stage=select.value;query=input.value.trim();local=false;scale=1;draw()
  }
  listen(input,'input',update);listen(select,'change',update)
  listen(input,'keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&chosen)find('.g-field [data-pick]')?.click()})
  listen(el,'click',click);listen(dialog,'click',e=>{if(dialog.classList.contains('g-sheet'))click(e)})
  listen(field,'pointerdown',e=>{
   if(scale===1||e.target.closest('button')||e.button!==0)return
   drag={x:e.clientX-dx,y:e.clientY-dy,id:e.pointerId}
   field.setPointerCapture(e.pointerId)
  })
  listen(field,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   dx=e.clientX-drag.x;dy=e.clientY-drag.y;move()
  })
  listen(field,'lostpointercapture',()=>{drag=null})
  listen(field,'focusin',e=>{
   const b=e.target.closest('.g-node')
   if(!b||scale===1||!b.matches(':focus-visible'))return
   const plane=find('.g-plane')
   dx=(plane.clientWidth/2-b.offsetLeft)*scale;dy=(plane.clientHeight/2-b.offsetTop)*scale;move()
  })
  steps();draw()
  let width=field.clientWidth,narrow=mobile.matches
  const observer=new ResizeObserver(()=>{
   if(width===field.clientWidth&&narrow===mobile.matches)return
   width=field.clientWidth;narrow=mobile.matches
   if(!mobile.matches&&dialog.open&&dialog.classList.contains('g-sheet'))dialog.close()
   scale=1;draw()
  })
  observer.observe(field)
  return ()=>{abort.abort();observer.disconnect()}
 }
 return {mount,article}
})()
window.mountGarden=gardenIndex.mount
const gardenArticle=gardenIndex.article



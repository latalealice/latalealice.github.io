import {trial} from './web-store.js'
import {icon,art,btn,escape as e,$,$$,dialog,toast} from './icons.js'

export async function showTrial(slug,main,head){
 const post=await trial(slug)
 const target='#drafts'
 head.innerHTML='<h1>试读</h1><div class="actions"><a class="btn" href="'+target+'">返回稿件</a></div>'
 main.innerHTML=post?`<div class="previewpaper"><img class="hero" src="${art(post.cover,true)}" alt="">
 <article><span>仅此浏览器 · ${e(post.category)} · ${post.date}</span>
 <h1>${e(post.title)}</h1><div class="prose">${post.html}</div></article></div>`:'<div class="empty">此浏览器中未找到已确认的试读稿。它可能已撤回。</div>'
}
export function handoff(file){
 dialog(`<h2>发布文件已生成</h2><p>只包含这一篇文章及 ${file.images} 张插图。文件已交给浏览器下载，尚未上传。</p>
 <code class="folder">${e(file.name)}</code>
 <p>用博客仓库的管理账号登录 GitHub，打开上传页，拖入这个文件。核对后再点「Commit changes」确认发布。更新已有文章时，请核对文件名与之前一致，避免重复发布。</p>
 <p>只有仓库有写入权限的账号才能直接发布。试读、撤回或编辑浏览器草稿不会改变线上文章。</p>
 <div class="actions">${btn('close','','完成')}<a class="btn primary" href="https://github.com/latalealice/latalealice.github.io/upload/master/_posts" target="_blank" rel="noopener noreferrer">打开 GitHub 上传页 ${icon('external')}</a></div>`)
}
export function webStats(main,days,posts,change){
 const report=window.aliceReport(days)
 const rows=posts.map(p=>({...p,views:0,total:0,...report.pages.find(r=>r.path===p.canonical)})).sort((a,b)=>b.views-a.views)
 const reads=rows.reduce((sum,p)=>sum+p.views,0)
 const max=Math.max(1,...report.series.map(x=>x.views))
 const chart=report.series.map((s,i)=>`<div class="pair" tabindex="0" aria-label="${s.date}，浏览 ${s.views}"><div class="bar" style="height:${100*s.views/max}%"></div>
 <span>${days<10||i%5===0||i===days-1?s.date.slice(5).replace('-','/'):''}</span><small>${s.date}<br>浏览 ${s.views}</small></div>`).join('')
 main.innerHTML=`<div class="filterbar"><span class="scope"><i></i>本浏览器的阅读记录 · ${report.active?'统计已开启':'统计已关闭'}</span>
 <div class="segments">${[1,7,30].map(n=>`<button data-days="${n}" class="${n===days?'chosen':''}">${n===1?'今天':'近 '+n+' 天'}</button>`).join('')}</div></div>
 <div class="statbox"><div class="totals"><div>浏览量<strong>${report.views}</strong><small>含首页和栏目页</small></div>
 <div>文章阅读<strong>${reads}</strong><small>文章打开次数</small></div>
 <div>读过的文章<strong>${rows.filter(r=>r.views).length}</strong><small>按文章去重</small></div></div>
 <div class="legend"><h2>浏览趋势</h2><i></i>浏览量</div>
 ${report.views?'<div class="plot">'+chart+'</div>':'<div class="zero">尚无记录。可以打开 <a target="_blank" rel="noopener" href="/">博客首页</a> 读一篇文章。</div>'}</div>
 <section class="statbox reads"><div class="read-row"><h2>文章阅读</h2><span>期间</span><span>累计</span></div>
 ${rows.map(p=>`<a class="read-row" href="${e(p.canonical)}" target="_blank" rel="noopener"><div><img src="${e(p.cover)}" alt=""><span>${e(p.title)}</span></div><strong>${p.views}</strong><strong>${p.total}</strong></a>`).join('')}</section>
 <p class="hint">只显示本浏览器的记录，无法从这里推算全站访客数。写作室和试读页不计数。同一页 30 秒内刷新只计一次，日期按北京时间计算。可在博客页脚关闭或清除记录。</p>`
 $$('[data-days]').forEach(b=>b.onclick=()=>change(Number(b.dataset.days)))
}

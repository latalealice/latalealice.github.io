const paths={
 pen:'M15 5l4 4M4 20l4-1L21 6a1.5 1.5 0 0 0 0-2l-1-1a1.5 1.5 0 0 0-2 0L5 16z M13 20h7',
 drafts:'M5 4h15v17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14M8 3v18M11 8h6m-6 4h4',
 comments:'M6 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4zM7 8h10M7 12h7',
 stats:'M3 3v17h18M8 15v-4m5 4V5m5 10V8',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4l6-6m-6 6 6 6',
 external:'M13 4h7v7m0-7L10 14m-1-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 send:'M21 3 3 11l8 3 3 7zM11 14 21 3',plus:'M5 12h14M12 5v14',
 search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l5 5',check:'m4 12 5 5L20 6',
 close:'m5 5 14 14M19 5 5 19',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',chevron:'M6 9l6 6 6-6',reply:'M9 5 3 11l6 6m-6-6h10q7 0 7 8',
 eye:'M2 12Q12-4 22 12 12 28 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 5v6m4-6v6',
 pic:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
 undo:'m8 5-5 5 5 5m-5-5h12a5 5 0 0 1 0 10h-3',redo:'m16 5 5 5-5 5m5-5H9a5 5 0 0 0 0 10h3',
 link:'M10 13a4 4 0 0 1 0-6l3-3a5 5 0 0 1 7 7l-2 2m-4-2a4 4 0 0 1 0 6l-3 3a5 5 0 0 1-7-7l2-2',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',rule:'M4 12h16',menu:'M3 6h18M3 12h18M3 18h18',
 refresh:'M20 5v6h-6M4 19v-6h6M5 9a8 8 0 0 1 15 2M4 13a8 8 0 0 0 15 2',
 phone:'M6 2h12v20H6zM11 19h2',desktop:'M2 4h20v13H2zM12 17v4m-4 0h8',
 save:'M21 7v14H3V3h14zM8 3v6h8V3M7 21v-7h10v7',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 collapse:'M8 3H3v5m18 0V3h-5M3 16v5h5m8 0h5v-5',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
}
export const icon=(name)=>'<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?3.8:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.arrow)+'"/></svg>'
export const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const art=(season,large=false)=>'/alice-classic/paintings/'+season+(large?'-small':'-thumb')+'.webp'
export const readURL=p=>'/studio/#trial/'+p.slug
export {api} from './web-store.js'
export const $=s=>document.querySelector(s)
export const $$=s=>Array.from(document.querySelectorAll(s))
let timer
export function toast(msg){
 const box=$('#notice')
 box.textContent=msg;box.hidden=false;clearTimeout(timer)
 timer=setTimeout(()=>box.hidden=true,3700)
}
export const btn=(act,ic,name,classes='')=>`<button type="button" data-act="${act}" class="btn ${classes}" title="${name}" aria-label="${name}">${ic?icon(ic):''}<span>${name}</span></button>`
export function dialog(body,cls=''){
 const d=$('#overlay')
 d.className=cls
 d.innerHTML=body
 if(!d.open)d.showModal()
 d.scrollTop=0
 return d
}

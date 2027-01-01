(()=>{
const bar=document.getElementById('tool-stats'), kind=bar.dataset.tool,yes=bar.querySelector('[data-yes]'),no=bar.querySelector('[data-no]'),note=bar.querySelector('span')
const code=new URLSearchParams(location.search).get('src')||''
const source=['yt','ig','x','xqr','x8','pm','builder','mail_yt','mail_ig','mail_x','mail_xqr','mail_pm','qa'].includes(code)?code:'other'
const root=new URL('usage-frame.html',document.currentScript.src)

let active=false,ready=false,frame,queue=[],sent=new Set()
function record(action){
 if(!active||sent.has(action))return
 sent.add(action)
 const event={tool:kind,source,action}
 if(ready)frame.contentWindow.postMessage(event,root.origin)
 else queue.push(event)
}
window.addEventListener('message',e=>{
 if(active&&e.origin===root.origin&&e.source===frame.contentWindow&&e.data==='usage-ready'){
 ready=true;queue.forEach(m=>frame.contentWindow.postMessage(m,root.origin));queue=[]
 }
})
function stop(){
 active=ready=false;queue=[];sent.clear();frame?.remove();yes.hidden=no.hidden=true;note.textContent='このページの利用計測はオフです。'
}
yes.onclick=()=>{
 if(active||location.protocol!=='https:'&&location.hostname!=='localhost')return
 active=true;yes.hidden=true;no.textContent='計測を停止';note.textContent='このページの利用計測に同意済みです。'
 frame=document.createElement('iframe');frame.hidden=true;frame.referrerPolicy='no-referrer';frame.title='利用状況の集計';frame.src=root.href;document.body.append(frame)
 record('start')
}
no.onclick=stop
window.addEventListener('pagehide',()=>{if(active)stop()})
const map={book:'workbook',demo:'demo',reveal:'demo',tryok:'example',trybad:'example_error',swap:'demo',flip:'flip',pc:'pc_link'}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,summary')
 if(!b||b.disabled)return
 const selector=map[b.id]
 if(typeof selector==='string')record(selector)
 if(b.closest('#format')&&b.tagName==='SUMMARY'&&!b.parentElement.open)record('diagnose')
 if(b.tagName==='A'){
 const u=new URL(b.href)
 if(u.hostname==='kamon-design.booth.pm')record('shop')
 else if(/(sample\.pdf|two-pages\.pdf|sheet\.png)$/.test(u.pathname))record('sample')
 else if(u.hash==='#format')record('diagnose')
 }
},true)
function watch(id,fn){
 const el=document.getElementById(id)
 if(el)new MutationObserver(()=>{if(active)fn(el)}).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})
}
if(kind==='renovate'){
 watch('msg',el=>{if(el.textContent.startsWith('コピーしました'))record('copy')})
 document.getElementById('card').addEventListener('input',()=>{if(!document.getElementById('copy').disabled)record('manual')})
}else if(kind==='pair'){
 watch('msg',el=>{if(el.textContent.startsWith('コピーしました'))record('copy')})
 document.getElementById('rooms').addEventListener('input',()=>{if(!document.getElementById('copy').disabled)record('manual')})
 document.getElementById('sample').addEventListener('click',()=>record('sample'))
 document.getElementById('check').addEventListener('click',()=>record('diagnose'))
}else if(kind==='cost'){
 watch('msg',el=>{if(el.textContent.startsWith('コピーしました'))record('copy')})
 document.getElementById('card').addEventListener('input',()=>{if(!document.getElementById('copy').disabled)record('manual')})
}else if(kind==='mail'){
 watch('msg',el=>{if(el.textContent.startsWith('コピーしました'))record('copy')})
 let timer
 for(const id of ['est','bill'])document.getElementById(id).addEventListener('input',()=>{
 clearTimeout(timer);if(active)timer=setTimeout(()=>{if(!document.getElementById('copy').disabled&&document.getElementById('mode').textContent==='手入力用')record('manual')},650)
 })
}else if(kind==='sheet'){
 watch('prolink',el=>{if(!el.hidden)record('valid')})
}else if(kind==='photo'){
 const report=document.getElementById('report')
 if(report){
  report.addEventListener('toggle',()=>{if(report.open)record('example')})
  report.addEventListener('input',()=>record('example'))
  report.addEventListener('click',e=>{if(e.target.closest('button'))record('example')})
 }
 watch('finished',el=>{if(!el.hidden)record('preview')})
 watch('noticeStatus',el=>{if(el.textContent.startsWith('コピーしました'))record('copy')})
 watch('status',el=>{if(el.textContent.startsWith('コピーしました'))record('pc_link')})
}
})()
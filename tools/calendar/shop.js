(()=>{
const id=k=>document.getElementById(k), form=document.querySelector('form')
const date=()=>id('month').value.split('-').map(Number)
const days=()=>id('closed').value.trim().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).split(/[、,，\s]+/).filter(Boolean).map(Number)
const labels='日月火水木金土'
function update(){
 const valid=!id('download').disabled
 id('added').textContent=''
 id('captionCopy').disabled=!valid
 id('postPreview').hidden=!valid
 id('quoteState').replaceChildren()
 id('caption').textContent=''
 if(!valid)return
 const [y,m]=date(),off=[...new Set(days())].sort((a,b)=>a-b)
 const closed=off.map(d=>d+'日（'+labels[new Date(y,m-1,d).getDay()]+'）').join('、')
 id('caption').textContent=['【'+id('shop').value.trim()+'】'+y+'年'+m+'月の営業案内',closed?'休業日　'+closed:'今月は休業日なしで営業します。',id('hours').value.trim()].filter(Boolean).join('\n')
}
function addDay(day){
 const [y,m]=date()
 if(!y||!m||y<2000||y>2100||m<1||m>12){id('added').textContent='対象月を選んでください。';return}
 const max=new Date(y,m,0).getDate(),items=new Set(days())
 if([...items].some(v=>!Number.isInteger(v)||v<1||v>max)){id('added').textContent='休業日の入力をご確認ください。';return}
 const start=items.size
 for(let d=1;d<=max;d++)if(new Date(y,m-1,d).getDay()===day)items.add(d)
 id('closed').value=[...items].sort((a,b)=>a-b).join(', ')
 id('closed').dispatchEvent(new Event('input',{bubbles:true}))
 id('added').textContent=labels[day]+'曜日'+(start===items.size?'は追加済みです。':'を'+(items.size-start)+'日分追加しました。')
}
form.addEventListener('input',update)
for(const b of form.querySelectorAll('[data-day]'))b.onclick=()=>addDay(Number(b.dataset.day))
for(const k of ['clear','reset'])id(k).addEventListener('click',update)
id('captionCopy').onclick=async()=>{
 const value=id('caption').textContent
 if(!value||id('download').disabled)return
 try{await navigator.clipboard.writeText(value);id('state').textContent='投稿文をコピーしました。'}
 catch{id('postPreview').open=true;id('state').textContent='投稿文を選択してコピーしてください。'}
}
const samples=new Map([
 ['cafe',['喫茶 青葉','深緑','10:00 — 18:00','1, 2, 3, 4, 11, 18, 25']],
 ['salon',['美容室 すみれ','えんじ','9:30 — 18:30 ／ 予約制','4, 5, 11, 12, 18, 19, 25, 26']],
 ['bakery',['パンの店 こむぎ','紺','8:00 — 売り切れ次第終了','6, 13, 20, 21, 27']]
])
const selection=samples.get(new URLSearchParams(location.search).get('sample'))
if(selection){
 ;['shop','tone','hours','closed'].forEach((k,j)=>id(k).value=selection[j])
 id('month').value='2027-01'
 form.dispatchEvent(new Event('input'))
 id('demo').textContent='架空の記入例　／　'+selection[0]
}
update()
})()

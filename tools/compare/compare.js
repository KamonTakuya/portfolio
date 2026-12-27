(() => {
const $ = id => document.getElementById(id)
const fields=['ar','af','br','bf'].map($)
const yen=n=>n===null?'確認中':n.toLocaleString('ja-JP')+'円'
function parse(field){
 const v=field.value.trim().normalize('NFKC')
 if(!v)return null
 return /^(?:[0-9]{1,8}|[0-9]{1,2},[0-9]{3},[0-9]{3}|[0-9]{1,3},[0-9]{3})$/.test(v)?Number(v.replaceAll(',','')):NaN
}
function update(demo=false){
 const amounts=fields.map(parse)
 const invalid=amounts.some(Number.isNaN)
 fields.forEach((f,i)=>f.setAttribute('aria-invalid',String(Number.isNaN(amounts[i]))))
 $('error').textContent=invalid?'金額は8桁以内の整数で入力してください。':''
 $('state').textContent=demo?'架空の金額を表示中':'入力した金額で計算中'
 $('msg').textContent=''
 const [ar,af,br,bf]=amounts
 const sum=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)?x+y:null
 const a=sum(ar,af),b=sum(br,bf)
 $('left').textContent=yen(a)
 $('right').textContent=yen(b)
 const missing=a===null||b===null
 const diff=invalid?'入力をご確認ください':missing?'未確認の費用があります':a===b?'月額は同じです':'物件'+(a<b?'A':'B')+'が月'+yen(Math.abs(a-b))+'低くなります'
 $('diff').textContent=diff
 const disabled=invalid||amounts.every(v=>v===null)
 $('copy').disabled=disabled
 const item=(name,x,y,total)=>'物件'+name+'　月額 '+yen(total)+'（家賃 '+yen(x)+'、管理費等 '+yen(y)+'）'
 $('draft').textContent=disabled?'各物件の金額をご確認ください。':['ご内見いただきありがとうございました。家賃と管理費等を合わせた月額をご案内します。',item('A',ar,af,a),item('B',br,bf,b),missing?'確認中の項目があるため、差額は未確定です。':diff+'。','初期費用、更新料、駐車場代などは含んでいません。'].join('\n')
}
fields.forEach(f=>f.addEventListener('input',()=>update()))
$('clear').onclick=()=>{fields.forEach(f=>f.value='');update();fields[0].focus()}
$('reset').onclick=()=>{fields.forEach(f=>f.value=f.defaultValue);update(true)}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('draft').textContent);$('msg').textContent='コピーしました。物件名を差し替えてお使いください。'}
 catch{const range=document.createRange();range.selectNodeContents($('draft'));const s=window.getSelection();s.removeAllRanges();s.addRange(range);$('msg').textContent='選択した文章をコピーしてください。'}
}
$('shareTool').onclick=async()=>{
 const link=document.querySelector('link[rel="canonical"]').href+'?from=share'
 try{await navigator.clipboard.writeText(link);$('shareInfo').textContent='リンクだけをコピーしました。'}
 catch{$('shareInfo').textContent='このリンクをコピーしてください。 '+link}
}
update(true)
})()

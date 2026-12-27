'use strict';
(()=>{
const $=id=>document.getElementById(id),val=id=>$(id).value.trim(),read=id=>val(id)||'未定',form=document.querySelector('form'),tool=document.body.dataset.tool
let result=''
function csv(){
 const s=val('pairs')
 if(!s)throw Error('注文番号と明細番号を入力してください。')
 if(s.length>500000)throw Error('入力が長すぎます。分割してください。')
 const rows=s.split(/\r\n?|\n/)
 if(rows.length>5000)throw Error('一度に照合できるのは5,000行までです。')
 const pairs=new Map(),orders=new Map(),bad=[]
 rows.forEach((row,i)=>{
 const a=row.split(/[,\t]/).map(v=>v.trim())
 if(a.length!==2||a.some(v=>!v||v.includes('"'))){bad.push(i+1);return}
 const key=JSON.stringify(a)
 if(!pairs.has(key))pairs.set(key,[])
 pairs.get(key).push(i+1)
 if(!orders.has(a[0]))orders.set(a[0],new Set())
 orders.get(a[0]).add(a[1])
 })
 if(bad.length)throw Error(bad.slice(0,10).join('、')+'行目'+(bad.length>10?'ほか':'')+'を確認してください。空欄・引用符・3列以上は集計できません。')
 const dup=[...pairs.values()].filter(g=>g.length>1)
 const multi=[...orders.values()].filter(g=>g.size>1)
 return ['読み取り　'+rows.length+'行 ／ 注文番号 '+orders.size+'種類','異なる明細がある注文　'+multi.length+'件','同じ注文番号・明細番号の組　'+dup.length+'組','',dup.length?'原票と照合する行（入力欄の先頭が1行目）':'同じ組み合わせは見当たりません。',...dup.slice(0,40).map(g=>g.slice(0,12).join('・')+'行目'+(g.length>12?' ほか'+(g.length-12)+'行':'')),dup.length>40?'ほか'+(dup.length-40)+'組。表示は先頭40組まで。':'','前後の空白を除き、先頭の0と大文字・小文字を区別します。元の行は削除しません。'].join('\n')
}
function listing(){return ['物件資料の見積もりをお願いします。','① '+read('kind')+' ／ '+read('use'),'② 概要・条件・表示事項　'+read('data'),'③ 掲載素材　'+read('photo'),'④ 会社情報・ロゴ・配色　'+read('brand'),'⑤ Windows 11での編集　'+read('pc'),'','A4片面1物件の想定です。'+(val('photo')==='未準備'?'先に必要な素材を教えてください。':'不足資料と対応可能な日程を教えてください。')].join('\n')}
function sentence(s){return s+(/[。！？!?]$/.test(s)?'':'。')}
function story(){
 const before=val('before').replace(/[。！？!?]+$/,'')
 if(!before||!val('job')||!val('idea'))throw Error('工事内容、工事前の困りごと、工夫を記入してください。')
 return [val('job'),'','工事前の課題は「'+before+'」という点でした。',sentence(val('idea')),val('after')?sentence(val('after')):''].join('\n').trim()
}
function brief(){
 if(!val('industry')||!val('visitor')||!val('facts'))throw Error('業種、お客様、確認できた特徴の3点を入力してください。')
 const goal=val('goal')
 const steps={'予約':'メニュー・料金、所要時間、空き状況の確認方法、アクセス、予約先','見積もり相談':'対応範囲、制作例、費用の目安、相談から納品までの流れ、見積もり窓口','来店':'おすすめ、営業時間と定休日、最寄り駅からの道順、店舗情報','資料請求':'サービスの対象、資料の内容、受け取り方法、請求窓口'}
 if(!goal)throw Error('目的を選んでください。')
 return ['「'+val('industry')+'」の日本語の1ページサイトを設計してください。','対象は'+val('visitor')+'。主な目的は'+goal+'です。','','① 最初の画面で提供内容を一文で伝え、「'+goal+'」へのボタンを配置。','② 続けて、'+steps[goal]+'の順に構成。','③ 使用できる情報　'+val('facts'),'④ 配色・写真の希望　'+(val('mood')||'文字と背景のコントラストを確保'),'⑤ 幅375pxとPCの両方を想定。リンク先や料金が不明な箇所は「要確認」とし、架空の実績・口コミ・割引・予約先は作らない。','','まず各見出しと本文案、素材の不足一覧を出してください。'].join('\n')
}
function calendar(){
 const can=$('art'),ctx=can.getContext('2d');ctx.clearRect(0,0,1080,1350);can.hidden=true;can.style.display='none'
 const title=val('shop'),month=val('month'),txt=val('closed').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
 if(!title||!/^20\d\d-(0[1-9]|1[0-2])$|^2100-(0[1-9]|1[0-2])$/.test(month))throw Error('店名と対象月（2000〜2100年）を指定してください。')
 const [y,m]=month.split('-').map(Number),days=new Date(y,m,0).getDate(),offset=(new Date(y,m-1,1).getDay()+6)%7
 const list=txt?txt.split(/[、,，\s]+/):[]
 if(list.some(v=>!/^\d{1,2}$/.test(v)||+v<1||+v>days))throw Error('この月の休業日は1〜'+days+'の日付で入力してください。')
 const off=new Set(list.map(Number)),color=({'深緑':'#134d40','紺':'#17395f','えんじ':'#75293b'})[val('tone')]||'#134d40'
 const paper='#faf7ef'
 ctx.fillStyle=paper;ctx.fillRect(0,0,1080,1350)
 function t(str,x,b,size,c,bold=true,align='center',max=910){ctx.textAlign=align;ctx.fillStyle=c;ctx.font=(bold?'bold ':'')+size+'px "Yu Gothic","Meiryo",sans-serif';ctx.fillText(str,x,b,max)}
 ctx.fillStyle=color;ctx.fillRect(0,0,1080,300)
 t(title,74,94,47,paper,true,'left',925)
 t(String(m).padStart(2,'0'),68,249,145,paper,true,'left')
 t(y+' 年　営業カレンダー',998,234,45,paper,true,'right',620)
 const cell=136,start=132
 ;[...'月火水木金土日'].forEach((name,i)=>t(name,start+i*cell,390,34,color))
 ctx.fillStyle=color;ctx.fillRect(68,427,944,2)
 for(let day=1;day<=days;day++){const p=day-1+offset,x=start+(p%7)*cell,b=(511+(6-Math.ceil((offset+days)/7))*55)+Math.floor(p/7)*110
 if(off.has(day)){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,b-16,46,0,Math.PI*2);ctx.fill()}
 t(String(day),x,b,43,off.has(day)?paper:color,true)}
 ctx.fillStyle=color;ctx.fillRect(68,1132,944,2)
 t('●  休業日',540,1206,34,color);t(val('hours'),540,1285,36,color,false)
 can.hidden=false;can.style.display='block'
 return month+'　休業日　'+([...off].sort((a,b)=>a-b).map(i=>i+'日').join('・')||'なし')
}
function run(){
 if($('quoteState'))$('quoteState').textContent=''
 $('state').textContent='';result=''
 try{result=({csv,listing,'case':story,brief,calendar})[tool]();$('output').textContent=result
 if(tool==='case')$('state').textContent=[val('permit')!=='確認済み'?'掲載前に写真・文章の許可を確認してください。':'',val('after')?'':'施工後の変化を確認すると、具体的な事例になります。'].filter(Boolean).join(' ')
 }catch(err){$('output').textContent=err.message}
 $('copy').disabled=!result;if($('download'))$('download').disabled=!result
}
form.onsubmit=e=>e.preventDefault()
form.oninput=()=>{$('demo').textContent='入力内容を反映中';run()}
$('clear').onclick=()=>{for(const el of form.elements){if(el.tagName==='SELECT'){el.selectedIndex=0}else el.value=''}$('demo').textContent='ご自身の情報を入力してください';run();form.elements[0].focus()}
$('reset').onclick=()=>{form.reset();$('demo').textContent='架空の記入例を表示中';run()}
$('copy').onclick=async()=>{
 if(!result)return
 const status=$('quoteState')||$('state')
 let text=tool==='calendar'?['営業日カレンダー12枚の見積もりをお願いします。','店舗名　'+val('shop'),'開始月の例　'+result,'営業時間　'+read('hours'),'希望色　'+read('tone'),'残りの月の休業日と希望納期は別途お伝えします。'].join('\n'):result
 try{await navigator.clipboard.writeText(text);status.textContent='コピーしました。'+(tool==='case'&&val('permit')!=='確認済み'?' 掲載前に許可をご確認ください。':'')}catch{const area=document.createElement('textarea');area.readOnly=true;area.value=text;area.setAttribute('aria-label','コピーする文面');status.textContent='以下を選択してコピーしてください。';status.append(area);area.select()}
}
if($('download'))$('download').onclick=()=>{if(!result)return;const a=document.createElement('a');a.download='calendar-'+val('month')+'.png';a.href=$('art').toDataURL('image/png');a.click()}
run()
})()

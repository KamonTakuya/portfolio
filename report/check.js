'use strict';
(()=>{
const $=id=>document.getElementById(id),stop=m=>{throw Error(m)},norm=v=>String(v??'').normalize('NFKC').trim(),short=(s,n=32)=>s.length>n?s.slice(0,n)+'…':s;



const dec=(buf,enc)=>new TextDecoder(enc,{fatal:true}).decode(buf);
function csv(buf,enc='auto'){
 let s;
 if(enc==='auto'){try{s=dec(buf,'utf-8');enc='UTF-8'}catch{s=dec(buf,'shift_jis');enc='Shift_JIS'}}
 else s=dec(buf,enc);
 if(s.includes('\0'))stop('UTF-8またはShift_JISで保存してください。');
 const rows=[];let row=[],v='',quote=false,done=false;
 function field(){row.push(v);v='';done=false;if(row.length>80)stop('列数が80を超えています。')}
 function end(){field();rows.push(row);row=[];if(rows.length>5100)stop('空行を含め5,100行以内にしてください。')}
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quote){if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else{quote=false;done=true}}else v+=c}
  else if(c===',')field();
  else if(c==='\n'||c==='\r'){end();if(c==='\r'&&s[i+1]==='\n')i++}
  else if(c==='"'&&!v&&!done)quote=true;
  else if(c==='"'||done)stop('CSVの引用符に誤りがあります（レコード '+(rows.length+1)+'）。');
  else v+=c;
  if(v.length>4096)stop('長すぎるセルがあります。必要な列だけにしてください。');
 }
 if(quote)stop('CSVの引用符が閉じていません。');
 if(v||row.length||done)end();
 return {rows,enc}
}
function workbook(buf){
 const nodes=(e,t)=>Array.from(e.getElementsByTagNameNS('*',t)),first=(e,t)=>e.getElementsByTagNameNS('*',t)[0];
 let size=0;
 const files=fflate.unzipSync(buf,{filter:e=>{
  if(!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|styles\.xml|worksheets\/sheet\d+\.xml)$/.test(e.name))return false;
  size+=e.originalSize;if(size>18000000||e.originalSize>12000000)stop('展開後のデータが大きすぎます。CSVに変換してください。');return true;
 }});
 const read=name=>{
  if(!files[name])stop('標準的なxlsxではありません。CSVに変換してください。');
  const str=dec(files[name],'utf-8');
  if(/<!DOCTYPE|<!ENTITY/i.test(str))stop('対応外のXML形式です。');
  const xml=new DOMParser().parseFromString(str,'application/xml');
  if(first(xml,'parsererror'))stop('シートの内容が読み取れません。');
  return xml
 };
 let is1904=/^(1|true)$/i.test(first(read('xl/workbook.xml'),'workbookPr')?.getAttribute('date1904')||'');let rel=new Map(nodes(read('xl/_rels/workbook.xml.rels'),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
 const tabs=nodes(read('xl/workbook.xml'),'sheet').filter(n=>!['hidden','veryHidden'].includes(n.getAttribute('state'))).map(n=>({name:n.getAttribute('name'),path:(rel.get(n.getAttribute('r:id'))||'').replace(/^\/?xl\//,'')}));
 if(!tabs.length)stop('表示中のシートがありません。');
 const txt=e=>nodes(e,'t').map(t=>t.textContent).join(''), shared=files['xl/sharedStrings.xml']?nodes(read('xl/sharedStrings.xml'),'si').map(txt):[];
 const styles=files['xl/styles.xml']?read('xl/styles.xml'):null;
 const formats=styles?new Map(nodes(styles,'numFmt').map(n=>[n.getAttribute('numFmtId'),n.getAttribute('formatCode')])):new Map();
 const xf=styles?Array.from(first(styles,'cellXfs')?.children||[]).map(n=>n.getAttribute('numFmtId')||'0'):[];
 function sheet(i){
  const xml=read('xl/'+tabs[i].path),rows=[],bad=new Set();
  for(const r of nodes(xml,'row')){
   let j=Number(r.getAttribute('r'))-1, row=[];
   if(j<0||j>=5100||!Number.isInteger(j))stop('行番号が範囲外です。余分な書式を削除するかCSVで保存してください。');
   for(const c of nodes(r,'c')){
    const col=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0];if(!col)stop('セル位置が不明です。');
    let k=Array.from(col).reduce((a,x)=>26*a+x.charCodeAt(0)-64,0)-1;
    let t=c.getAttribute('t'),v=first(c,'v')?.textContent??'';
    if(first(c,'f')||t==='e'||t==='d'||t==='b')bad.add(j+','+k);
    else if(t==='s')v=shared[Number(v)]??stop('共有文字列を読み取れません。');
    else if(t==='inlineStr')v=txt(c);
    else if(v&&(!t||t==='n')){
      let fmt=xf[Number(c.getAttribute('s')||0)]||'0',custom=formats.get(fmt)||'';
      if((['14','15','16','17','22','27','28','29','30','31','36','50','51','52','53','54','55','56','57','58'].includes(fmt)||/y.*[md]|d.*[my]/i.test(custom))&&Number.isInteger(+v)&&+v>60&&+v<90000)v=new Date((+v-(is1904?24107:25569))*86400000).toISOString().slice(0,10);else if(/^0{2,16}$/.test(custom)&&/^\d+$/.test(v))v=v.padStart(custom.length,'0');
      else if(!['0','1','2','3','4','5','6','7','8','37','38','39','40','49'].includes(fmt)&&!['#,##0','0'].includes(custom))bad.add(j+','+k);
    }
    if(!v&&!bad.has(j+','+k))continue;
    if(k>=80||v.length>4096)stop('80列・1セル4,096文字までです。');
    row[k]=v;
   }
   rows[j]=row;
  }
  return {rows:Array.from(rows,x=>x||[]),bad}
 }
 return {tabs,sheet}
}


const normal=["オーナーID","オーナー名","物件名","号室","開始日","終了日","閲覧数","問い合わせ数","内見数","申込数"], sample=[normal];
const tidy=v=>String(v??'').trim().replace(/\s+/g,' '),id=v=>norm(tidy(v)),key=(...v)=>JSON.stringify(v);
const alias=[['貸主ID','家主ID','オーナーコード','所有者ID'],['貸主名','所有者名','家主名','オーナー'],['マンション名','建物名','物件'],['号室番号','部屋番号','部屋','部屋No'],['集計開始日','報告開始日'],['集計終了日','報告終了日'],['閲覧','PV','PV数','表示回数'],['反響数','問合せ数','問合数','問い合わせ','お問合せ数'],['内見','内覧数','内見件数'],['申込み数','申込件数','申込','申し込み数']].map((a,i)=>a.concat(normal[i],sample[0][i]).map(x=>id(x).toLowerCase()));
function date(s){
 let m=id(s).match(/^(\d{4})[\/.-](\d\d?)[\/.-](\d\d?)$/);if(!m)return;
 let d=new Date(Date.UTC(+m[1],m[2]-1,+m[3]));if(d.getUTCFullYear()>=1901&&d.getUTCFullYear()<=2145&&d.getUTCMonth()+1===+m[2]&&d.getUTCDate()===+m[3])return d.toISOString().slice(0,10)
}
function build(rows,cols,bad=new Set(),start=0){
 if(cols.length!==10||cols.includes(-1)||new Set(cols).size!==10)stop('10項目すべてに別の列を指定してください。');
 let os=new Map(),data=[],errors=[],issues=0,missing=0;
 for(let j=start;j<rows.length;j++){
  let row=rows[j];if(!Array.isArray(row))stop('行の形式を確認してください。');
  if(!row.some(v=>tidy(v))&&!cols.some(k=>bad.has(j+','+k)))continue;
  if(data.length>=5000)stop('明細は5,000行以内にしてください。');
  try{
   let r=cols.map((k,i)=>{
    if(bad.has(j+','+k))stop(normal[i]+' は数式・書式を値に直してください。');
    let v=tidy(row[k]);
    if(i<6&&!v)stop(normal[i]+' が空欄です。');
    if(i<4){
     if(v.length>[32,26,30,12][i]||/[\x00-\x1F\u202a-\u202e\u2066-\u2069]/.test(v))stop(normal[i]+' の文字数か制御文字を確認してください。上限 '+[32,26,30,12][i]+'字');
     return v
    }
    if(i<6)return date(v)||stop(normal[i]+' は実在する日付で入力してください（例 2026-12-01）。');
    if(!v){missing++;return null}
    let n=id(v);if(!/^(\d+|\d{1,3}(,\d{3})+)$/.test(n)||+n.replaceAll(',','')>9999999)stop(normal[i]+' は0～9,999,999の整数です。');return +n.replaceAll(',','')
   });
   let [oid,oname,building,room,startDate,end]=r;if(startDate>end)stop('開始日が終了日より後です。');
   let o=os.get(oid);if(!o){o={oid,oname,periods:new Map()};os.set(oid,o)}
   if(o.oname!==oname)stop('同じオーナーIDに異なる宛名があります。');
   let pk=startDate+'~'+end,p=o.periods.get(pk);if(!p){p={pk,start:startDate,end,rooms:new Map(),totals:[0,0,0,0]};o.periods.set(pk,p)}
   let rk=key(id(building),id(room));if(p.rooms.has(rk))stop('同じ宛先・期間・物件・号室が重複しています。');
   p.rooms.set(rk,r);p.totals=p.totals.map((v,i)=>v===null||r[6+i]===null?null:v+r[6+i]);data.push(r)
  }catch(e){issues++;if(errors.length<4)errors.push((j+1)+'行目　'+e.message)}
 }
 if(issues)stop('修正が必要な行 '+issues+'件\n'+errors.join('\n'));
 if(!data.length)stop('見出しの下に明細がありません。');
 return {os,data,missing}
}

const SAMPLE="オーナーID,オーナー名,物件名,号室,開始日,終了日,閲覧数,問い合わせ数,内見数,申込数\r\nB01,見本不動産,サンプルハイツ,101,2026-12-01,2026-12-07,95,5,2,0\r\nB01,見本不動産,サンプルハイツ,203,2026-12-01,2026-12-07,122,7,4,0\r\nB01,見本不動産,サンプルハイツ,101,2026-12-08,2026-12-14,98,5,2,0\r\nB01,見本不動産,サンプルハイツ,203,2026-12-08,2026-12-14,126,7,1,0\r\n";let seq=0,src,current,cols=[],isTrial=false;
function clearAll(){
 seq++;src=current=null;cols=[];isTrial=false;
 for(const v of ['info','tab','head','map','title','message','count'])$(v).replaceChildren();
 $('file').value='';$('options').hidden=$('result').hidden=$('next').hidden=true;
}
function show(title,msg,ok=false,focus=false){
 $('result').hidden=false;$('next').hidden=!ok;$('title').textContent=title;
 $('result').className=ok?'':'warn';$('message').textContent=msg;
 if(current)$('info').textContent=$('info').textContent.split(' ｜ ')[0]+' ｜ '+title;if(focus)$('result').focus();
}
function issue(e){show('読み取りを確認してください',(/^[ぁ-龯0-9一-龠Ａ-Ｚ]/u.test(e.message)?e.message+'\n':'')+'通常の.xlsx、または値だけにしたCSVでお試しください。')}
function validate(focus=false){
 const indexes=cols.map(x=>Number(x.value)),n=indexes.filter(i=>i>=0).length;
 $('count').textContent='対応する列　'+n+' / 10 項目　（確認・変更）';
 cols.forEach((s,i)=>s.className=(indexes[i]<0||indexes.indexOf(indexes[i])!==i)?'need':'');
 if(n<10){$('mapping').open=true;return show('列を指定してください','未指定　'+normal.filter((_,i)=>indexes[i]<0).join('、')+'\n対応する列がある場合は選択してください。ない場合は記入例に沿って列を追加してください。',false,focus)}
 try{
 let {data,missing}=build(current.rows,indexes,current.bad,+$('head').value+1);
 show((isTrial?'架空例　':'')+'読み込み可能',data.length+'行を確認しました。'+(missing?'実績の空欄は'+missing+'セルです。該当する指標は未集計になります。実績ゼロと判明している場合のみ0を入力してください。':'実績4項目に空欄はありません。')+(isTrial?'\n次は「ファイルを選ぶ」で手元の表を確認できます。':''),true,focus)
 }catch(e){show('修正が必要です',e.message+'\n元の表のコピーを修正し、再度選択してください。',false,focus)}
}
function options(el,pairs){el.replaceChildren(...pairs.map(([v,t])=>new Option(t,v)))}
function mapping(){
 const header=current.rows[+$('head').value]||[];
 const choices=[[-1,'列を選択'],...Array.from(header,(x,i)=>[i,(i+1)+'列目　'+short(tidy(x)||'列名なし')])];
 $('map').replaceChildren();$('mapping').open=false;
 cols=alias.map((g,i)=>{
 let l=document.createElement('label'),s=document.createElement('select');
 options(s,choices);let found=choices.filter(([k])=>k>=0&&g.includes(id(header[k]).toLowerCase()));
 s.value=found.length===1?found[0][0]:-1;s.onchange=()=>validate();l.append(normal[i],s);$('map').append(l);return s
 });
 validate()
}
function setup(){
 current=null;cols=[];$('head').replaceChildren();$('map').replaceChildren();$('count').textContent='';$('run').disabled=true;
 try{
 current=src.tabs?src.sheet(+$('tab').value):src;
 const entries=current.rows.slice(0,100);if(!entries.length)stop('空のシートです。');
 options($('head'),entries.map((row,i)=>[i,(i+1)+'行目　'+short(row.join(' / '),28)]))
 let scores=entries.map(r=>alias.filter(g=>r.some(x=>g.includes(id(x).toLowerCase()))).length)
 $('head').value=scores.indexOf(Math.max(...scores));$('run').disabled=false;mapping()
 }catch(e){issue(e)}
}
async function read(file){
 clearAll();const token=seq;
 try{
 if(file&&!/\.(csv|xlsx)$/i.test(file.name))stop('対象形式は.xlsxと.csvです。');
 if(file&&file.size>5000000)stop('ファイルを5MB以内に分割してください。');
 $('info').textContent='確認中…';
 const buf=file?new Uint8Array(await file.arrayBuffer()):new TextEncoder().encode(SAMPLE);
 if(token!==seq)return;isTrial=!file;
 src=file&&/\.xlsx$/i.test(file.name)?workbook(buf):csv(buf);
 $('options').hidden=false;$('tablabel').hidden=!src.tabs;
 if(src.tabs)options($('tab'),src.tabs.map((t,i)=>[i,t.name]));
 $('info').textContent=(file?'選択したファイル':'架空の記入例')+'　'+(src.tabs?'Excel・'+src.tabs.length+'シート':'CSV・'+src.enc);
 setup();
 }catch(e){$('info').textContent='';issue(e)}
}
$('pick').onclick=()=>$('file').click();$('trial').onclick=()=>read(null);
$('file').onchange=()=>{let f=$('file').files[0];if(f)read(f)};
$('head').onchange=mapping;$('tab').onchange=setup;$('run').onclick=()=>validate(true);
$('reset').onclick=clearAll;window.addEventListener('pagehide',clearAll);


})();
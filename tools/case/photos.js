(()=>{
  const status=document.querySelector('#photoStatus');
  const tiles=Array.from(document.querySelectorAll('.photo-tile'),el=>({
    input:el.querySelector('input'),img:el.querySelector('.photo-local'),demo:el.querySelector('.photo-demo'),
    tag:el.querySelector('span'),version:0
  }));
  const page=document.querySelector('#paperProof'),c=page.getContext('2d');
  const get=id=>document.getElementById(id);
  const controls=get('adjustPair'),pair=document.querySelector('.photo-pair');
  const sides=[...get('sides').querySelectorAll('button')];
  const fields=[get('scalePair'),get('moveY'),get('moveX')];
  let selected=1, movie=false;
  const via=new URLSearchParams(location.search).get('via');
  const channel=({yt2:'youtube',ig2:'instagram',sheet:'field_pdf',field:'field_guide',field_yt:'youtube',field_ig:'instagram',field_x:'x'})[via];
  const movieNote=get('movieNote'), initialNote=movieNote.textContent;
  get('movieTrial').hidden=false;
  const movePC=get('movePC');
  movePC.onclick=async()=>{
    const u=new URL(get('movieOffer').querySelector('a.btn').href);
    u.searchParams.set('utm_medium','copy');
    try{await navigator.clipboard.writeText(u.href);get('copyResult').textContent='コピーしました。ご自身のメモに貼り付けてPCで開けます。'}
    catch{get('copyResult').textContent='このリンクをコピーしてください　'+u.href}
  };
  const fromDemos=new URLSearchParams(location.search).get('via')==='demos';
  const buys=[...document.querySelectorAll('a[href*="/items/9476120"]')].map(el=>[el,el.href]);
  function source(stage){
    for(const [a,original] of buys){
      const u=new URL(original);
      if(['yt2','ig2','field','sheet','field_yt','field_ig','field_x'].includes(via)||movie){
        u.searchParams.set('utm_source',['yt2','ig2','field','sheet','field_yt','field_ig','field_x'].includes(via)?channel:(fromDemos?'demos':'case'));
        u.searchParams.set('utm_medium','referral');
        u.searchParams.set('utm_campaign',['field','sheet','field_yt','field_ig','field_x'].includes(via)?'sekou_sheet':'window31');
        u.searchParams.set('utm_content',(movie?'sample_':'local_')+(stage||'visit')+(a.closest('#movieOffer')?'_offer':a.closest('#proofOffer')?'_proof':'_page'));
      }else if(fromDemos||stage){
        u.searchParams.set('utm_source',fromDemos?'demos':'case');
        u.searchParams.set('utm_campaign','pair_preview');
        u.searchParams.set('utm_content','sekou_'+(stage||'visit')+'_'+(a.closest('#savePair')?'proof':'page'));
      }
      a.href=u.href;
    }
  }
  function crop(t){
    const img=movie?t.demo:t.img;
    const w=img.naturalWidth/(movie?2:1),h=img.naturalHeight;
    if(!w||!h)return;
    const r=Math.min(w/935,h/775)*100/t.zoom;
    const sw=Math.min(w,935*r),sh=Math.min(h,775*r);
    const sx=(w-sw)*(100-t.x)/200,sy=(h-sh)*(100-t.y)/200;
    const base=movie&&t===tiles[1]?w:0;
    Object.assign(img.style,{width:100*img.naturalWidth/sw+'%',height:100*h/sh+'%',left:-100*(base+sx)/sw+'%',top:-100*sy/sh+'%'});
    return {sx,sy,sw,sh,w,h};
  }
  function sync(){
    const ready=movie?tiles.every(t=>t.demo.complete&&t.demo.naturalWidth):tiles.every(t=>!t.img.hidden&&t.img.complete&&t.img.naturalWidth);
    const match=movie&&tiles.every(t=>t.zoom===150&&!t.x&&!t.y);
    get('movieOffer').hidden=!ready;
    const showDemo=movie&&ready;
    get('quickWindow').hidden=!showDemo;
    get('proofOffer').hidden=!showDemo;
    if(showDemo){
      const initial=tiles.every((t,i)=>t.zoom===(i?100:150)&&!t.x&&!t.y);
      get('badPair').setAttribute('aria-pressed',String(initial));
      get('goodPair').setAttribute('aria-pressed',String(match));
      const tip=match?'窓の幅がそろいました。外壁の色を見比べてください。':initial?'右の家が小さく写っています。「改善後」で窓の幅をそろえます。':'手動で調整中です。「改善後」で動画と同じ倍率に戻せます。';
      if(get('quickTip').textContent!==tip)get('quickTip').textContent=tip;
    }
    if(movie){
      const cue=match?'窓の幅がそろいました。下のA4見本で外壁の変化をご覧ください。':'施工後を選び、倍率を150%に。上下・左右は中央のままにします。';
      if(movieNote.textContent!==cue)movieNote.textContent=cue;
    }
    controls.hidden=!ready;
    sides.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===selected));
      tiles[i].img.parentElement.classList.toggle('adjusting',ready&&i===selected);
    });
    if(!ready){source('');pair.classList.remove('guides');get('guide').setAttribute('aria-pressed','false');return}
    const t=tiles[selected], box=crop(t);
    const lock=[false,box.h-box.sh<.001,box.w-box.sw<.001];
    const vals=[t.zoom,t.y,t.x];
    fields.forEach((input,i)=>{
      input.disabled=lock[i];
      const v=lock[i]?0:vals[i];
      input.value=v;
      const label=i===0?v+'%':!v?'中央':(i===1?(v<0?'上':'下'):(v<0?'左':'右'))+Math.abs(v);
      input.nextElementSibling.textContent=label;
      input.setAttribute('aria-valuetext',label);
    });
    get('limits').textContent=lock.includes(true)?'動かせない方向は、先に倍率を上げてください。':'枠の外は切り取られます。補助線は仕上がりに入りません。';
    if(movie){
      get('limits').textContent=match?'窓がそろいました。A4の仕上がりも確認できます。':'左が施工前。右の施工後を150%にすると窓の幅がそろいます。';
      source(match?'matched':'try');return;
    }
    source(tiles.some(t=>t.zoom!==100||t.y||t.x)?'adjusted':'loaded');
  }
  sides.forEach((b,i)=>b.onclick=()=>{selected=i;sync()});
  fields.forEach((field,i)=>field.oninput=()=>{
    const t=tiles[selected];
    t[['zoom','y','x'][i]]=Number(field.value);
    const box=crop(t);
    if(box.w-box.sw<.001)t.x=0;
    if(box.h-box.sh<.001)t.y=0;
    proof();
  });
  get('guide').onclick=()=>get('guide').setAttribute('aria-pressed',String(pair.classList.toggle('guides')));
  get('resetCrop').onclick=()=>{if(movie){startMovie();return}tiles.forEach(t=>Object.assign(t,{zoom:100,x:0,y:0}));proof()};
  function proof(){
    sync();
    const n=tiles.filter(t=>!t.img.hidden).length;
    const hint=['架空の施工例です。上で写真を2枚選ぶと、この紙面に反映されます。','もう1枚選ぶと、両方の写真が紙面に反映されます。','選んだ2枚を表示中です。変化した部分が切れていないかご確認ください。'][n];
    document.querySelector('#paperHint').textContent=movie?'動画の練習用イラストで調整した仕上がりです。':hint;
    document.querySelector('#savePair').hidden=n!==2;
    document.querySelector('#seeExample').hidden=movie||n===2;
    c.fillStyle='white';c.fillRect(0,0,page.width,page.height);
    function text(s,x,y,size,color='#183432',align='left'){
      c.fillStyle=color;c.font='700 '+size+'px "Yu Gothic UI",Meiryo,sans-serif';c.textAlign=align;c.fillText(s,x,y);
    }
    const teal='#006658';
    c.fillStyle=teal;c.fillRect(45,39,7,60);
    text('施工前後の比較',68,56,20,teal);text(n?'施工記録':'外壁の塗り替え',66,99,35);
    text('01   /   01',1005,62,21,'#183432','right');
    c.fillStyle='#dbe5df';for(const y of [124,680]) c.fillRect(45,y,960,2);
    tiles.forEach((t,i)=>{
      const x=i?537.5:45,demo=t.img.hidden,img=demo?t.demo:t.img;
      c.fillStyle=i?teal:'#c68639';c.fillRect(x,154,7,28);
      text((i?'施工後':'施工前')+(demo?'（見本）':''),x+19,177,24);
      text(i?'AFTER':'BEFORE',x+467.5,176,16,teal,'right');
      if(!img.naturalWidth||!img.complete)return;
      if(!demo||movie){
        const {sx,sy,sw,sh}=crop(t);
        c.drawImage(img,sx+(movie?i*img.naturalWidth/2:0),sy,sw,sh,x,202.5,467.5,387.5);
        return;
      }
      const w=img.naturalWidth/2,h=img.naturalHeight;
      const scale=Math.min(w/935,h/775),sw=935*scale,sh=775*scale;
      c.drawImage(img,(demo?i*w:0)+(w-sw)/2,(h-sh)/2,sw,sh,x,202.5,467.5,387.5);
    });
    text(n?'製品版では、ここに工事内容や変更点を記載できます。':'施工メモ例　外壁を明るい色に塗り替え、玄関まわりの木目を引き立てました。',45,632,19);
    text('無料体験　／　レイアウト見本',45,711,16,teal);
    text(n===2?'選択した写真を表示中':'架空の施工例を含みます',1005,711,16,'#765028','right');
  }
  for(const t of tiles){t.demo.addEventListener('load',proof);t.img.addEventListener('load',proof)}
  function clear(t){
    t.version++;
    Object.assign(t,{zoom:100,x:0,y:0});
    t.img.removeAttribute('style');
    t.input.value='';
    if(t.img.hasAttribute('src')) URL.revokeObjectURL(t.img.src);
    t.img.removeAttribute('src');
    t.img.hidden=true;
    t.demo.hidden=false;
    t.tag.textContent='見本';proof();
  }
  function exitMovie(){
    movie=false;
    for(const t of tiles){t.demo.removeAttribute('style');Object.assign(t,{zoom:100,x:0,y:0})}
    get('copyResult').textContent='';
    movieNote.textContent=initialNote;
    get('movieStart').hidden=false;
  }
  function setExample(zoom){
    selected=1;
    tiles.forEach((t,i)=>{t.demo.loading='eager';Object.assign(t,{zoom:i?zoom:150,x:0,y:0})});
    proof();
  }
  get('badPair').onclick=()=>setExample(100);
  get('goodPair').onclick=()=>setExample(150);
  function startMovie(){
    if(tiles.some(t=>!t.img.hidden))return;
    movie=true;setExample(100);
    status.textContent='動画の練習用イラストです。手元の写真も選べます。';
    (get('quickWindow').hidden?pair:get('quickWindow')).scrollIntoView({block:'start'});
  }
  get('movieStart').onclick=startMovie;
  function reset(){
    exitMovie();
    selected=1;tiles.forEach(clear);
    status.textContent='架空の外壁リフォームの見本です。';
  }
  tiles.forEach((t,i)=>t.input.addEventListener('change',async()=>{
    const f=t.input.files[0];
    if(!f)return;
    if(movie)exitMovie();
    get('copyResult').textContent='';
    clear(t);
    const version=t.version;
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15*1024*1024){
      status.textContent='15MB以下のJPEG・PNG・WebPをお選びください。';return;
    }
    const url=URL.createObjectURL(f),test=new Image();
    test.src=url;
    try{await test.decode()}catch{
      URL.revokeObjectURL(url);
      if(t.version===version)status.textContent='読み込めない画像です。別の写真をお試しください。';return;
    }
    if(t.version!==version){URL.revokeObjectURL(url);return}
    get('movieStart').hidden=true;movieNote.textContent='動画の例を試すときは「写真を見本に戻す」を押してください。';
    selected=i;
    t.img.src=url;t.img.hidden=false;t.demo.hidden=true;t.tag.textContent='選択済み';proof();
    status.textContent=tiles.every(x=>!x.img.hidden)?'2枚を表示中。緑の枠の写真を調整できます。':'もう片方は見本です。もう1枚選ぶと比較できます。';
  }));
  document.querySelector('#restorePhotos').addEventListener('click',reset);
  window.addEventListener('pagehide',reset);
  reset();
})();
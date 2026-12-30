(()=>{
  const status=document.querySelector('#photoStatus');
  const tiles=Array.from(document.querySelectorAll('.photo-tile'),el=>({
    input:el.querySelector('input'),img:el.querySelector('.photo-local'),demo:el.querySelector('.photo-demo'),
    tag:el.querySelector('span'),version:0
  }));
  const page=document.querySelector('#paperProof'),c=page.getContext('2d');
  function proof(){
    const n=tiles.filter(t=>!t.img.hidden).length;
    const hint=['架空の施工例です。上で写真を2枚選ぶと、この紙面に反映されます。','もう1枚選ぶと、両方の写真が紙面に反映されます。','選んだ2枚を表示中です。変化した部分が切れていないかご確認ください。'][n];
    document.querySelector('#paperHint').textContent=hint;
    document.querySelector('#savePair').hidden=n!==2;
    document.querySelector('#seeExample').hidden=n===2;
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
      const w=img.naturalWidth/(demo?2:1),h=img.naturalHeight;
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
    t.input.value='';
    if(t.img.hasAttribute('src')) URL.revokeObjectURL(t.img.src);
    t.img.removeAttribute('src');
    t.img.hidden=true;
    t.demo.hidden=false;
    t.tag.textContent='見本';proof();
  }
  function reset(){
    tiles.forEach(clear);
    status.textContent='架空の外壁リフォームの見本です。';
  }
  tiles.forEach(t=>t.input.addEventListener('change',async()=>{
    const f=t.input.files[0];
    if(!f)return;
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
    t.img.src=url;t.img.hidden=false;t.demo.hidden=true;t.tag.textContent='選択済み';proof();
    status.textContent=tiles.every(x=>!x.img.hidden)?'2枚を表示中です。変化が伝わる構図か確認しましょう。':'もう片方は見本です。もう1枚選ぶと比較できます。';
  }));
  document.querySelector('#restorePhotos').addEventListener('click',reset);
  window.addEventListener('pagehide',reset);
  reset();
})();
(()=>{
  const status=document.querySelector('#photoStatus');
  const tiles=Array.from(document.querySelectorAll('.photo-tile'),el=>({
    input:el.querySelector('input'),img:el.querySelector('.photo-local'),demo:el.querySelector('.photo-demo'),
    tag:el.querySelector('span'),version:0
  }));
  function clear(t){
    t.version++;
    t.input.value='';
    if(t.img.hasAttribute('src')) URL.revokeObjectURL(t.img.src);
    t.img.removeAttribute('src');
    t.img.hidden=true;
    t.demo.hidden=false;
    t.tag.textContent='見本';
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
    t.img.src=url;t.img.hidden=false;t.demo.hidden=true;t.tag.textContent='選択済み';
    status.textContent=tiles.every(x=>!x.img.hidden)?'2枚を表示中です。変化が伝わる構図か確認しましょう。':'もう片方は見本です。もう1枚選ぶと比較できます。';
  }));
  document.querySelector('#restorePhotos').addEventListener('click',reset);
  window.addEventListener('pagehide',reset);
  reset();
})();
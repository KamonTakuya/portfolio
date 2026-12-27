(() => {
  const section = document.querySelector('[data-share-tools]')
  if (!section) return
  const share = section.querySelector('[data-share]')
  const copy = section.querySelector('[data-copy]')
  const status = section.querySelector('[role=status]')
  const link = section.querySelector('[data-guide]')
  const data = {title:'営業日カレンダーの無料見本',text:'カフェ・美容室・パン屋の見本から、営業日画像と投稿文が作れます。',url:link.href}
  if (typeof navigator.share === 'function') {
    share.hidden = false
    share.addEventListener('click', async () => {
      status.textContent = ''
      try {await navigator.share({...data})}
      catch(e) {if(e.name!=='AbortError') status.textContent='共有できない場合は「リンクをコピー」をお使いください。'}
    })
  }
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.url)
      status.textContent='見本ページのリンクをコピーしました。'
    } catch {
      status.textContent='「無料見本を開く」を長押しするか右クリックでリンクをコピーできます。'
    }
  })
})()

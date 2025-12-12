// Puzzle loader and UI: supports URL ?id=, sidebar list, solved state and confetti on rewards
(function(){
  const titleEl = document.getElementById('puzzle-title')
  const bodyEl = document.getElementById('puzzle-body')
  const answerInput = document.getElementById('answer')
  const checkBtn = document.getElementById('checkBtn')
  const hintBtn = document.getElementById('hintBtn')
  const feedback = document.getElementById('feedback')
  const rewardModal = document.getElementById('rewardModal')
  const rewardText = document.getElementById('rewardText')
  const closeReward = document.getElementById('closeReward')

  let puzzles = []
  let currentIndex = 0
  let attempts = 0
  const solved = {}
  // highestUnlocked: index of the last unlocked puzzle (initially 0)
  // NOTE: we do NOT persist this to localStorage anymore. Each load starts fresh at puzzle 0.
  let highestUnlocked = 0

  fetch('puzzles/puzzles.json').then(r => r.json()).then(list => {
    if(!Array.isArray(list) || list.length===0) throw new Error('Bulmaca bulunamadı')
    puzzles = list
    renderPuzzleList()
    const params = new URLSearchParams(location.search)
    const id = params.get('id')
    if(id) loadPuzzleById(id)
    else loadPuzzleAt(0)
  }).catch(err => {
    titleEl.textContent = 'Hata'
    bodyEl.textContent = 'Bulmacalar yüklenemedi: ' + (err.message||err)
  })

  function renderPuzzleList(){
    const listEl = document.getElementById('puzzleList')
    if(!listEl) return
    listEl.innerHTML = ''
    puzzles.forEach((p, idx)=>{
      const li = document.createElement('li')
      li.textContent = `${idx+1}. ${p.title}`
      li.dataset.id = p.id
      // locked if index is greater than highestUnlocked
      if(idx > highestUnlocked){
        li.classList.add('locked')
        li.title = 'Bu bulmacayı önceki adımları çözerek açabilirsiniz.'
      } else {
        li.addEventListener('click', ()=> loadPuzzleAt(idx))
      }
      // mark solved
      if(solved[p.id]) li.classList.add('solved')
      listEl.appendChild(li)
    })
  }

  function highlightActive(){
    const items = document.querySelectorAll('#puzzleList li')
    items.forEach(it => it.classList.remove('active'))
    const cur = document.querySelector(`#puzzleList li[data-id="${puzzles[currentIndex].id}"]`)
    if(cur) cur.classList.add('active')
  }

  function loadPuzzleAt(i){
    if(i < 0 || i >= puzzles.length) return
    // prevent skipping ahead
    if(i > highestUnlocked){
      feedback.textContent = 'Bu bulmacaya erişmek için önceki adımları çözmelisiniz.'
      feedback.className = 'feedback error'
      // load the highest unlocked instead
      i = highestUnlocked
    }
    currentIndex = i
    attempts = 0
    const p = puzzles[i]
    renderPuzzle(p)
    answerInput.value = ''
    feedback.textContent = ''
    feedback.className = 'feedback'
    highlightActive()
  }

  function loadPuzzleById(id){
    const i = puzzles.findIndex(x => x.id === id)
    if(i === -1){ console.warn('Next puzzle id bulunamadı:', id); return }
    // Do not allow loading a puzzle ahead of the current unlocked index.
    if(i > highestUnlocked){
      feedback.textContent = 'Bu bulmacaya erişmek için önceki adımları çözmelisiniz. Yeniden başlıyorsunuz.'
      feedback.className = 'feedback error'
      // always start from the first available puzzle (0)
      loadPuzzleAt(highestUnlocked)
      return
    }
    loadPuzzleAt(i)
  }

  function renderPuzzle(p){
    titleEl.textContent = p.title || 'İsimsiz Bulmaca'
    bodyEl.innerHTML = p.bodyHtml || (p.body||'')
  }

  function normalize(s){ return (s||'').toString().trim().toLowerCase() }

  checkBtn.addEventListener('click', ()=>{
    const puzzle = puzzles[currentIndex]
    if(!puzzle) return
    const user = normalize(answerInput.value)
    if(!user){ feedback.textContent = 'Lütfen bir cevap gir.'; feedback.className='feedback error'; return }
    attempts++
    const correct = normalize(puzzle.answer)
    if(user === correct){
      feedback.textContent = 'Doğru!'
      feedback.className = 'feedback success'
      solved[puzzle.id] = true
      // unlock next puzzle (if any)
      if(currentIndex + 1 < puzzles.length){
        // unlock next puzzle in-memory only; do NOT persist across reloads
        highestUnlocked = Math.max(highestUnlocked, currentIndex + 1)
      }
      renderPuzzleList()
      if(puzzle.nextId){
        feedback.textContent = 'Doğru! Bir sonraki teste yönlendiriliyorsun...'
        setTimeout(()=> loadPuzzleById(puzzle.nextId), 900)
        return
      }
      if(puzzle.reward) showReward(puzzle.reward)
    } else {
      feedback.textContent = `Yanlış (${attempts} deneme). Tekrar deneyin.`
      feedback.className = 'feedback error'
    }
  })

  hintBtn.addEventListener('click', ()=>{
    const puzzle = puzzles[currentIndex]
    if(!puzzle) return
    if(puzzle.hint){ feedback.textContent = 'İpucu: ' + puzzle.hint; feedback.className='feedback' }
    else { feedback.textContent = 'Bu bulmaca için ipucu yok.'; feedback.className='feedback' }
  })

  function showReward(reward){
    rewardText.innerHTML = ''
    if(!reward){ rewardText.textContent = 'Ödül içeriği boş.' }
    else if(reward.type === 'text'){ rewardText.textContent = reward.text }
    else if(reward.type === 'link'){ rewardText.innerHTML = `Ödül: <a href="${reward.href}" target="_blank" rel="noopener">${reward.label||'İndir/İncele'}</a>` }
    else { rewardText.textContent = 'Bilinmeyen ödül formatı.' }
    rewardModal.classList.remove('hidden')
    launchConfetti()
  }

  closeReward.addEventListener('click', ()=>{ rewardModal.classList.add('hidden') })

})()

// Basit confetti uygulaması
function launchConfetti(){
  const colors = ['#7b61ff','#ffd166','#06d6a0','#ff6b6b','#4cc9f0']
  const count = 40
  for(let i=0;i<count;i++){
    const el = document.createElement('div')
    el.className = 'confetti-piece'
    el.style.background = colors[Math.floor(Math.random()*colors.length)]
    el.style.left = (50 + (Math.random()-0.5)*60) + '%'
    el.style.top = (10 + Math.random()*80) + '%'
    el.style.transform = `translate(-50%,-50%) rotate(${Math.random()*360}deg)`
    el.style.opacity = '1'
    el.style.width = (6 + Math.random()*12) + 'px'
    el.style.height = (8 + Math.random()*16) + 'px'
    el.style.borderRadius = Math.random()>0.5 ? '2px' : '50%'
    document.body.appendChild(el)
    const dx = (Math.random()-0.5)*200
    const dy = 300 + Math.random()*200
    el.animate([
      { transform: el.style.transform, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random()*720}deg)`, opacity: 0 }
    ], { duration: 1600 + Math.random()*1200, easing: 'cubic-bezier(.2,.7,.2,1)' })
    setTimeout(()=> el.remove(), 3000)
  }
}

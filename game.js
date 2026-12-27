const $ = selector => document.querySelector(selector)
const map = $('#map')
const overlay = $('#overlay')
const panel = $('#panel')
const sound = $('#sound')
const storageKey = 'shon.islands.v1'
let stars = new Set()
let muted = false
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved) {
    stars = new Set(saved.stars.filter(id => Number.isInteger(id) && id >= 0 && id < 12))
    muted = saved.muted === true
  }
} catch {}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({stars:[...stars],muted}))
  } catch {}
}

const player = new Audio()
let promptName = 'more'
let advanceTimer
function stopSpeech() {
  clearTimeout(advanceTimer)
  player.onended = null
  player.pause()
}
function speak(name) {
  stopSpeech()
  if (muted) return
  player.src = 'assets/voice/' + name + '.wav?v=2'
  player.play().catch(()=>{})
}

function updateSound() {
  const waves = muted ? 'M16 9L22 15M22 9L16 15' : 'M16 8Q20 12 16 16M19 5Q26 12 19 19'
  sound.innerHTML = `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9H7L13 4V20L7 15H3Z"/><path d="${waves}"/></svg>`
  sound.setAttribute('aria-label',muted ? 'הפעלת הקול' : 'השתקת הקול')
}
sound.onclick = () => {
  muted = !muted
  updateSound()
  save()
  if (advancing && $('.correct')) {
    if (muted) player.pause()
    return
  }
  speak(promptName)
}
const expand = $('#expand')
if (!document.fullscreenEnabled) expand.hidden = true
expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => expand.setAttribute('aria-label', document.fullscreenElement ? 'יציאה ממסך מלא' : 'מסך מלא')

const star = on => `<svg aria-hidden="true" class="star ${on ? '' : 'empty'}" viewBox="0 0 48 48"><use href="#star"/></svg>`
let level = 0
let topic = 0
let questions = []
let step = 0
let advancing = false
function updateScore() {
  $('#total').textContent = stars.size
  $('#score').setAttribute('aria-label', `${stars.size} כוכבים מתוך 12`)
}
function showMap() {
  promptName = 'more'
  stopSpeech()
  overlay.hidden = true
  panel.replaceChildren()
  map.inert = false
  $('#islands').innerHTML = levels.map(({grade,name,topics},i) => {
    const earned = topics.map((_,j)=>stars.has(i*3+j))
    return `<button class="island level${i}" aria-label="${grade}, ${name}, ${earned.filter(Boolean).length} מתוך 3 כוכבים">
      <span class="label">${grade}</span>
      <span class="rating">${earned.map(star).join('')}</span>
    </button>`
  }).join('')
  document.querySelectorAll('.island').forEach((button,i)=>{
    button.onclick = () => {
      level = i
      showTopics()
    }
  })
}
function showPanel(content) {
  map.inert = true
  overlay.hidden = false
  panel.className = 'level'+level
  panel.innerHTML = `<button id="back" class="round" aria-label="חזרה">×</button>${content}`
  $('#back').onclick = back
  panel.focus({preventScroll:true})
  overlay.scrollTop = 0
}
function back() {
  if ($('#topics')) {
    showMap()
    document.querySelectorAll('.island')[level].focus()
  } else showTopics()
}
function showTopics() {
  const island = levels[level]
  promptName = 'choose'
  showPanel(`<div class="grade">${island.grade}</div>
    <h2>${island.name}</h2>
    <div id="topics">${island.topics.map((name,i)=>`
    <button class="topic">${star(stars.has(level*3+i))}<span>${name}</span><b aria-hidden="true">‹</b></button>`).join('')}</div>
    <button class="link" id="home">חזרה למפה</button>`)
  $('#home').onclick = showMap
  document.querySelectorAll('.topic').forEach((button,i)=>button.onclick = ()=>start(i))
  speak(promptName)
}
function start(i) {
  topic = i
  questions = roundQuestions(level,topic)
  step = 0
  ask()
}
function ask() {
  advancing = false
  const q = questions[step]
  promptName = q.sound
  showPanel(`<div class="grade">${q.caption || levels[level].grade + " · " + levels[level].topics[topic]}</div>
    <div class="steps" aria-label="שאלה ${step+1} מתוך 5">${questions.map((_,i)=>`<i class="${i<step?'done':i===step?'current':''}"></i>`).join('')}</div>
    <h2>${q.title}</h2>
    ${q.story || ''}
    <div class="visual ${q.sequence?'series':''}" dir="ltr">${q.visual}</div>
    <div class="options" dir="ltr">${q.options.map(value=>`<button class="answer">${q.picture?q.picture(value):value}</button>`).join('')}</div>
    <p id="feedback" role="status"></p>
    <div class="actions"><button id="hint" class="link">רמז</button><button id="repeat" class="link">שמיעה חוזרת</button></div>`)
  $('#repeat').onclick = ()=>speak(q.sound)
  $('#hint').onclick = () => {
    panel.classList.add('help')
    $('#feedback').textContent = q.hint
  }
  document.querySelectorAll('.answer').forEach((button,i)=>{
    button.onclick = () => {
      if (advancing) return
      if (q.options[i] !== q.answer) {
        button.disabled = true
        $('#hint').click()
        speak('tryagain')
        return
      }
      advancing = true
      button.classList.add('correct')
      $('#feedback').textContent = 'כל הכבוד, שון!'
      $('#hint').disabled = $('#repeat').disabled = true
      step++
      if (step === questions.length) {
        stars.add(level*3+topic)
        updateScore()
        save()
      }
      const last = step === questions.length
      const advance = () => {
        if (!button.isConnected) return
        if (last) finish()
        else ask()
      }
      stopSpeech()
      if (muted || last) {
        advanceTimer = setTimeout(advance, 850)
        return
      }
      const encouragement = ['great', 'nice', 'bravo', 'yes']
      speak(encouragement[step-1])
      // Leave a short pause after the last syllable. Keep going if playback fails.
      player.onended = () => {
        clearTimeout(advanceTimer)
        advanceTimer = setTimeout(advance, 180)
      }
      advanceTimer = setTimeout(advance, 2200)
    }
  })
  // Introduce a new instruction once. The replay button stays available.
  if (step === 0 || questions[step-1].sound !== q.sound) speak(promptName)
  else stopSpeech()
}

function finish() {
  promptName = 'won'
  const complete = levels[level].topics.every((_,i)=>stars.has(level*3+i))
  const next = levels[level].topics.findIndex((_,i)=>!stars.has(level*3+i))
  showPanel(`<div class="prize">${star(true)}</div>
    <h2>כל הכבוד, שון!</h2>
    <p>${stars.size===12 ? 'אספת את כל 12 הכוכבים!' : complete ? 'אספת את כל הכוכבים באי!' : 'פתרת את כל חמש השאלות!'}</p>
    <button class="topic" id="next">${complete?'חזרה למפה':levels[level].topics[next]}</button>
    <button class="link" id="again">לשחק שוב</button>
    ${complete?'':'<button id="home" class="link">חזרה למפה</button>'}`)
  $('#next').onclick = complete ? showMap : ()=>start(next)
  $('#again').onclick = ()=>start(topic)
  if ($('#home')) $('#home').onclick = showMap
  speak(promptName)
}
document.addEventListener('keydown',event=>{
  if (overlay.hidden || event.repeat) return
  if (event.key==='Escape') back()
  if (/^[1-3]$/.test(event.key)) document.querySelectorAll('.answer')[Number(event.key)-1]?.click()
})
updateSound()
updateScore()
showMap()

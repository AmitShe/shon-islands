const $ = selector => document.querySelector(selector)
const map = $('#map')
const overlay = $('#overlay')
const panel = $('#panel')
const sound = $('#sound')
const storageKey = 'shon.islands.v1'
// IDs 0–11 are original activities. The former five groups used 12–16.
const firstGradeCounting = 17
const firstPair = 18
const lessonStar = unit => firstPair + unit
function restoreStars(saved) {
  const result = new Set(saved.filter(id=>Number.isInteger(id) && id >= 0 && id < firstPair + lessons.length))
  // Credit every complete pair already learned in the old groups of 4, 4, 4, 5 and 5.
  const oldEnds = [4,8,12,17,22]
  oldEnds.forEach((end,i)=>{
    if (!result.delete(12+i)) return
    for (let unit=0;unit<Math.floor(end/2);unit++) result.add(lessonStar(unit))
  })
  return result
}
let stars = new Set()
const letterTurns = lessons.map(()=>0)
let muted = false
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved) {
    stars = restoreStars(saved.stars)
    lessons.forEach((_,i)=>{
      const turns = saved.letterTurns?.[i]
      if (Number.isSafeInteger(turns) && turns >= 0) letterTurns[i] = turns
    })
    muted = saved.muted === true
  }
} catch {}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({stars:[...stars],muted,letterTurns}))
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
function readQuestion(q) {
  speak(q.sound)
  if (!muted && q.listen) player.onended = ()=>speak(q.listen)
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
  if ($('.word-game') && !advancing) readQuestion(questions[step])
  else speak(promptName)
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
const letterTopic = 3
const isLetters = (grade,index) => grade === 0 && index === letterTopic
const canPlay = i => levels[i] && !levels[i].hidden && !levels[i].locked
function topicIds(i,j) {
  if (isLetters(i,j)) return lessons.map((_,k)=>lessonStar(k))
  return [j === 3 ? firstGradeCounting : i*3+j]
}
function levelIds(i) {
  return levels[i].topics.flatMap((_,j)=>topicIds(i,j))
}
const activeIds = levels.flatMap((_,i)=>canPlay(i)?levelIds(i):[])
const earnedCount = ids => ids.filter(id=>stars.has(id)).length
const topicDone = (i,j) => topicIds(i,j).every(id=>stars.has(id))
let unit = 0
function updateScore() {
  const total = earnedCount(activeIds)
  $('#total').textContent = total
  $('#score').setAttribute('aria-label', `${total} כוכבים מתוך ${activeIds.length}`)
}
function showMap() {
  promptName = 'more'
  stopSpeech()
  overlay.hidden = true
  panel.replaceChildren()
  map.inert = false
  $('#islands').innerHTML = levels.map(({grade,name,locked,hidden},i) => {
    if (hidden) return ''
    const ids = levelIds(i)
    const status = locked ? 'נעולה' : `${earnedCount(ids)} מתוך ${ids.length} כוכבים`
    const lock = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="9" width="18" height="14" rx="4" fill="currentColor"/><path d="M12 14v4" stroke="#384e70" stroke-width="3" stroke-linecap="round"/></svg>'
    return `<button class="island level${i}" data-level="${i}" aria-label="${grade}, ${name}, ${status}" ${locked?'disabled':''}>
      <span class="label">${locked?lock:''}${grade}</span>
      <span class="rating">${locked?'נעולה':ids.map(id=>star(stars.has(id))).join('')}</span>
    </button>`
  }).join('')
  document.querySelectorAll('.island:enabled').forEach(button=>{
    button.onclick = () => {
      level = Number(button.dataset.level)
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
    $(`.island.level${level}`).focus()
  } else if ($('#lessons')) showTopics()
  else if (isLetters(level,topic)) showLessons()
  else showTopics()
}
function showTopics() {
  if (!canPlay(level)) return showMap()
  const island = levels[level]
  promptName = 'choose'
  showPanel(`<div class="grade">${island.grade}</div>
    <h2>${island.name}</h2>
    <div id="topics">${island.topics.map((name,i)=>`
    <button class="topic">${star(topicDone(level,i))}<span>${name}</span><b aria-hidden="true">‹</b></button>`).join('')}</div>
    <button class="link" id="home">חזרה למפה</button>`)
  $('#home').onclick = showMap
  document.querySelectorAll('.topic').forEach((button,i)=>button.onclick = ()=>start(i))
  speak(promptName)
}
function showLessons() {
  if (!canPlay(level) || !isLetters(level,topic)) return
  promptName = 'how'
  showPanel(`<div class="grade">גן חובה</div><h2>אותיות דפוס</h2>
    <div id="lessons">${lessons.map(({title},i)=>{
      const open = i === 0 || stars.has(lessonStar(i-1))
      return `<button class="topic lesson" aria-label="שלב ${i+1}, ${title}" ${open?'':'disabled'}>${star(stars.has(lessonStar(i)))}
        <span class="stage-number">${i+1}</span><span class="pair-title">${title}</span>
        <b aria-hidden="true">${open?'‹':'🔒'}</b></button>`
    }).join('')}</div>
    <p>בכל שלב נכיר שתי אותיות ונחזור על מה שכבר למדנו.</p>
    <button class="link" id="toTopics">חזרה לפעילויות</button>`)
  $('#toTopics').onclick = showTopics
  document.querySelectorAll('.lesson').forEach((button,i)=>button.onclick=()=>study(i))
  const next = lessons.findIndex((_,i)=>!stars.has(lessonStar(i)))
  if (next > 0) document.querySelectorAll('.lesson')[next].scrollIntoView({block:'nearest'})
  speak(promptName)
}
function study(i) {
  if (!canPlay(level) || !isLetters(level,topic) || !lessons[i] || (i>0 && !stars.has(lessonStar(i-1)))) return
  unit = i
  const {ids} = lessons[i]
  const learned = alphabet.slice(0,ids[1]+1)
  showPanel(`<div class="grade">אותיות דפוס · שלב ${i+1}</div>
    <h2>נכיר את האותיות</h2>
    <div class="letter-tabs">${ids.map(id=>`<button>${alphabet[id].letter}</button>`).join('')}</div>
    <div id="examples" aria-live="polite"></div>
    ${i>0?`<section class="known-letters">
      <h3>לפי סדר האלף־בית</h3>
      <div class="letter-strip" dir="rtl">${learned.map(({letter},j)=>`<button class="${ids.includes(j)?'new-letter':''}">${letter}</button>`).join('')}</div>
    </section>`:''}
    <button class="topic" id="practice">מתחילים לשחק</button>
    <button class="link" id="toLessons">חזרה לשלבים</button>`)
  const tabs = document.querySelectorAll('.letter-tabs button')
  const strip = document.querySelectorAll('.letter-strip button')
  let selected, example
  function hear(n) {
    example = n
    const entry = vocabulary[selected][n]
    promptName = entry.sound
    document.querySelectorAll('.example-button').forEach((button,k)=>button.setAttribute('aria-pressed',n===k))
    speak(promptName)
  }
  function select(index) {
    if (selected===index) return hear((example+1)%vocabulary[index].length)
    selected = index
    tabs.forEach((button,j)=>button.setAttribute('aria-pressed',index===ids[j]))
    strip.forEach((button,j)=>button.setAttribute('aria-pressed',index===j))
    $('#examples').innerHTML = vocabulary[index].map(item=>
      `<button class="example-button" aria-label="${item.letter} כמו ${item.word}">${wordCard(item)}</button>`).join('')
    document.querySelectorAll('.example-button').forEach((button,j)=>button.onclick = ()=>hear(j))
    hear(letterTurns[unit]%vocabulary[index].length)
  }
  tabs.forEach((button,j)=>button.onclick = ()=>select(ids[j]))
  strip.forEach((button,j)=>button.onclick = ()=>select(j))
  $('#toLessons').onclick = showLessons
  $('#practice').onclick = () => {
    questions = lessonQuestions(unit,letterTurns[unit])
    letterTurns[unit]++
    save()
    step = 0
    ask()
  }
  select(ids[0])
}

function start(i) {
  if (!canPlay(level) || !levels[level].topics[i]) return
  topic = i
  if (isLetters(level,topic)) return showLessons()
  questions = roundQuestions(level,topic)
  step = 0
  ask()
}
function ask() {
  if (!canPlay(level)) return showMap()
  advancing = false
  const q = questions[step]
  promptName = q.sound
  showPanel(`<div class="grade">${q.caption || levels[level].grade + " · " + levels[level].topics[topic]}</div>
    <div class="steps" aria-label="שאלה ${step+1} מתוך ${questions.length}">${questions.map((_,i)=>`<i class="${i<step?'done':i===step?'current':''}"></i>`).join('')}</div>
    <h2>${q.title}</h2>
    ${q.story || ''}
    <div class="visual ${q.sequence?'series':''}" dir="ltr">${q.visual}</div>
    <div class="options" dir="ltr">${q.options.map(value=>`<button class="answer">${q.picture?q.picture(value):value}</button>`).join('')}</div>
    <p id="feedback" role="status"></p>
    <div class="actions"><button id="hint" class="link">רמז</button><button id="repeat" class="link">שמיעה חוזרת</button></div>`)
  if (q.reveal) {
    panel.classList.add('word-game')
    if (q.hideFirst) panel.classList.add('hide-first')
    if (q.match) panel.classList.add('word-match')
    $('.options').dir = 'rtl'
  }
  $('#repeat').onclick = ()=>readQuestion(q)
  $('#hint').onclick = () => {
    panel.classList.add('help')
    $('#feedback').textContent = q.hint
    if (q.reveal) speak(q.reveal)
  }
  document.querySelectorAll('.answer').forEach((button,i)=>{
    button.onclick = () => {
      if (advancing) return
      if (q.options[i] !== q.answer) {
        button.disabled = true
        $('#hint').click()
        if (!q.reveal) speak('tryagain')
        return
      }
      advancing = true
      button.classList.add('correct')
      $('#feedback').textContent = 'כל הכבוד, שון!'
      $('#hint').disabled = $('#repeat').disabled = true
      step++
      if (step === questions.length) {
        stars.add(q.reveal ? lessonStar(unit) : topicIds(level,topic)[0])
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
      if (q.reveal) {
        $('#feedback').textContent = q.hint.split('. ')[0]
        panel.classList.add('help')
      }
      if (muted || (last && !q.reveal)) {
        advanceTimer = setTimeout(advance, 850)
        return
      }
      const encouragement = ['great', 'nice', 'bravo', 'yes']
      speak(q.reveal || encouragement[step-1])
      // Leave a short pause after the last syllable. Keep going if playback fails.
      player.onended = () => {
        clearTimeout(advanceTimer)
        advanceTimer = setTimeout(advance, 180)
      }
      advanceTimer = setTimeout(advance, q.reveal ? 4300 : 2200)
    }
  })
  // Introduce a new instruction once. The replay button stays available.
  if (q.reveal || step === 0 || questions[step-1].sound !== q.sound) readQuestion(q)
  else stopSpeech()
}

function finish() {
  promptName = 'won'
  if (isLetters(level,topic)) {
    const last = unit === lessons.length-1
    showPanel(`<div class="prize">${star(true)}</div>
      <h2>כל הכבוד, שון!</h2>
      <p>${last?'הכרת את כל 22 האותיות!':`סיימת את שלב ${unit+1}! השלב הבא פתוח.`}</p>
      <button class="topic" id="next">${last?'חזרה לפעילויות':`לשלב ${unit+2}`}</button>
      <button class="link" id="again">לשחק שוב</button>
      <button class="link" id="home">חזרה למפה</button>`)
    $('#next').onclick = last ? showTopics : ()=>study(unit+1)
    $('#again').onclick = ()=>study(unit)
    $('#home').onclick = showMap
    speak(promptName)
    return
  }
  const complete = levels[level].topics.every((_,i)=>topicDone(level,i))
  const next = levels[level].topics.findIndex((_,i)=>!topicDone(level,i))
  showPanel(`<div class="prize">${star(true)}</div>
    <h2>כל הכבוד, שון!</h2>
    <p>${earnedCount(activeIds)===activeIds.length ? 'אספת את כל הכוכבים!' : complete ? 'אספת את כל הכוכבים באי!' : 'פתרת את כל השאלות!'}</p>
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
  if (/^[1-3]$/.test(event.key)) {
    const buttons = document.querySelectorAll('.answer')
    const i = Number(event.key)-1
    buttons[$('.word-game') ? buttons.length-1-i : i]?.click()
  }
})
updateSound()
updateScore()
showMap()

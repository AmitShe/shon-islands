const levels = [
  { grade: 'גן חובה', name: 'אי הדקלים', limit: 10, topics: ['סופרים עד 10', 'צורות וצללים', 'מה בא אחר כך?', 'אותיות בכתב יד'] },
  { grade: 'כיתה א׳', name: 'אי הפטריות', locked: true, limit: 20, topics: ['חיבור וחיסור עד 20', 'עשרות ויחידות', 'גדול, קטן או שווה', 'סופרים עד 20'] },
  { grade: 'כיתה ב׳', hidden: true, name: 'אי הטחנה', topics: ['מספרים עד 1,000', 'צעדים שווים', 'כפל ב־2, 5 ו־10'] },
  { grade: 'כיתה ג׳', hidden: true, name: 'אי הטירה', topics: ['לוח הכפל', 'חילוק בלי שארית', 'כפל במאונך וחילוק'] }
]

const random = (min, max) => min + Math.floor(Math.random() * (max - min + 1))
const pick = list => list[random(0, list.length - 1)]
function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(0, i)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function choices(answer, min = 0, max = 1000) {
  const options = new Set([answer])
  for (const delta of shuffle([-1, 1, -2, 2, -3, 3])) {
    const n = answer + delta
    if (n >= min && n <= max) options.add(n)
    if (options.size === 3) break
  }
  return shuffle(options)
}

const shapes = [
  ['עיגול', '<circle cx="24" cy="24" r="21"/>', '#fc6866'],
  ['משולש', '<path d="M24 3L46 43H2Z"/>', '#ffb400'],
  ['ריבוע', '<rect x="4" y="4" width="40" height="40" rx="5"/>', '#27b9ee'],
  ['לב', '<path d="M24 44C-20 16 12 -8 24 10C36 -8 68 16 24 44Z"/>', '#ee62ae'],
  ['כוכב', '<use href="#star"/>', '#9b68ed']
]
function shape(i, shadow = false) {
  const [name, path, color] = shapes[i]
  return `<svg role="img" aria-label="${name}" class="shape" viewBox="0 0 48 48" fill="${shadow ? '#314b66' : color}">${path}</svg>`
}
const fish = `<svg viewBox="0 0 70 48" aria-hidden="true">
  <path fill="#fa6429" d="M43 24Q72 -7 65 23Q72 55 43 24M20 13Q30 -8 42 11L39 16M24 36Q35 55 44 35"/>
  <ellipse cx="27" cy="24" rx="25" ry="16" fill="#ff9426"/>
  <path d="M20 9Q30 24 20 39M36 10Q46 24 36 38" fill="none" stroke="#fff7dc" stroke-width="6"/>
  <circle cx="12" cy="21" r="4" fill="#193957"/><circle cx="11" cy="20" r="1.4" fill="white"/>
  <path d="M6 28Q10 32 14 28" fill="none" stroke="#832f17" stroke-width="2" stroke-linecap="round"/>
</svg>`

// Sprite positions follow the rows of favorites.webp. Each group appears once per round.
const favorites = [
  ['כלב', 'כלבים', 'dogs'],
  ['חתול', 'חתולים', 'cats'],
  ['טרקטור', 'טרקטורים', 'tractors'],
  ['מטוס', 'מטוסים', 'planes'],
  ['מנוף', 'מנופים', 'cranes'],
  ['דינוזאור ירוק', 'דינוזאורים', 'dinosaurs'],
  ['דינוזאור ארוך צוואר', 'דינוזאורים', 'dinosaurs'],
  ['דינוזאור עם קרניים', 'דינוזאורים', 'dinosaurs'],
  ['גיבורת על', 'גיבורי על', 'heroes'],
  ['רובוט', 'רובוטים', 'robots'],
  ['עכביש עם גלימה', 'גיבורי על', 'heroes'],
  ['גיבור סלע', 'גיבורי על', 'heroes'],
  ['קיפוד', 'קיפודים', 'hedgehogs'],
  ['מכונית מרוץ', 'מכוניות', 'cars'],
  ['בית פטרייה', 'בתים', 'houses'],
  ['כוכב', 'כוכבים', 'stars']
]
const fishId = favorites.length
favorites.push(['דג', 'דגים', 'count'])
const groups = [[0,1,fishId],[2,3,4],[5,6,7],[8,9,10,11],[12,13,14,15]]
function castBags() {
  return groups.map(group=>shuffle(group))
}
const countingBags = castBags()
// Begin the first round with a pet. Fish come after the first dog and cat.
countingBags[0] = [fishId,...shuffle([0,1])]
const puzzleBags = castBags()
function nextCast(bags) {
  return shuffle(groups.map((group,i)=>{
    if (!bags[i].length) bags[i] = shuffle(group)
    return bags[i].pop()
  }))
}

function sticker(id, shadow = false) {
  if (id === fishId) return fish
  const x = (id%4)*100/3
  const y = Math.floor(id/4)*100/3
  return `<span role="img" aria-label="${favorites[id][0]}" class="sticker${shadow?' silhouette':''}" style="--pos:${x}% ${y}%"></span>`
}

function counting(step, id, limit) {
  const bands = limit === 10
    ? [[1,2],[3,4],[5,6],[7,8],[9,10]]
    : [[1,3],[4,5],[6,10],[11,15],[16,20]]
  const n = random(...bands[step])
  const [,plural,sound] = favorites[id]
  const rows = []
  for (let start = 0; start < n; start += 5) {
    const row = Array.from({length: Math.min(5,n-start)}, (_,i) =>
      `<span class="item">${sticker(id)}<small>${start+i+1}</small></span>`).join('')
    rows.push(`<div>${row}</div>`)
  }
  return { title:`כמה ${plural} יש כאן?`, sound, visual:`<div class="counting">${rows.join('')}</div>`,
    answer:n, options:choices(n,1,limit), hint:'נספור לפי הסדר. בכל שורה מלאה יש חמישה.' }
}

function kindergarten(topic, step, cast) {
  const illustrated = step % 2 === 0
  const ids = illustrated ? [cast[step],...shuffle(cast.filter(id=>id!==cast[step]))] : shuffle([0,1,2,3,4])
  const picture = illustrated ? sticker : shape
  if (topic === 1) {
    const answer = ids[0]
    return { title:illustrated?'מי מתאים לצל?':'איזו צורה מתאימה לצל?', sound:illustrated?'shadow':'shape',
      visual:picture(answer,true), answer, options:shuffle(ids.slice(0,3)), picture,
      hint:'נחפש את אותה צורה. אפשר להתעלם מהצבע.' }
  }
  const pattern = [[0,1],[0,1],[0,0,1],[0,1,2],[0,1,1]][step]
  const sequence = [...pattern,...pattern].map(i => ids[i])
  const answer = sequence.pop()
  return { title:'מה בא אחר כך?', sound:'pattern', visual:sequence.map(i=>picture(i)).join('') + blank,
    answer, options:shuffle(ids.slice(0,3)), picture, hint:'נתחיל מצד שמאל. נראה מה חוזר על עצמו.' }
}

const blank = '<span class="blank">?</span>'
function arithmetic(a, op, b, hint, vertical = false) {
  const answer = {'+': a+b, '−': a-b, '×': a*b, '÷': a/b}[op]
  const visual = vertical
    ? `<div class="column"><div>${a}</div><div><span>${op}</span>${b}</div><strong>?</strong></div>`
    : `${a} ${op} ${b} = ${blank}`
  return { title:'מה התשובה?', sound:'solve', visual, answer, options:choices(answer), hint }
}

// The picture shows what the hero collects. The numbers are in the exercise.
const stories = [
  ['ספיידרמן', 9, 'רובוטים'],
  ['איירון מן', 3, 'מטוסים'],
  ['הענק הירוק', 2, 'טרקטורים'],
  ['סוניק', 15, 'כוכבים'],
  ['מריו', 13, 'מכוניות מרוץ'],
  ['לואיג׳י', 14, 'בתי פטרייה'],
  ['יושי', 5, 'דינוזאורים'],
  ['הנסיכה פיץ׳', 1, 'חתולים'],
  ['טיילס', 4, 'מנופים'],
  ['שון', 0, 'כלבים']
]
function storyProblem(question, [name, id, items], a, op, b) {
  const amount = a === 1 ? favorites[id][0] : `${a} ${items}`
  const lines = {
    '+': `באוסף של ${name} יש ${amount}. נוספו עוד ${b}. כמה יש עכשיו?`,
    '−': `באוסף של ${name} יש ${amount}. נמסרו ${b} לחברים. כמה נשארו?`,
    '×': `באוסף של ${name} יש ${a} קבוצות של ${b} ${items}. כמה יש בסך הכול?`,
    '÷': `באוסף של ${name} יש ${a} ${items} ב־${b} קבוצות שוות. כמה יש בכל קבוצה?`
  }
  question.story = `<div class="story">${sticker(id)}<span>${lines[op]}</span></div>`
  return question
}

function makeQuestion(level, topic, step, cast, hero) {
  if (isCounting(level,topic)) {
    const q = counting(step,cast[step],levels[level].limit)
    q.caption = `סופרים עם ${hero[0]}`
    return q
  }
  if (level === 0) return kindergarten(topic,step,cast)
  if (level === 1 && topic === 0) {
    const total = random(step < 2 ? 3 : 11, step < 2 ? 10 : 20)
    const part = random(1,total-1)
    const exercise = step % 2 === 0
      ? arithmetic(total-part,'+',part,`נתחיל ב־${total-part} ונתקדם ${part} צעדים.`)
      : arithmetic(total,'−',part,`נתחיל ב־${total} ונחזור ${part} צעדים אחורה.`)
    return step % 2 === 0
      ? storyProblem(exercise,hero,total-part,'+',part)
      : storyProblem(exercise,hero,total,'−',part)
  }
  if (level === 1 && topic === 2) {
    const a = random(1,99)
    const b = step === 2 ? a : random(1,99)
    return { title:'איזה סימן מתאים?', sound:'compare', visual:`${a} ${blank} ${b}`,
      answer:a === b ? '=' : a > b ? '>' : '<', options:['<','=','>'],
      hint:'הצד הפתוח פונה למספר הגדול. למספרים שווים נבחר בסימן השוויון.' }
  }
  if ((level === 1 && topic === 1) || (level === 2 && topic === 0)) {
    const n = level === 1 ? random(10,99) : step === 4 ? 1000 : random(100,999)
    const units = ['יחידות','עשרות','מאות','אלפים']
    const digits = [...String(n)].reverse().map(Number)
    const index = n === 1000 ? 3 : step % digits.length
    const parts = digits.map((digit,i)=>`${i===index ? '?' : digit} ${units[i]}`)
    return {title:`מהי ספרת ה${units[index]}?`, sound:['units','tens','hundreds','thousands'][index], visual:String(n),
      answer:digits[index], options:choices(digits[index],0,9),hint:parts.reverse().join(' · ') }
  }
  if (level === 2 && topic === 1) {
    const jump = [2,5,10,25,100][step]
    const start = random(0,Math.floor((1000-4*jump)/jump))*jump
    const values = Array.from({length:5},(_,i)=>start+i*jump)
    const index = step < 2 ? 4 : random(1,3)
    const answer = values[index]
    values[index] = blank
    return { title:'איזה מספר חסר?', sound:'number', visual:values.join(' , '), sequence:true, answer,
      options:shuffle([answer,answer-jump,answer+jump]),hint:`בכל צעד מוסיפים ${jump} למספר הקודם.` }
  }
  const vertical = topic === 2 && level === 3
  const divide = level === 3 && (topic === 1 || (vertical && step % 2 === 1))
  const b = level === 2 ? pick([2,5,10]) : random(2,10)
  const a = vertical ? random(11,99) : random(1,10)
  if (divide) return storyProblem(arithmetic(a*b,'÷',b,`איזה מספר כפול ${b} נותן ${a*b}?`),hero,a*b,'÷',b)
  const hint = vertical
    ? `נכפול קודם את ספרת היחידות ב־${b}, ואז את העשרות. נזכור להעביר עשרות אם צריך.`
    : `נחבר את המספר ${a} לעצמו ${b} פעמים בסך הכול.`
  const exercise = arithmetic(a,'×',b,hint,vertical)
  return vertical ? exercise : storyProblem(exercise,hero,a,'×',b)
}

function isCounting(level,topic) {
  return (level === 0 && topic === 0) || (level === 1 && topic === 3)
}

function roundQuestions(level,topic) {
  const questions = []
  const cast = isCounting(level,topic) ? nextCast(countingBags) : level === 0 ? nextCast(puzzleBags) : []
  // Include one Marvel hero and both racing and platforming favorites.
  const heroes = shuffle([
    pick(stories.slice(0,3)), stories[3], stories[4], ...shuffle(stories.slice(5)).slice(0,2)
  ])
  for (let i=0; i<5; i++) {
    let q
    for (let attempt=0; attempt<20; attempt++) {
      q = makeQuestion(level,topic,i,cast,heroes[i])
      if (!questions.some(prev => prev.visual === q.visual && prev.answer === q.answer)) break
    }
    questions.push(q)
  }
  return questions
}

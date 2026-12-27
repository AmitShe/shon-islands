const levels = [
  { grade: 'גן חובה', name: 'אי הדקלים', topics: ['סופרים עד 20', 'צורות וצללים', 'מה בא אחר כך?'] },
  { grade: 'כיתה א׳', name: 'אי הפטריות', topics: ['חיבור וחיסור עד 20', 'עשרות ויחידות', 'גדול, קטן או שווה'] },
  { grade: 'כיתה ב׳', name: 'אי הטחנה', topics: ['מספרים עד 1,000', 'צעדים שווים', 'כפל ב־2, 5 ו־10'] },
  { grade: 'כיתה ג׳', name: 'אי הטירה', topics: ['לוח הכפל', 'חילוק בלי שארית', 'כפל במאונך וחילוק'] }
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

function kindergarten(topic, step) {
  if (topic === 0) {
    const n = random(...[[1,3],[4,5],[6,10],[11,15],[16,20]][step])
    const groups = []
    for (let i = 0; i < n; i += 5) {
      const row = Array.from({length: Math.min(5, n-i)}, (_, j) =>
        `<span>${fish}<small>${i+j+1}</small></span>`).join('')
      groups.push(`<div>${row}</div>`)
    }
    return { title:'כמה דגים יש כאן?', sound:'count', visual:`<div class="fish">${groups.join('')}</div>`,
      answer:n, options:choices(n, 1, 20), hint:'נספור את הדגים לפי הסדר.' }
  }
  const ids = shuffle([0,1,2,3,4])
  if (topic === 1) {
    const answer = ids[0]
    return { title:'איזו צורה מתאימה לצל?', sound:'shape', visual:shape(answer,true),
      answer, options:shuffle(ids.slice(0,3)), pictures:true, hint:'נחפש את אותה צורה. אפשר להתעלם מהצבע.' }
  }
  const pattern = [[0,1],[0,1],[0,0,1],[0,1,2],[0,1,1]][step]
  const sequence = [...pattern,...pattern].map(i => ids[i])
  const answer = sequence.pop()
  return { title:'מה בא אחר כך?', sound:'pattern', visual:sequence.map(i=>shape(i)).join('') + blank,
    answer, options:shuffle(ids.slice(0,3)), pictures:true, hint:'נתחיל מצד שמאל. נראה איך הצורות חוזרות על עצמן.' }
}

const blank = '<span class="blank">?</span>'
function arithmetic(a, op, b, hint, vertical = false) {
  const answer = {'+': a+b, '−': a-b, '×': a*b, '÷': a/b}[op]
  const visual = vertical
    ? `<div class="column"><div>${a}</div><div><span>${op}</span>${b}</div><strong>?</strong></div>`
    : `${a} ${op} ${b} = ${blank}`
  return { title:'מה התשובה?', sound:'solve', visual, answer, options:choices(answer), hint }
}

function makeQuestion(level, topic, step) {
  if (level === 0) return kindergarten(topic,step)
  if (level === 1 && topic === 0) {
    const total = random(step < 2 ? 3 : 11, step < 2 ? 10 : 20)
    const part = random(1,total-1)
    return step % 2 === 0
      ? arithmetic(total-part,'+',part,`נתחיל ב־${total-part} ונתקדם ${part} צעדים.`)
      : arithmetic(total,'−',part,`נתחיל ב־${total} ונחזור ${part} צעדים אחורה.`)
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
  if (divide) return arithmetic(a*b,'÷',b,`איזה מספר כפול ${b} נותן ${a*b}?`)
  const hint = vertical
    ? `נכפול קודם את ספרת היחידות ב־${b}, ואז את העשרות. נזכור להעביר עשרות אם צריך.`
    : `נחבר את המספר ${a} לעצמו ${b} פעמים בסך הכול.`
  return arithmetic(a,'×',b,hint,vertical)
}

function roundQuestions(level,topic) {
  const questions = []
  for (let i=0; i<5; i++) {
    let q
    for (let attempt=0; attempt<20; attempt++) {
      q = makeQuestion(level,topic,i)
      if (!questions.some(prev => prev.visual === q.visual && prev.answer === q.answer)) break
    }
    questions.push(q)
  }
  return questions
}

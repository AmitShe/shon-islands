// Numbers refer to the matching cells in alphabet.webp or the existing favorites sheet.
const alphabet = [
  ['אריה',0], ['בית',14], ['גלידה',1], ['דינוזאור',5,true], ['היפופוטם',2],
  ['ורד',3], ['זברה',4], ['חתול',1,true], ['טרקטור',2,true], ['ילקוט',5],
  ['כלב',0,true], ['לב',6], ['מטוס',3,true], ['נחש',7], ['סוס',8],
  ['עכביש',9], ['פיל',10], ['צפרדע',11], ['קיפוד',12,true], ['רובוט',9,true],
  ['שמש',12], ['תות',13]
].map(([word,id,existing])=>({word,letter:word[0],id,existing}))

const lessons = Array.from({length:alphabet.length/2},(_,i)=>{
  const ids = [2*i, 2*i+1]
  return { ids, title:ids.map(id=>alphabet[id].letter).join('  ') }
})

function illustration(index) {
  const {word,id,existing} = alphabet[index]
  if (existing) return sticker(id)
  const position = (id%4)*100/3+'% '+Math.floor(id/4)*100/3+'%'
  return `<span class="word-art" role="img" aria-label="${word}" style="background-position:${position}"></span>`
}
// Two more examples per letter. Most images are stored in reading order on
// the two 5-by-4 sheets, with a few existing pictures reused between activities.
const illustrationBall = '<span class="word-art" role="img" aria-label="כדור" style="background-position:100% 100%"></span>'
const extraWords = [
  [['אבטיח',0], ['ארנב',1]],
  [['בלון',2], ['ברווז',3]],
  [['גזר',4], ['גיטרה',5]],
  [['דג',sticker(fishId)], ['דובי',6]],
  [['הגה',7], ['הר',8]],
  [['וילון',9], ['ופל',10]],
  [['זית',11], ['זבוב',12]],
  [['חלון',13], ['חיפושית',14]],
  [['טיל',15], ['טווס',16]],
  [['יד',17], ['ירח',18]],
  [['כוכב',sticker(15)], ['כדור',illustrationBall]],
  [['לחם',20], ['לימון',21]],
  [['מתנה',22], ['מנוף',sticker(4)]],
  [['נעל',23], ['נמר',24]],
  [['ספר',25], ['סירה',26]],
  [['עץ',27], ['עוגה',28]],
  [['פרח',29], ['פרפר',30]],
  [['צב',31], ['ציפור',32]],
  [['קשת',33], ['קוף',34]],
  [['רכבת',35], ['רימון',36]],
  [['שעון',37], ['שועל',38]],
  [['תפוח',39], ['תוף',40]],
]
function newIllustration(cell, word) {
  if (typeof cell === 'string') return cell
  const offset = cell % 20
  const position = (offset%5)*25+'% '+Math.floor(offset/5)*100/3+'%'
  return `<span class="word-art sheet-${cell<20?'a':'b'}" role="img" aria-label="${word}" style="background-position:${position}"></span>`
}
const vocabulary = alphabet.map(({word,letter},id)=>{
  const original = {word,letter,art:illustration(id),sound:'letter-'+id,prompt:'initial-'+id}
  const additions = extraWords[id].map(([example,cell],offset)=>{
    const n = id*2+offset
    return {word:example,letter,art:newIllustration(cell,example),sound:'example-'+n,prompt:'prompt-'+n}
  })
  return [original,...additions]
})

function printedWord({letter,word}) {
  return `<span class="example" dir="rtl"><em>${letter}</em>${word.slice(1)}</span>`
}
function wordCard(entry) {
  return `<div class="word-card" dir="rtl">${entry.art}${printedWord(entry)}</div>`
}

function initialQuestion(entry, other, hideFirst) {
  const {letter,word,sound,prompt} = entry
  return {
    title:'באיזו אות מתחילה המילה?', sound:prompt, reveal:sound,
    visual:wordCard(entry), hideFirst, answer:letter, options:shuffle([letter,other.letter]),
    hint:`${letter} כמו ${word}. נסתכל על האות הצבעונית בצד ימין.`
  }
}

function matchingQuestion(example, correct, different) {
  const cards = shuffle([correct,different])
  return {
    title:'מה עוד מתחיל באותה אות?', sound:'match', listen:example.sound,
    visual:wordCard(example), answer:correct.word, options:cards.map(card=>card.word),
    match:true, picture:word=>wordCard(cards.find(card=>card.word===word)),
    reveal:correct.sound,
    hint:`${example.word} וגם ${correct.word} מתחילות באות ${correct.letter}. נחפש את האות הצבעונית.`
  }
}

// Show consecutive letters right to left. The question mark never replaces an unlearned letter.
function orderQuestion(start,end,missing,variant) {
  const order = alphabet.slice(start,end+1).map(item=>item.letter)
  const answer = alphabet[missing].letter
  const options = shuffle([answer,pick(order.filter(letter=>letter!==answer))])
  const tiles = order.map(letter=>letter===answer?'<span class="missing">?</span>':`<span>${letter}</span>`)
  const clue = vocabulary[missing][variant%3]
  const before = missing===start
  const after = missing===end
  return {
    title:before?'איזו אות באה לפני כן?':after?'איזו אות באה אחר כך?':'איזו אות חסרה כאן?',
    sound:before?'before':after?'following':'missing',reveal:clue.sound,
    visual:`<div class="abc-order" dir="rtl">${tiles.join('')}</div>
      <div class="word-clue" dir="rtl">${clue.art} ${clue.word}</div>`,
    answer,options,
    hint:`${order.join(' · ')}. ${answer} כמו ${clue.word}.`
  }
}

function lessonQuestions(unit, turn = 0) {
  const [a,b] = lessons[unit].ids
  // Rotate the roles so each word is a prompt, a clue and a correct match on different visits.
  const card = (id,offset=0)=>vocabulary[id][(turn+offset)%3]
  const opening = shuffle([initialQuestion(card(a),alphabet[b],turn%2===1),initialQuestion(card(b),alphabet[a],turn%2===0)])
  const matches = [
    matchingQuestion(card(a,1),card(a,2),card(b,1)),
    matchingQuestion(card(b,1),card(b,2),card(a,1))
  ]
  const order = orderQuestion(a,b,turn%2===0?b:a,turn+1)
  if (unit===0) return [opening[0],...shuffle([opening[1],...matches]),order]

  // Bridge the gap between pairs, then revisit earlier letters from across the learned range.
  // The sequence covers the last pair, so reach further back for the word question.
  const older = Math.max(2,a-2)
  const previous = (unit-1+turn)%older
  const other = (previous+1)%older
  const offset = Math.floor(turn/older)
  const oldCard = card(previous,offset)
  const review = turn%2 === 0
    ? initialQuestion(oldCard,alphabet[other],true)
    : matchingQuestion(oldCard,card(previous,offset+1),card(other))
  review.caption = 'חזרה על אותיות שכבר הכרנו'
  const bridge = turn%2===0
    ? orderQuestion(a-1,b,a,turn)
    : orderQuestion(a-2,a,a-1,turn)
  return [opening[0],...shuffle([opening[1],matches[turn%2],review,bridge]),order]
}

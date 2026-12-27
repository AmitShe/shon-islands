// Numbers refer to the matching cells in alphabet.webp or the existing favorites sheet.
const alphabet = [
  ['אריה',0], ['בית',14], ['גלידה',1], ['דינוזאור',5,true], ['היפופוטם',2],
  ['ורד',3], ['זברה',4], ['חתול',1,true], ['טרקטור',2,true], ['ילקוט',5],
  ['כלב',0,true], ['לב',6], ['מטוס',3,true], ['נחש',7], ['סוס',8],
  ['עכביש',9], ['פיל',10], ['צפרדע',11], ['קיפוד',12,true], ['רובוט',9,true],
  ['שמש',12], ['תות',13]
].map(([word,id,existing])=>({word,letter:word[0],id,existing}))

const lessons = [[0,4],[4,8],[8,12],[12,17],[17,22]].map(([start,end])=>({
  title:alphabet.slice(start,end).map(entry=>entry.letter).join('  '),
  ids:Array.from({length:end-start},(_,i)=>start+i)
}))

function illustration(index) {
  const {word,id,existing} = alphabet[index]
  if (existing) return sticker(id)
  const position = (id%4)*100/3+'% '+Math.floor(id/4)*100/3+'%'
  return `<span class="word-art" role="img" aria-label="${word}" style="background-position:${position}"></span>`
}
function wordCard(index, study = false) {
  const {letter,word} = alphabet[index]
  return `<div class="word-card" dir="rtl">
    ${study ? `<span class="big-letter handwriting">${letter}</span>` : ''}
    ${illustration(index)}
    <span class="example"><em>${letter}</em>${word.slice(1)}</span>
  </div>`
}

function lessonQuestions(unit) {
  const {ids} = lessons[unit]
  const practice = shuffle(ids).map(i=>{
    const {letter,word} = alphabet[i]
    const distractors = shuffle(ids.filter(id=>id!==i)).slice(0,2)
    return {
      title:'באיזו אות מתחילה המילה?', sound:'initial-'+i, reveal:'letter-'+i,
      visual:wordCard(i), answer:letter, options:shuffle([i,...distractors]).map(id=>alphabet[id].letter),
      hint:`${letter} כמו ${word}. נסתכל על האות הצבעונית בצד ימין.`
    }
  })
  // Walk forward from the right in Hebrew. Never skip the first letter of a new group.
  const next = pick(ids.filter(i=>i>0))
  const sequence = alphabet.slice(Math.max(0,next-2),next)
  const {letter,word} = alphabet[next]
  const others = shuffle(ids.filter(id=>id!==next)).slice(0,2)
  practice.push({
    title:'איזו אות באה אחר כך?', sound:'following', reveal:'letter-'+next,
    visual:`<div class="abc-order handwriting" dir="rtl">${sequence.map(item=>`<span>${item.letter}</span>`).join('')}<span class="missing">?</span></div>
      <div class="word-clue" dir="rtl">${illustration(next)} ${word}</div>`,
    answer:letter, options:shuffle([next,...others]).map(id=>alphabet[id].letter),
    hint:`אחרי ${sequence.at(-1).letter} באה ${letter}, כמו ${word}.`
  })
  return practice
}

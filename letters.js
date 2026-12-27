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
function wordCard(index, study = false) {
  const {letter,word} = alphabet[index]
  return `<div class="word-card" dir="rtl">
    ${study ? `<span class="big-letter">${letter}</span>` : ''}
    ${illustration(index)}
    <span class="example"><em>${letter}</em>${word.slice(1)}</span>
  </div>`
}

function lessonQuestions(unit) {
  const {ids} = lessons[unit]
  const letters = ids.map(id=>alphabet[id].letter)
  const practice = shuffle(ids).map(i=>{
    const {letter,word} = alphabet[i]
    return {
      title:'באיזו אות מתחילה המילה?', sound:'initial-'+i, reveal:'letter-'+i,
      visual:wordCard(i), answer:letter, options:shuffle(letters),
      hint:`${letter} כמו ${word}. נסתכל על האות הצבעונית בצד ימין.`
    }
  })
  const [first,second] = letters
  const {word} = alphabet[ids[1]]
  practice.push({
    title:'איזו אות באה אחר כך?', sound:'following', reveal:'letter-'+ids[1],
    visual:`<div class="abc-order" dir="rtl"><span>${first}</span><span class="missing">?</span></div>
      <div class="word-clue" dir="rtl">${illustration(ids[1])} ${word}</div>`,
    answer:second, options:shuffle(letters),
    hint:`אחרי ${first} באה ${second}, כמו ${word}.`
  })
  return practice
}

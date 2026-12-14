// Compare utterances without punctuation, sentence endings or a small interjection.
// Preserve new information ("いいね。私は…") even when the preceding question was copied.
function compact(s) {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}
function core(s) {
  return compact(s)
    .replace(
      /^(?:えっと|そっか|そうだね|なるほど|あかり|うん|ええ|へえ|へぇ|あのね|えっ|あっ|ねえ|ね|じゃあ|わあ|私も|僕も)/,
      '',
    )
    .replace(
      /(?:なんだね|なんだよね|んですね|ってこと|んだね|だよね|だよ|だね|かな|かも|なの|ですね|ですよ|ですか|です|でしょう|だっけ|って|よね|よ|ね|の|な|か|だ)$/,
      '',
    )
}
function same(input, sentence) {
  const a = compact(input),
    b = compact(sentence)
  if (
    !b ||
    a === b ||
    (b.length >= 5 && a.includes(b)) ||
    (a.length >= 5 && b.includes(a) && b.length <= a.length + 3)
  )
    return true
  const x = core(input),
    y = core(sentence)
  if (x && x === y) return true
  if (x.length >= 3 && (y.endsWith(x) || b.endsWith(a)) && y.length <= x.length + 3) return true
  if (a.length < 5 || b.length < 4) return false
  // Compare shared runs in the original order, including small changes in particles.
  const lengths = new Uint8Array(b.length + 1)
  for (const ca of a) {
    let diagonal = 0
    for (let j = 1; j <= b.length; j++) {
      const prev = lengths[j]
      lengths[j] = ca === b[j - 1] ? diagonal + 1 : Math.max(prev, lengths[j - 1])
      diagonal = prev
    }
  }
  const matches = lengths[b.length]
  return matches >= b.length * 0.8 && matches >= a.length * 0.7
}
export function removeEcho(line, answer) {
  if (!line) return answer
  if (line.length >= 4 && answer.startsWith(line))
    answer = answer.slice(line.length).replace(/^[、。！？!?\s]+/, '')
  const spoken = line.match(/[^。！？!?]+[。！？!?]*/g) || [line]
  const parts = answer.match(/[^。！？!?]+[。！？!?]*/g) || []
  return parts
    .filter((s) => !same(line, s) && !spoken.some((part) => part.length >= 4 && same(part, s)))
    .join('')
    .trim()
}

const topics = [
  ['collection', /集め|あつめ|コレクション/, /^(.{1,24}?)を(?:集め|あつめ|コレクション)/],
  [
    'like',
    /好[き物]|すき|お気に入り/,
    /^(?:好きな.{1,8}は|好物は)(.{1,23}?)(?:だよ|です|なんだ|だ|$)|^(.{1,23}?)(?:が|は|のことが)(?:大好き|好き|すき|お気に入り)/,
  ],
  ['meal', /食べ|たべ/, /^(.{1,23})を(?:食べ|たべ)/],
  ['visit', /行っ|行く|行き/, /^(.{1,23})(?:に|へ)行(?:っ|く|き)/],
]
export const recalling = (line) =>
  /覚えて|おぼえて|さっき|なんだっけ|何だっけ|だったっけ|でしたっけ|覚えた|なんて言った|何て言った|言ったっけ/.test(
    line,
  )
export const topicOf = (line) => topics.find(([, re]) => re.test(line))?.[0]

// Read the last assertion, never the model's guess, a question, or a quoted statement.
export function statement(line, kind) {
  if (/かな$/.test(line) && !/^(?:私|俺|僕|ぼく|わたし|自分)は/.test(line)) return
  if (/[?？「」]|っけ|教えて|覚えて|何が|どこ|と言って|って言|ですか/.test(line)) return
  const parts = line.split(/けど|じゃなくて|ではなくて|[、。！!]/)
  for (const part of parts.reverse()) {
    const s = part
      .trim()
      .replace(/^(?:私|わたし|ぼく|僕|俺|自分)(?:は|の|ね|も)/, '')
      .replace(/^(?:今|今日|最近|きのう|昨日|ずっと|実は|やっぱり|やっぱ)(?:は|も)?/, '')
    for (const [key, , re] of topics) {
      if (kind && key !== kind) continue
      const m = s.match(re)
      const value = m?.[1] || m?.[2]
      if (!value || !/^[\p{L}0-9ー・々]+$/u.test(value) || /は|あなた|君|何|なに|どんな|誰/.test(value))
        continue
      const negated =
        /(?:好き|すき)(?:じゃ|では|だった)|(?:集め|あつめ)(?:てな|ていな|るのをやめ|てたけど)/.test(s)
      return { key, value: negated ? null : value }
    }
  }
}
export function remember(line, history, saved = {}) {
  if (!recalling(line)) return null
  const kind = topicOf(line)
  for (const msg of history.slice(-16).reverse()) {
    if (msg.role !== 'user') continue
    const fact = statement(msg.content, kind)
    if (fact) return fact.value
  }
  return (kind ? saved[kind] : saved.like || saved.collection) || null
}

export function conflict(text, { profile, action, place }) {
  if (
    /(?:パラパラ|ダンス|ステップ).{0,5}食べ|通り雨|雨が降って|寝てろ|ほっとけ|住んでる|この町の住民|わっしょい|つまらないこと|って言ってくれた|に決まって|って言ってたら/.test(
      text,
    )
  )
    return true
  if (/(?:実は|私は|僕は|俺は)?(?:本物の)?人間だ|中の人がいる|AIじゃない|この(?:街|町)に住んで/.test(text))
    return true
  const identity = text.match(/(?:私|僕|俺)の名前は([ぁ-んァ-ヶ一-龯 ]{1,10}?)(?:です|だよ|だ[。！])/)
  if (identity && identity[1] !== profile.name) return true
  const at = text.match(
    /今(?:は|、)?(海岸|噴水広場|開発局通り|高台|西の商店街|ラヂヲ局|Neon Club)にい(?:る|ます)/,
  )
  if (at && place && at[1] !== place) return true
  const doing = text.match(/今(?:は|、)?(?:ここで)?(座っ|踊っ|歩い)て(?:る|います)/)
  return !!(doing && action && { 座っ: 'sit', 歩い: 'walk', 踊っ: 'dance' }[doing[1]] !== action)
}

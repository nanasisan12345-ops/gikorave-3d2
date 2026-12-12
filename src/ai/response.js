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
      /^(?:えっと|そっか|そうだね|なるほど|あかり|うん|ええ|へえ|へぇ|あのね|えっ|あっ|ねえ|じゃあ|わあ|私も|僕も)/,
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
  if (!b || a === b) return true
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
  const parts = answer.match(/[^。！？!?]+[。！？!?]*/g) || []
  return parts
    .filter((s) => !same(line, s))
    .join('')
    .trim()
}

// Extract a fact only from an explicit statement in the two recent turns.
// Never populate this from an NPC utterance, a tool result or an external query.
export function remember(line, history) {
  if (!/覚えて|おぼえて|さっき|なんだっけ|何だっけ|だったっけ|でしたっけ|覚えた/.test(line)) return null
  const facts = [
    [/集め|コレクション/, /(.{1,25})を(?:集め|あつめ|コレクション)/],
    [
      /好[き物]|すき|お気に入り/,
      /(?:好きな.{1,8}は|好物は)(.{1,23}?)(?:だよ|です|なんだ|だ|$)|(.{1,23}?)(?:が|は|のことが)(?:大好き|好き|すき|お気に入り)/,
    ],
    [/食べ|たべ/, /(.{1,23})を(?:食べ|たべ)/],
    [/行っ|行く|行き/, /(.{1,23})(?:に|へ)行(?:っ|く|き)/],
  ]
  const requested = facts.find(([topic]) => topic.test(line))
  for (const msg of history.slice(-4).reverse()) {
    if (msg.role !== 'user' || /[?？]|っけ|教えて|覚えて|さっき|何が|どこ/.test(msg.content)) continue
    const s = msg.content
      .split(/[、。！？!]/)
      .filter(Boolean)
      .at(-1)
      ?.trim()
      .replace(/^(?:私|わたし|ぼく|僕|俺|自分)(?:は|の|ね|も)/, '')
      .replace(/^(?:今日|最近|きのう|昨日|ずっと|実は)(?:は|も)?/, '')
    if (!s) continue
    for (const [, re] of requested ? [requested] : facts) {
      const match = s.match(re)
      const fact = match?.[1] || match?.[2]
      if (fact && /^[\p{L}0-9ー・々]+$/u.test(fact)) return fact
    }
  }
  return null
}

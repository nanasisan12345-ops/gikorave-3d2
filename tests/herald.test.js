import test from 'node:test'
import assert from 'node:assert/strict'
import { festival, patterns } from '../src/almanac.js'
import { either, fireEnd, fireGap, linesInNews, newsMost, noteLimit, noteMost, volley } from '../src/herald.js'
import { appointed, hex, keeperOf, town } from './town-box.js'

const MIN = 60000
// The keeper in the room, with somebody in the town who hears what everybody hears.
async function room() {
  const t = town(), witness = await t.join('みはり', { key: hex(50) }), { v, key } = await keeperOf(t)
  await v.say({ type: 'leave' })
  const k = await t.join('ひみつのひと', { keep: key })
  const ask = m => k.say({ type: 'keep', ...m })
  return { t, witness, k, key, ask, log: async () => { await ask({ act: 'log' }); return k.last('keep', 'log').log } }
}
// The clock of the town goes on by so much; what it wrote down stays.
async function later(t, ms) {
  const real = Date.now, at = real() + ms
  Date.now = () => at
  try {
    for (const ws of t.ctx.getWebSockets()) if (ws.kept?.expires) ws.kept.expires = at + 90000
    await t.box.alarm()
  } finally { Date.now = real }
}

test('a notice reaches everybody in both languages, without a word of who wrote it or from where', async () => {
  const { t, witness, k, ask, log } = await room()
  await ask({ act: 'note', kind: 'urgent', ja: '  今夜８時に\n花火です ', en: 'Fireworks at eight', span: 60 })
  const told = witness.last('town'), [one] = told.notes
  assert.deepEqual([told.notes.length, one.kind, one.ja, one.en], [1, 'urgent', '今夜８時に花火です', 'Fireworks at eight'])
  assert.deepEqual(Object.keys(one).sort(), ['en', 'id', 'ja', 'kind', 'until'])
  assert.deepEqual(k.last('town').notes, told.notes)
  // Whoever comes later sees it too; the keeper's room is mentioned nowhere.
  const late = await t.join('あとから')
  assert.deepEqual(late.last('welcome').town.notes, told.notes)
  assert(!JSON.stringify([witness.inbox, late.inbox]).match(/doorkeep|ひみつのひと・|"by"/))
  assert(!JSON.stringify([witness.inbox, late.inbox]).includes(k.id))
  assert.deepEqual((await log()).slice(0, 1).map(l => [l.act, l.text, l.kind, l.span, l.by]), [['note', '今夜８時に花火です', 'urgent', 60, 'ひみつのひと']])
  // Too long, empty, or of a kind there is not.
  const n = witness.all('town').length
  for (const m of [{ ja: '' }, { ja: 'あ'.repeat(noteLimit + 1) }, { ja: 'よい', kind: 'loud' }, { ja: 'よい', span: 7 }, { ja: 'よい', en: 'x'.repeat(301) }, { ja: 5 }]) await ask({ act: 'note', kind: 'plain', span: 10, ...m })
  assert.equal(witness.all('town').length, n)
  for (let i = 1; i <= noteMost; i++) await ask({ act: 'note', kind: 'plain', ja: 'その' + i, span: 10 })
  assert.equal(witness.last('town').notes.length, noteMost)
  assert.match(k.last('keep', 'no').text, /3件まで/)
  await ask({ act: 'unnote', id: one.id })
  assert.equal(witness.last('town').notes.length, noteMost - 1)
  assert.equal((await log())[0].act, 'unnote')
  // The short ones are over by themselves, also after a sleep of the server.
  t.sleep()
  await later(t, 11 * MIN)
  assert.deepEqual(witness.last('town').notes, [])
  assert.deepEqual((await t.join('もっとあと')).last('welcome').town.notes, [])
})

test('only the keeper and those appointed can do any of it', async () => {
  const { t, witness, k, ask } = await room(), doings = [{ act: 'note', kind: 'plain', ja: 'だめ', span: 10 }, { act: 'sky', weather: '雨', span: 30 }, { act: 'fire', shape: 0, count: 1, wait: 30 }, { act: 'shut', wait: 1, span: 30 },
    { act: 'newsput', date: '2027-01-01', ja: ['だめ', []] }, { act: 'news' }, { act: 'draft', what: 'note', lines: ['だめ'] }, { act: 'uncast', id: witness.id }]
  await ask({ act: 'invite', id: witness.id, minutes: 30 })
  const { key } = witness.last('keep', 'invited'), guest = await t.join('おきゃく', { keep: key }), n = guest.inbox.length, seen = witness.inbox.length
  for (const m of doings) { await guest.say({ type: 'keep', ...m }); await witness.say({ type: 'keep', ...m }) }
  assert.equal(guest.inbox.length, n)
  assert.deepEqual(witness.inbox.slice(seen), [])
  assert.deepEqual(t.box.herald.state(Date.now()).notes, [])
  const s = await appointed(t, { say: m => k.say(m), last: (...a) => k.last(...a) }, 'てつだい', hex(7))
  await s.v.say({ type: 'leave' })
  const inside = await t.join('てつだい', { keep: s.key })
  await inside.say({ type: 'keep', act: 'sky', weather: '雪', span: 30 })
  assert.equal(witness.last('town').sky.weather, '雪')
  await ask({ act: 'log' })
  assert.deepEqual([k.last('keep', 'log').log[0].act, k.last('keep', 'log').log[0].by], ['sky', 'てつだい'])
})

test('the weather and the hour hold for as long as was said, and can be taken back', async () => {
  const { t, witness, k, ask } = await room()
  await ask({ act: 'sky', weather: '雨', period: 0, span: 30 })
  const { sky } = witness.last('town')
  assert.deepEqual([sky.weather, sky.period, Math.round((sky.until - Date.now()) / MIN)], ['雨', 0, 30])
  for (const m of [{ weather: 'toString' }, { weather: '嵐' }, { period: 4 }, { period: '0' }, { weather: '雨', span: 31 }, {}]) await ask({ act: 'sky', span: 30, ...m })
  assert.equal(witness.last('town').sky.weather, '雨')
  assert.match(k.last('keep', 'no').text, /天気か時間/)
  // Only the hour, until it is taken back.
  await ask({ act: 'sky', period: 2, span: 0 })
  assert.deepEqual(witness.last('town').sky, { period: 2, until: null })
  await later(t, 30 * 86400000)
  assert.equal(t.box.herald.state(Date.now() + 30 * 86400000).sky.period, 2)
  await ask({ act: 'unsky' })
  assert.equal(witness.last('town').sky, undefined)
  await ask({ act: 'sky', weather: '霧', span: 60 })
  await later(t, 61 * MIN)
  assert.equal(witness.last('town').sky, undefined)
  // A full store: nothing happens, and it is said.
  t.kv.full = true
  await ask({ act: 'sky', weather: '雨', span: 30 })
  t.kv.full = false
  assert.match(k.last('keep', 'no').text, /保存できません/)
  assert.equal(witness.last('town').sky, undefined)
})

test('fireworks go by the clock of the town, one after the other, and never two at once', async () => {
  const { witness, t, k, ask } = await room()
  await ask({ act: 'fire', shape: -1, count: 8, wait: 30, tell: true })
  const { fire, notes } = witness.last('town')
  assert.equal(fire.shapes.length, 8)
  assert.deepEqual([...fire.shapes].sort(), [0, 1, 2, 3, 4, 5, 6, 7])
  assert.equal(Math.round((fire.at - Date.now()) / 1000), 30)
  assert.match(notes[0].ja, /花火/)
  await ask({ act: 'fire', shape: 3, count: 1, wait: 30 })
  assert.match(k.last('keep', 'no').text, /予定があります/)
  // What the page makes of it.
  assert.equal(volley(fire.at - 41000, fire), null)
  assert.equal(volley(fire.at - 25000, fire).t, -25)
  const all = fire.shapes.map((s, i) => volley(fire.at + i * fireGap + 2000, fire))
  assert.deepEqual(all.map(e => e.shape), fire.shapes)
  assert.deepEqual(all.map(e => e.pattern), fire.shapes.map(s => patterns[s]))
  assert.equal(new Set(all.map(e => e.n)).size, 8)
  for (const e of all) assert.equal(e.t, 2)
  // Nobody goes home between two of them (fireworks.js: after eight seconds).
  for (let ms = 0; ms < 7 * fireGap; ms += 250) assert(volley(fire.at + ms, fire).t <= 8)
  assert.equal(volley(fireEnd(fire) + 1, fire), null)
  // Beside those of every evening: whatever burns is finished first.
  const nine = Date.UTC(2026, 11, 16, 11), usual = { at: nine + 5000, shapes: [1] }
  assert.equal(either(festival(nine + 3000), volley(nine + 3000, usual)).n, festival(nine).n)
  assert.equal(either(festival(nine + 6000), volley(nine + 6000, usual)).pattern, 'ハート')
  assert.equal(either(festival(nine + 9000), volley(nine + 9000, usual)).pattern, 'ハート')
  assert.equal(either(null, null), null)
  await ask({ act: 'unfire' })
  assert.deepEqual([witness.last('town').fire, witness.last('town').notes], [undefined, []])
  await ask({ act: 'fire', shape: 5, count: 3, wait: 180 })
  assert.deepEqual([witness.last('town').fire.shapes, witness.last('town').notes], [[5, 5, 5], []])
  for (const m of [{ shape: 8 }, { shape: 1.5 }, { shape: 'length' }, { count: 99 }, { wait: 1 }]) { await ask({ act: 'unfire' }); await ask({ act: 'fire', shape: 0, count: 1, wait: 30, ...m }); assert.equal(witness.last('town').fire, undefined) }
  await ask({ act: 'fire', shape: 0, count: 1, wait: 30 })
  await later(t, 50000)
  assert.equal(witness.last('town').fire, undefined)
})

test('closed for a while: everybody is told, goes out, and nobody but those with a key comes in until it is over', async () => {
  const { t, witness, k, key, ask, log } = await room(), helper = await appointed(t, { say: m => k.say(m), last: (...a) => k.last(...a) }, 'てつだい', hex(7))
  await ask({ act: 'shut', wait: 5, span: 30 })
  const { shut } = witness.last('town')
  assert.deepEqual([Math.round((shut.at - Date.now()) / MIN), Math.round((shut.until - shut.at) / MIN)], [5, 30])
  // Looked at on the minute, not half a minute later.
  assert(t.ctx.alarm <= shut.at)
  // Until then the town is open.
  const early = await t.join('はやい')
  assert.deepEqual(early.last('welcome').town.shut, shut)
  assert.equal(witness.closed, undefined)
  await later(t, 5 * MIN + 1000)
  assert.deepEqual([witness.closed, early.closed, k.closed, helper.v.closed], [4009, 4009, undefined, undefined])
  assert.deepEqual([witness.last('guard').act, Math.round(witness.last('guard').rest / MIN)], ['shut', 30])
  const real = Date.now, at = real() + 6 * MIN
  Date.now = () => at
  try {
    const no = await t.join('だれか', { room: null })
    assert.deepEqual([no.closed, no.last('guard').act, no.last('welcome')], [4009, 'shut', undefined])
    const come = async pass => { const v = await t.line(); await v.say({ type: 'join', name: 'かぎ', pass }); return v.closed }
    assert.deepEqual([await come(hex(50)), await come('x'), await come(5), await come(key), await come(helper.key)], [4009, 4009, 4009, undefined, undefined])
    // The room can be entered as always, also after a sleep of the server.
    t.sleep()
    const again = await t.join('ひみつのひと', { keep: key })
    assert.equal(again.last('welcome').keep.role, 'keeper')
    assert.equal(again.last('welcome').town.shut.at, shut.at)
    await again.say({ type: 'keep', act: 'open' })
    assert.equal(again.last('town').shut, undefined)
    assert.equal((await t.join('だれか')).closed, undefined)
    await again.say({ type: 'keep', act: 'log' })
    assert.deepEqual(again.last('keep', 'log').log.slice(0, 2).map(l => [l.act, l.span]), [['open', undefined], ['shut', 30]])
    // And by itself: without anybody, without an alarm.
    await again.say({ type: 'keep', act: 'shut', wait: 1, span: 30 })
    Date.now = () => at + 20 * MIN
    assert.equal((await t.join('まだ', { room: null })).closed, 4009)
    Date.now = () => at + 32 * MIN
    assert.equal((await t.join('もう')).closed, undefined)
  } finally { Date.now = real }
  for (const m of [{ wait: 0 }, { span: 0 }, { span: null }, { span: 1e9 }]) await ask({ act: 'shut', wait: 1, span: 30, ...m })
  assert.equal(t.box.herald.one('townShut')?.until > Date.now() + 360 * MIN, false)
})

test('what is new: added, written anew, hidden and shown again, for everybody who asks', async () => {
  const { t, witness, k, ask } = await room(), { builtIn, updates, withNews, updatesHtml } = await import('../src/updates.js')
  const news = async () => (await (await t.box.fetch({ url: 'https://x/news', headers: new Headers() })).json()).news
  assert.deepEqual(await news(), [])
  await ask({ act: 'newsput', date: updates[0].date, ja: ['新しい<店>', ['一つ', '二つ']], en: ['A new <shop>', ['One', 'Two']] })
  const [one] = await news()
  assert.deepEqual([one.ja, one.en, Object.keys(one).sort()], [['新しい<店>', ['一つ', '二つ']], ['A new <shop>', ['One', 'Two']], ['date', 'en', 'id', 'ja']])
  assert.deepEqual(k.last('keep', 'news').news, [one])
  assert.equal(witness.all('keep').length, 0)
  let list = withNews(await news())
  assert.equal(list.length, updates.length + 1)
  assert.equal(list[0].id, one.id)
  assert(updatesHtml('ja', 0, 1, list).includes('新しい&lt;店&gt;'))
  // One that came with the page: its number stays when newer ones are put before it.
  const old = builtIn(updates.length - 1)
  assert.equal(old, 'b1')
  await ask({ act: 'newsput', id: old, date: updates.at(-1).date, ja: ['なおした', ['これだけ']] })
  list = withNews(await news())
  assert.deepEqual([list.length, list.at(-1).ja[0], list.at(-1).en], [updates.length + 1, 'なおした', undefined])
  assert(updatesHtml('en', list.length - 1, list.length, list).includes('なおした'))
  await ask({ act: 'newsdrop', id: old })
  assert.equal(withNews(await news()).length, updates.length)
  await ask({ act: 'newsback', id: old })
  assert.deepEqual(withNews(await news()).at(-1).ja, updates.at(-1).ja)
  await ask({ act: 'newsput', id: one.id, date: '2026-12-20', ja: ['日付もかえた', []] })
  assert.equal(withNews(await news()).findIndex(n => n.id === one.id) > 0, true)
  await ask({ act: 'newsdrop', id: one.id })
  assert.deepEqual(await news(), [])
  for (const m of [{ date: '2027-02-30' }, { date: '2999-01-01' }, { date: 'x' }, { ja: ['', []] }, { ja: ['題', ['']] }, { ja: ['題', Array(linesInNews + 1).fill('行')] }, { ja: '題' }, { id: 'nobody' }, { id: '__proto__' }, { en: ['', []] }]) await ask({ act: 'newsput', date: '2027-01-02', ja: ['題', []], ...m })
  assert.deepEqual(await news(), [])
  const box = t.box.herald
  box.keep.save({ townNews: Array.from({ length: newsMost }, (_, i) => ({ id: 'n' + i, date: '2027-01-01', ja: ['題', []] })) })
  await later(t, 0)
  await ask({ act: 'newsput', date: '2027-01-02', ja: ['題', []] })
  assert.equal((await news()).length, newsMost)
})

test('the English is drafted by the interpreter of the town, within its free allowance', async () => {
  const { t, k, ask } = await room(), asked = []
  await ask({ act: 'draft', what: 'note', lines: ['こんばんは、みなさん'] })
  assert.match(k.last('keep', 'no').text, /自動翻訳を使えません/)
  t.box.words.ai = { run: async (model, { messages }) => { asked.push(messages); return { response: 'Good evening, everybody', usage: { prompt_tokens: 100, completion_tokens: 10 } } } }
  await ask({ act: 'draft', what: 'news', lines: ['こんばんは、みなさん', '24 h'] })
  assert.deepEqual(k.last('keep', 'drafted'), { type: 'keep', act: 'drafted', what: 'news', lines: ['Good evening, everybody', '24 h'] })
  assert.equal(asked.length, 1)
  assert.match(asked[0][0].content, /notices that the keeper/)
  await ask({ act: 'draft', what: 'news', lines: [''] })
  await ask({ act: 'draft', what: 'news', lines: Array(20).fill('あいう') })
  assert.equal(asked.length, 1)
  t.box.words.spend(Date.now(), 99999)
  await ask({ act: 'draft', what: 'note', lines: ['べつの文です'] })
  assert.match(k.last('keep', 'no').text, /今日の自動翻訳はここまで/)
  assert.equal(asked.length, 1)
})

test('somebody\'s broadcast can be ended; they are told, and may begin again', async () => {
  const { t, witness, k, ask } = await room()
  await ask({ act: 'uncast', id: witness.id })
  assert.match(k.last('keep', 'no').text, /配信していません/)
  await witness.say({ type: 'live', op: 'room', room: 'plaza' })
  await witness.say({ type: 'pose', x: 0, z: -14, dir: 0, action: 'idle', avatar: 0, move: 0, seat: -1 })
  await witness.say({ type: 'live', op: 'start', video: false, channel: 1 })
  assert.equal(k.last('live', undefined).channels?.length, 1)
  await ask({ act: 'uncast', id: witness.id })
  assert.deepEqual(witness.all('live').at(-1), { type: 'live', op: 'status', channels: [] })
  assert.match(witness.last('notice').text, /配信を終わらせました/)
  await witness.say({ type: 'live', op: 'start', video: false, channel: 1 })
  assert.equal(witness.all('live').at(-1).channels.length, 1)
  await ask({ act: 'log' })
  assert.deepEqual([k.last('keep', 'log').log[0].act, k.last('keep', 'log').log[0].name], ['uncast', 'みはり'])
})

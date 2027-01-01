import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { english, list } from '../src/english.js'
import { dayText, updates, updatesHtml } from '../src/updates.js'
import { sections } from '../tools/guide-en.mjs'

const jp = /[ぁ-んァ-ヶ一-龠]/
const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8')
const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8')

test('the entry screen and the buttons of the page have an English for all they say', () => {
  const body = html.slice(html.indexOf('<body')).replace(/<script[^]*?<\/script>|<!--[^]*?-->/g, '')
  const said = [...body.matchAll(/>([^<>]+)</g), ...body.matchAll(/(?:placeholder|title|aria-label)="([^"]+)"/g)].map(m => m[1].trim()).filter(s => jp.test(s))
  assert.ok(said.length > 40)
  assert.deepEqual(said.filter(s => jp.test(english(s))), [])
})

test('the places of the warp, the rows of the help and the numbers of people are in English', async () => {
  const { placeOf, areaName } = await import('../src/chat-area.js')
  assert.equal(typeof placeOf, 'function')
  assert.equal(typeof areaName, 'function')
  const help = main.slice(main.indexOf("$('help').onclick"), main.indexOf("$('helpUpdates')"))
  const rows = [...help.matchAll(/^\s*\['([^']+)', '([^']+)'\]/gm)].flatMap(m => [m[1], m[2]]).filter(s => jp.test(s))
  assert.ok(rows.length > 20)
  assert.deepEqual(rows.filter(s => jp.test(english(s))), [])
  assert.equal(english('1人'), '1 person')
  assert.equal(english('3人・配信中 1人　NPC 4'), '3 people ・ 1 live　NPC 4')
  assert.equal(english('現在地　2人　NPC 0'), 'You are here　2 people　NPC 0')
  assert.equal(english('時計堂 に入る　E'), 'Enter Clock Shop　E')
  assert.equal(english('海に入る　E'), 'Go into the sea　E')
  assert.equal(english('参加者 3人 ▾'), '3 online ▾')
  assert.equal(english('ライブ配信 1 ▾'), 'Live streams 1 ▾')
  assert.equal(english('高台　2ch　みどり'), 'The Hill　2ch　みどり')
  assert.equal(english('音声のみ　0/20人視聴　移動 →'), 'Audio　0/20 listening　Go →')
  assert.equal(english('東京の天気：晴れ 8℃（14:15更新）'), 'Tokyo: Sunny, 8 °C (updated 14:15)')
})

test('what has no English stays, and a name inside a line is never translated', () => {
  assert.equal(english('ここにしか無い言葉'), 'ここにしか無い言葉')
  assert.equal(english('hello'), 'hello')
  assert.equal(english('灯台 が参加しました'), '灯台 joined')
  assert.equal(english(''), '')
  for (const [ja, en] of Object.entries(list)) assert.ok(en && (!jp.test(en) || ja.includes('Language')), ja)
})

test('the updates are complete in both languages, newest first', () => {
  for (const u of updates) {
    assert.match(u.date, /^\d{4}-\d\d-\d\d$/)
    assert.equal(u.ja[1].length, u.en[1].length, u.date)
    assert.ok(!jp.test(JSON.stringify(u.en)), u.date)
  }
  assert.equal(updates.length, 15)
  const dates = updates.map(u => u.date)
  assert.deepEqual(dates, [...dates].sort().reverse())
  assert.equal(dayText('2027-01-01', 'ja'), '2027年1月1日')
  assert.equal(dayText('2026-12-05', 'en'), 'Dec 5, 2026')
  assert.equal(updatesHtml('en', 0, 2).match(/<article>/g).length, 2)
})

test('neither the updates nor the English give away what is meant to be discovered', () => {
  const told = JSON.stringify(updates) + JSON.stringify(list)
  for (const word of ['赤い本', '隠し扉', '地下室', '宝箱', '隠しカセット', '裏技', '揺ら', '漁', 'ツボ', 'おつり口', 'すきま']) assert.ok(!told.includes(word), word)
  const abroad = (JSON.stringify(updates.map(u => u.en)) + JSON.stringify(Object.values(list)) + JSON.stringify(sections)).toLowerCase()
  for (const word of ['hidden door', 'hidden room', 'red book', 'secret door', 'basement', 'shake the', 'tilt', 'rummage', 'vase', 'coin return']) assert.ok(!abroad.includes(word), word)
})

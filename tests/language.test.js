import { turnedAway } from '../src/guard.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { english, learn, list, resident } from '../src/english.js'
import town from '../src/english-town.js'
import games from '../src/english-games.js'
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
  assert.equal(updates.length, 30)
  const dates = updates.map(u => u.date)
  assert.deepEqual(dates, [...dates].sort().reverse())
  assert.equal(dayText('2027-01-01', 'ja'), '2027年1月1日')
  assert.equal(dayText('2026-12-05', 'en'), 'Dec 5, 2026')
  assert.equal(updatesHtml('en', 0, 2).match(/<article /g).length, 2)
})

test('neither the updates nor the English give away what is meant to be discovered', () => {
  const told = JSON.stringify(updates) + JSON.stringify(list)
  for (const word of ['赤い本', '隠し扉', '地下室', '宝箱', '隠しカセット', '裏技', '揺ら', '漁', 'ツボ', 'おつり口', 'すきま']) assert.ok(!told.includes(word), word)
  const abroad = (JSON.stringify(updates.map(u => u.en)) + JSON.stringify(Object.values(list)) + JSON.stringify(sections)).toLowerCase()
  for (const word of ['hidden door', 'hidden room', 'red book', 'secret door', 'basement', 'shake the', 'tilt', 'rummage', 'vase', 'coin return']) assert.ok(!abroad.includes(word), word)
})

// From here on with the long lists, as on a page shown in English.
test('the long lists are well formed: one English for each line, and it uses what the Japanese holds', () => {
  const seen = new Set()
  for (const row of (town + games).split('\n')) {
    if (!row || row.startsWith('//')) continue
    const cut = row.indexOf(' | '), ja = row.slice(0, cut), en = row.slice(cut + 3)
    assert.ok(cut > 0, row)
    const held = ja.match(/[#*@]/g)?.length ?? 0
    for (const [, n] of en.matchAll(/\$(\d)/g)) assert.ok(+n <= held || en.includes('$10'), row)
    assert.ok(!jp.test(en), row)
    seen.add(ja)
  }
  assert.ok(seen.size > 2500)
})

test('notices, shops and games are in English once the long lists are there', () => {
  const found = 'まき貝を拾った！（はじめて）　港の雑貨店で1ポイ'
  assert.equal(english(found), found)
  learn(town)
  learn(games)
  const said = {
    [found]: 'You found: Spiral shell! (your first)　1 Poi at Harbor General Store',
    'ゲームカセット「すし積み」を拾った！　ハッカーのアジトのゲーム機で遊べます': 'You picked up the game cartridge “Sushi Stack”! Play it on the console in the Hackers\' Den',
    '街角の自販機': 'Corner vending machine', '好きな飲み物をどうぞ。当たりが出たらもう1本！': 'Take any drink you like. Win and you get another one!',
    '空いろソーダ': 'Sky soda', 'おつり口': 'Coin return', '下のすきま': 'Gap underneath',
    '空いろソーダ を手に取った': 'You took a Sky soda', 'あと 3 口 ・ 当たりのもう1本あり': '3 sips left ・ you have another one',
    'むぎに見てきたことを話す': 'Tell Mugi what you saw',
    'しげ「竿は貸すよ。桟橋の先まで行って、海に向かって投げるんだ」': 'Shige: “I\'ll lend you a rod. Go to the end of the pier and cast towards the sea”',
    '観戦中　王手　Alice の番　42手': 'Watching　Check　Alice\'s turn　42 moves', 'ヒント　▲７六歩。光っている駒を動かします。': 'Hint: ▲P 7-6. Move the shining piece.',
    '1位！　120点': '1st place!　120 points', '5マス　カニ1匹': '5 squares　1 crab', 'メダル 1枚': '1 medal',
  }
  for (const [ja, en] of Object.entries(said)) assert.equal(english(ja), en)
})

test('names of visitors stay as they are, those of residents are written in Latin letters', () => {
  assert.equal(english('みどりの番'), 'みどり\'s turn')
  assert.equal(english('ボブの番'), 'Bob\'s turn')
  assert.equal(english('花 から 50ポイもらった'), 'You received 50 Poi from 花')
  assert.equal(english('歌う人　みどり　あと3秒'), 'Singing: みどり　3 s left')
  assert.equal(resident('みどり（あなた）'), 'みどり (you)')
  assert.equal(resident('むぎ'), 'Mugi')
  assert.equal(english('ここにしか無い言葉'), 'ここにしか無い言葉')
})

test('the long lists keep quiet about what is meant to be discovered', () => {
  // The vending machine shows these two buttons to everybody.
  const told = (town + games).split('\n').filter(r => !r.startsWith('おつり口 | ') && !r.startsWith('下のすきま | ')).join('\n').toLowerCase()
  for (const word of ['赤い本', '隠し扉', '地下室', '隠しカセット', '裏技', '揺ら', '漁', 'ツボ', '落とし物', 'すきま', 'hidden door', 'hidden room', 'red book', 'secret door', 'basement', 'shake the', 'tilt', 'rummage', 'vase', 'coin return']) assert.ok(!told.includes(word), word)
})

test('the room of the keeper is in English too, sentence by sentence', async () => {
  learn(town)
  learn(games)
  const sheets = await readFile(new URL('../src/keep-panel.js', import.meta.url), 'utf8') + await readFile(new URL('../worker/keep.js', import.meta.url), 'utf8')
    + await readFile(new URL('../src/keep-go.js', import.meta.url), 'utf8') + await readFile(new URL('../src/keep-eye.js', import.meta.url), 'utf8') + await readFile(new URL('../src/keep-watch.js', import.meta.url), 'utf8') + await readFile(new URL('../worker/guard.js', import.meta.url), 'utf8')
    + await readFile(new URL('../src/keep-town.js', import.meta.url), 'utf8') + await readFile(new URL('../src/bulletin.js', import.meta.url), 'utf8') + await readFile(new URL('../worker/herald.js', import.meta.url), 'utf8')
  const said = [...sheets.replace(/^\s*\/\/.*$/gm, '').matchAll(/'([^'\n]*)'/g)].map(m => m[1].trim()).filter(s => jp.test(s))
  // Pieces that are put together with a number or a name before they are shown.
  const pieces = new Set(['残り', '分', '分のあいだ、街の上にある部屋で過ごせます。', 'は、招待を受けませんでした', '任命できるのは', '人までです', '一度に招待できるのは', '内容を確認して', '文字以内で送ってください',
    '時間', '日', '件', '人', '件あります。机のPCで見られます', '通報が', 'あと', '前に退出', '入室から', '街にいる人', 'が通報されました', 'の発言を止めて、確認を待っています', 'が「管理人へ」に書きました', 'ミュート中です。あと', 'で終わります。', 'いま、管理人が発言を止めています。', 'で話せるようになります', '止めておけるのは', '人までです。使わないものを解除してください',
    'は、街を出ました', '外にいる人', 'ここにいる人', '文字まで', 'を呼びました。返事を待っています', 'から、返事がありませんでした', 'が来てくれます', 'は、いまは行けないそうです', '名前を', '文字までで書いてください', '保存できるのは', 'か所までです。使わないものを消してください', 'ja',
    '分後', '秒後', '後', '発', '日本語（', '文字まで）', '中身（1行に1つ、', '行まで）', '人が視聴中', 'で打ち上げ', 'で始まります', 'で自動で終わります', 'でメンテナンスに入ります。始まると、いったん街の外に出ます。', 'で終わる予定です。いまは一人で歩けます。', '文字以内で書いてください', '一度に出せるお知らせは', '件までです。前のものを消してください', '題は', '文字、1行は', '文字、行は', '行までで書いてください', '足したり直したりできるのは', '件までです',
    // Goes out in both languages by itself.
    'もうすぐ海で花火が上がります。浜や高台からどうぞ'])
  assert.ok(said.length > 50)
  assert.deepEqual(said.filter(s => !pieces.has(s) && jp.test(english(s))), [])
  for (const s of ['残り 9分', '30分', '10分のあいだ、街の上にある部屋で過ごせます。', 'みずき は、招待を受けませんでした', '任命できるのは10人までです', '一度に招待できるのは6人までです', '街にいる人 3人', '入室から 12分', '入室から 2時間', '入室から 2日', '5分前に退出', '通報 2件', '確認待ち 1人', '通報が 2件あります。机のPCで見られます', 'みずき が通報されました', 'みずき の発言を止めて、確認を待っています', 'みずき が「管理人へ」に書きました', 'あと3日', 'あと5時間', '7日',
    'ミュート中です。あと9分で終わります。', 'いま、管理人が発言を止めています。', 'いま、管理人が発言を止めています。あと3時間で話せるようになります', '止めておけるのは200人までです。使わないものを解除してください', turnedAway({ act: 'kick' }), turnedAway({ act: 'ban' }), turnedAway({ act: 'ban', rest: 6e5 }), turnedAway({ act: 'ban', rest: 6e7 }), turnedAway({ act: 'ban', rest: 6e8 }),
    'みずき は、街を出ました', '外にいる人 3人', 'ここにいる人 2人', '12文字まで', 'みずき を呼びました。返事を待っています', 'みずき から、返事がありませんでした', 'みずき が来てくれます', 'みずき は、いまは行けないそうです', '名前を12文字までで書いてください', '保存できるのは24か所までです。使わないものを消してください', 'モニターを見る　E', 'あと5分でメンテナンスに入ります。始まると、いったん街の外に出ます。', '街はメンテナンス中です。あと29分で終わる予定です。いまは一人で歩けます。', '街はメンテナンス中です。あと3時間で終わる予定です。いまは一人で歩けます。', turnedAway({ act: 'shut', rest: 6e5 }), turnedAway({ act: 'shut', rest: 9e6 }), turnedAway({ act: 'shut' }), 'あと5分で打ち上げ', '8発', '30秒後', '3分後', '1時間後', '3人が視聴中', 'あと5分で始まります', 'あと29分で自動で終わります', 'あと3時間で自動で終わります', '日本語（120文字まで）', '中身（1行に1つ、8行まで）', '題は60文字、1行は120文字、行は8行までで書いてください', '一度に出せるお知らせは3件までです。前のものを消してください', '足したり直したりできるのは60件までです', '街の天気：雨（管理人が変えています）', 'いまは、管理人が街の時間を変えています（夜）', '街の時間・押すと次の時間帯へ', '窓から街を見る　E',
    '管理人のPCを使う　E', '街へ戻る　E', 'ロフトへ上がる　E']) assert.ok(!jp.test(english(s).replace('みずき', '')), s + ' → ' + english(s))
})

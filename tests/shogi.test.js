import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Board, startGame, move, resign, describe, encode, fromOf, toOf, upOf, dropOf, longest, PAWN, GOLD } from '../src/shogi.js'
import { choose } from '../src/shogi-mind.js'
import { Matches, shogiRules } from '../worker/matches.js'

const at = name => (9 - name[0]) + (name[1] - 1) * 9
const go = (from, to, up) => encode(at(from), at(to), up), drop = (kind, to) => encode(81 + kind, at(to))
const play = (sfen, ...list) => list.reduce((g, m) => { const n = move(g, m); assert.ok(n, 'refused ' + m); return n }, { ...startGame(), at: sfen, turn: sfen.split(' ')[1] === 'b' ? 1 : 2 })
const lawful = (sfen, m) => new Board(sfen).legal().includes(m)
function count(b, depth) {
  const list = b.legal()
  if (depth === 1) return list.length
  let n = 0
  for (const m of list) { const taken = b.make(m); n += count(b, depth - 1); b.unmake(m, taken) }
  return n
}

test('合法手の数が、初形と込み入った局面で既知の値と一致する', () => {
  assert.deepEqual([1, 2, 3].map(d => count(new Board(), d)), [30, 900, 25470])
  const full = new Board('R8/2K1S1SSk/4B4/9/9/9/9/9/1L1L1L3 b RBGSNLP3g3n17p 1')
  assert.equal(count(full, 1), 593)
  for (const sfen of [new Board().sfen(), full.sfen()]) assert.equal(new Board(sfen).sfen(), sfen)
})

test('二歩、行き所のない駒、王手放置、打ち歩詰めは指せない', () => {
  const two = '4k4/9/9/9/9/9/P8/9/4K4 b PNL 1'
  assert.ok(!lawful(two, drop(PAWN, '95')))
  assert.ok(lawful(two, drop(PAWN, '85')))
  assert.ok(!lawful(two, drop(PAWN, '81')))
  assert.ok(!lawful(two, drop(2, '81')))
  assert.ok(!lawful(two, drop(3, '82')))
  assert.ok(lawful(two, drop(3, '83')))
  // A pawn on the last rank but one has to promote.
  const edge = '4k4/P8/9/9/9/9/9/9/4K4 b - 1'
  assert.ok(!lawful(edge, go('92', '91')))
  assert.ok(lawful(edge, go('92', '91', true)))
  const pinned = '4k4/4r4/9/9/9/9/9/4G4/4K4 b - 1'
  assert.ok(!lawful(pinned, go('58', '48')))
  assert.ok(lawful(pinned, go('58', '57')))
  // The king in the corner: a dropped pawn may not mate, a gold may.
  const corner = '7nk/7l1/7G1/9/9/9/9/9/4K4 b PG 1'.replace('7G1', '6+P1+P')
  const cramped = '7lk/7p1/9/8L/9/9/9/9/4K4 b PG 1'
  assert.equal(new Board(corner).turn, 1)
  assert.ok(!lawful(cramped, drop(PAWN, '12')) || !play(cramped, drop(PAWN, '12')).end)
  const mated = play(cramped, drop(GOLD, '12'))
  assert.equal(mated.end, '詰み')
  assert.equal(mated.winner, 1)
  assert.equal(mated.turn, 0)
  assert.equal(move(mated, go('59', '58')), null)
})

test('同じ局面が4回で引き分け、王手を続けた側は負け、投了、手の書き方', () => {
  let g = startGame(), n = 0
  const round = [go('28', '38'), go('82', '72'), go('38', '28'), go('72', '82')]
  while (g.turn) { g = move(g, round[n++ % 4]); assert.ok(g) }
  assert.deepEqual([g.ply, g.winner, g.end.includes('千日手')], [12, 0, true])
  // Rook checks along two files while the king steps back and forth.
  let c = { ...startGame(), at: '4k4/9/9/9/4R4/9/9/9/K8 b - 1' }
  c = move(c, go('55', '54'))
  const chase = [go('51', '41'), go('54', '44'), go('41', '51'), go('44', '54')]
  for (n = 0; c.turn; n++) { c = move(c, chase[n % 4]); assert.ok(c && n < 40) }
  assert.equal(c.winner, 2)
  assert.deepEqual([resign(startGame(), 1).winner, resign(startGame(), 1).end, resign(g, 1)], [2, '投了', null])
  assert.equal(describe(move(startGame(), go('77', '76')), startGame()), '▲７六歩')
  for (const bad of [null, 1.5, -1, 99999, '1', go('77', '75'), go('33', '34')]) assert.equal(move(startGame(), bad), null)
  assert.ok(longest >= 300)
  assert.deepEqual([fromOf, toOf, upOf, dropOf].map(f => f(go('88', '22', true))), [at('88'), at('22'), true, 0])
})

test('相手は3段階とも合法手だけを選び、強い相手は1手詰めを逃さない', () => {
  for (const level of [0, 1, 2]) {
    let g = startGame()
    for (let i = 0; i < 12 && g.turn; i++) {
      const m = choose(g, level, { time: 40 })
      assert.ok(new Board(g.at).legal().includes(m))
      g = move(g, m)
    }
  }
  const one = { ...startGame(), at: '4k4/9/4P4/9/9/9/9/9/4K4 b G 1' }
  for (const level of [1, 2]) assert.equal(move(one, choose(one, level, { time: 300 })).end, '詰み')
})

function table() {
  const events = [], errors = []
  const players = ['a', 'b', 'c'].map(id => ({
    readyState: 1, data: { id, name: id, pose: { avatar: 1 } },
    serializeAttachment(data) { this.data = structuredClone(data) },
    deserializeAttachment() { return structuredClone(this.data) },
    send(raw) { errors.push(JSON.parse(raw)) },
  }))
  const room = { members: () => players.filter(p => p.readyState === 1), broadcast: m => events.push(structuredClone(m)) }
  const current = rules => new Matches(room, ...(rules ? [rules] : [])).find()?.match
  const act = (i, what, extra = {}, rules = shogiRules, now = 1000) => {
    const ws = players[i]
    new Matches(room, ...(rules ? [rules] : [])).handle(ws, ws.deserializeAttachment(), { act: what, id: current(rules)?.id, ...extra }, now)
    return current(rules)
  }
  return { players, events, errors, act, current, room }
}

test('サーバーは手番と合法手だけを通し、観戦者の操作や投了を拒む。オセロと同時に開ける', () => {
  const { players, events, errors, act, current, room } = table()
  act(0, 'offer', { invite: 'b' })
  assert.equal(act(2, 'join').game, null)
  const begun = act(1, 'join')
  assert.deepEqual(begun.game, startGame())
  const first = go('77', '76')
  for (const i of [1, 2]) assert.deepEqual(act(i, 'move', { at: first, ply: 0 }), begun)
  for (const bad of [go('77', '75'), 'x', null, { a: 1 }]) assert.deepEqual(act(0, 'move', { at: bad, ply: 0 }), begun)
  assert.deepEqual(act(2, 'resign', { ply: 0 }), begun)
  assert.ok(errors.every(e => e.type === 'shogiError'))
  assert.equal(act(0, 'move', { at: first, ply: 0 }).game.turn, 2)
  assert.ok(events.every(e => e.type === 'shogi'))
  // The same host may keep a reversi table as well, and neither disturbs the other.
  const other = act(2, 'offer', {}, null)
  assert.equal(current().players[0].id, 'c')
  assert.equal(current(shogiRules).players.length, 2)
  assert.notEqual(other.id, current(shogiRules).id)
  const over = act(0, 'resign', { ply: 1 })
  assert.deepEqual([over.game.end, over.game.winner, over.game.turn], ['投了', 2, 0])
  act(0, 'again')
  assert.deepEqual(act(1, 'again').players.map(p => p.id), ['b', 'a'])
  players[0].readyState = 3
  new Matches(room, shogiRules).leave(players[0], players[0].data)
  assert.equal(current(shogiRules), undefined)
  assert.equal(current().players[0].id, 'c')
})

test('長い対局でも、保存する量は接続1つの上限16KBに収まる', () => {
  const { players, act } = table()
  act(0, 'offer'); let m = act(1, 'join')
  for (let i = 0; i < 160 && m.game.turn; i++) {
    const g = m.game
    m = act(g.turn - 1, 'move', { at: choose(g, 0, { time: 5 }), ply: g.ply })
  }
  assert.ok(m.game.ply > 30)
  assert.ok(JSON.stringify(players[0].data).length < 6000)
})

test('盤の席3つの並びは対局画面の決まりと同じで、観戦の立ち位置は竹垣の内側にある', async () => {
  const [view, ui, shrine] = await Promise.all(['shogi-view', 'shogi-ui', 'shrine'].map(n => readFile(new URL('../src/' + n + '.js', import.meta.url), 'utf8')))
  const x = +view.match(/site = \{ x: (-[\d.]+), z: -29\.8 \}/)[1]
  assert.match(shrine, /\[\[site\.x,-28\.7,face\],\[site\.x-1\.1,-29\.8,half\],\[site\.x,-30\.9,0\]\]/)
  const dx = +ui.match(/watcher = \{ x: site\.x - ([\d.]+)/)[1]
  assert.ok(x - dx > -61.8 && x - dx < -48.6)
})

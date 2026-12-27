import test from 'node:test'
import assert from 'node:assert/strict'
import { seeded } from '../src/retro/kit.js'
import dash, { street, tile } from '../src/retro/dash.js'
import bricks from '../src/retro/bricks.js'
import space from '../src/retro/space.js'
import sushi, { eaten, settle } from '../src/retro/sushi.js'
import maze, { open, plan } from '../src/retro/maze.js'
import cross, { homes } from '../src/retro/cross.js'
import moon, { reach } from '../src/retro/moon.js'
import { carts } from '../src/den-plan.js'

const none = { l: false, r: false, u: false, d: false, a: false, b: false }
// Holds what the player wants and says what is newly pressed, like the page does.
function play(game, brain, steps, seed = 1) {
  const s = game.create(seeded(seed))
  let was = none
  for (let i = 0; i < steps && !s.over; i++) {
    const now = { ...none, ...brain(s, i) }
    s.step({ ...now, A: now.a && !was.a, B: now.b && !was.b, L: now.l && !was.l, R: now.r && !was.r, U: now.u && !was.u, D: now.d && !was.d })
    was = now
  }
  return s
}

test('every cartridge has a game of its own', () => {
  assert.deepEqual([dash, bricks, space, sushi, maze, cross, moon].map(g => g.id), carts.map(c => c.id))
  for (const g of [dash, bricks, space, sushi, maze, cross, moon]) assert.ok(g.help.length > 10)
})
test('the three streets of ネコ丸ダッシュ have no gap or step that is too much, and can be run to the end', () => {
  for (const stage of [0, 1, 2]) {
    const { high } = street(stage)
    let gap = 0, last = high[0]
    for (const h of high) {
      if (!h) { gap++; continue }
      assert.ok(gap <= 4 && h - last <= 2, `stage ${stage}: gap ${gap}, step ${h - last}`)
      gap = 0
      last = h
    }
  }
  let hold = 0
  const s = play(dash, s => {
    const { me, spikes, foes, floor } = s.see(), feet = me.y + me.h, ahead = k => floor(me.x + me.w + k)
    const need = ahead(2) > feet + 40 || [4, 12, 20].some(k => ahead(k) < feet - 4) || spikes.some(p => p.x > me.x && p.x - me.x < 30) || foes.some(f => !f.gone && f.x > me.x - 4 && f.x - me.x < 34 && Math.abs(f.y - me.y) < 24)
    if (me.on && need && !hold) hold = 24
    if (hold) hold--
    return { r: true, a: hold > 2 }
  }, 60 * 240)
  assert.equal(s.won, true, 'stage ' + s.stage + ' lives ' + s.lives)
  assert.ok(s.score > 1500)
})
test('レンガくずし: who follows the ball clears walls, who does nothing loses', () => {
  const s = play(bricks, s => { const { x, balls, held } = s.see(), b = [...balls].sort((a, b) => b.y - a.y)[0], to = b.x + Math.sin(s.t * .01) * 13; return { a: held && s.t % 20 === 0, l: to < x - 3, r: to > x + 3, b: Math.abs(to - x) > 30 } }, 60 * 400)
  assert.ok(s.stage >= 1 && s.score > 700, 'stage ' + s.stage)
  const idle = play(bricks, s => ({ a: s.t % 30 === 0 }), 60 * 200)
  assert.equal(idle.over, true)
})
test('宇宙ねこ出撃: waves come and go, and the large one can be beaten', () => {
  let far = 0
  for (let seed = 1; seed < 7; seed++) {
    const s = play(space, s => {
      const { me, foes, shells, boss } = s.see(), t = boss ? boss.x + 24 : foes.length ? foes.reduce((a, b) => a.y > b.y ? a : b).x + 5 : 128
      const danger = shells.find(b => Math.abs(b.x - me.x - 7) < 14 && b.y < me.y + 8 && me.y - b.y < 46)
      const to = danger ? me.x + (danger.x > me.x + 7 ? -20 : 20) : t - 7
      return { a: true, l: to < me.x - 2, r: to > me.x + 2 }
    }, 60 * 150, seed)
    far = Math.max(far, s.stage)
  }
  assert.ok(far > 3, 'reached wave ' + far)
})
test('すし積み: three in a line are eaten along every direction, and the rest comes down', () => {
  const grid = Array.from({ length: 11 }, () => Array(7).fill(0))
  for (const [r, c, k] of [[10, 0, 1], [10, 1, 1], [10, 2, 1], [9, 0, 2], [8, 1, 0]]) grid[r][c] = k
  assert.deepEqual([...eaten(grid)].sort((a, b) => a - b), [70, 71, 72])
  for (const k of eaten(grid)) grid[Math.floor(k / 7)][k % 7] = 0
  settle(grid)
  assert.equal(grid[10][0], 2)
  const slope = Array.from({ length: 11 }, () => Array(7).fill(0))
  slope[10][0] = slope[9][1] = slope[8][2] = 4
  assert.equal(eaten(slope).size, 3)
  const s = play(sushi, s => ({ d: s.t % 40 > 6, l: s.t % 31 === 0, r: s.t % 47 === 0, a: s.t % 13 === 0 }), 60 * 120, 3)
  assert.equal(s.over, true, 'a careless cook is full at some time')
  assert.ok(s.score >= 0 && Number.isInteger(s.score))
})
test('ねずみ迷路: all the cheese can be reached, and the cats catch who stands still', () => {
  assert.ok(plan.every(l => l.length === 19))
  const seen = new Set(), next = [[9, 11]]
  while (next.length) { const [c, r] = next.pop(), k = c + ',' + r; if (seen.has(k) || !open(c, r)) continue; seen.add(k); next.push([c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]) }
  plan.forEach((l, r) => [...l].forEach((k, c) => { if (k !== '#') assert.ok(seen.has(c + ',' + r), c + ',' + r) }))
  const idle = play(maze, () => ({}), 60 * 90)
  assert.equal(idle.over, true)
  // Somebody who goes for the nearest cheese, away from cats.
  let most = 0
  for (let seed = 1; seed < 6; seed++) most = Math.max(most, play(maze, s => {
    const { me, cats, food, sleepy } = s.see(), key = (c, r) => r * 19 + c, next = [[1, 0, 'r'], [-1, 0, 'l'], [0, 1, 'd'], [0, -1, 'u']]
    if (me.x !== me.c * 12 || me.y !== me.r * 12) return {}
    // How soon a cat could be anywhere; the mouse goes only where it is first.
    const paws = new Map(), queue = sleepy > 60 ? [] : cats.map(p => [p.c, p.r])
    for (const [c, r] of queue) paws.set(key(c, r), 0)
    for (const [c, r] of queue) for (const [a, b] of next) if (open(c + a, r + b) && !paws.has(key(c + a, r + b))) { paws.set(key(c + a, r + b), paws.get(key(c, r)) + 1); queue.push([c + a, r + b]) }
    const own = [[me.c, me.r, null, 0]], done = new Set([key(me.c, me.r)])
    let safe = null, far = -1
    for (const [c, r, first, n] of own) {
      if (first && food[r][c]) return { [first]: true }
      const room = paws.get(key(c, r)) ?? 99
      if (first && room - n > far) { far = room - n; safe = first }
      for (const [a, b, d] of next) { const k = key(c + a, r + b); if (!open(c + a, r + b) || done.has(k) || (paws.get(k) ?? 99) < n + 3) continue; done.add(k); own.push([c + a, r + b, first ?? d, n + 1]) }
    }
    return safe ? { [safe]: true } : {}
  }, 60 * 120, seed).stage)
  assert.ok(most > 1, 'reached floor ' + most)
})
test('ネコ横断: letters arrive for who looks where things will be', () => {
  const s = play(cross, s => {
    const { me, things, full } = s.see()
    if (me.hop) return {}
    const clear = (r, x, dt) => { const mid = x + 8, on = things(r, s.t + dt).some(o => mid > o.x - 1 && mid < o.x + o.w + 1); return r > 0 && r < 5 ? things(r, s.t + dt).some(o => mid > o.x + 3 && mid < o.x + o.w - 3) : r > 5 && r < 10 ? !on && !things(r, s.t + dt).some(o => mid > o.x - 9 && mid < o.x + o.w + 9) : true }
    if (s.t % 2) return {}
    if (me.r === 1) { const near = homes.some((x, k) => !full[k] && Math.abs(x - me.x) < 9); return near ? { u: true } : {} }
    return [3, 6, 9].every(dt => clear(me.r - 1, me.x, dt)) ? { u: true } : {}
  }, 60 * 240)
  assert.ok(s.score > 200, 'score ' + s.score + ' stage ' + s.stage)
})
test('月までジャンプ: the next cloud is always within reach', () => {
  for (let seed = 1; seed < 9; seed++) {
    const s = moon.create(seeded(seed)), { clouds } = s.see(), firm = clouds.filter(c => c.kind !== 'thin').map(c => c.y).sort((a, b) => a - b)
    for (let i = 1; i < firm.length; i++) assert.ok(firm[i] - firm[i - 1] < reach * .9, seed + ': ' + (firm[i] - firm[i - 1]) + ' of ' + reach)
  }
  let most = 0
  for (let seed = 1; seed < 7; seed++) most = Math.max(most, play(moon, s => {
    // The highest cloud that can be flown to, round the edge of the picture as well.
    const { me, clouds, eye } = s.see(), best = clouds.filter(c => !c.gone && c.y > eye - 4).sort((a, b) => b.y - a.y)
    for (const c of best) {
      const root = me.vy * me.vy - .3 * (c.y - me.y)
      if (root < 1) continue
      const time = Math.floor((me.vy + Math.sqrt(root)) / .15) - 1, d = ((c.x + c.w / 2 - me.x - 8) % 256 + 384) % 256 - 128, way = Math.sign(d)
      let x = 0, v = me.vx
      for (let k = 0; k < time; k++) { v += Math.max(-.2, Math.min(.2, way * 2.5 - v)); x += v }
      if (x * way < Math.abs(d) - c.w / 2) continue
      const left = d - me.vx * Math.abs(me.vx) / .4
      return { l: left < -3, r: left > 3 }
    }
    return {}
  }, 60 * 200, seed).score)
  assert.ok(most > 400, 'climbed ' + most)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { richNames } from '../tools/model.mjs'
import { effects } from '../src/dj-fx.js'

const { player, mixer } = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'assets', 'dj', 'gear.json'), 'utf8'))

test('the players and the mixer have the controls of the real ones, each on its face', () => {
  for (const n of [...'ABCDEFGH'].map(c => 'cue' + c).concat('quantize', 'slip', 'jumpback', 'jumpon', 'sync', 'master', 'keysync')) assert(player.keys[n], n)
  for (const n of ['cue', 'play', 'in', 'out', 'reloop', 'beat4', 'beat8', 'mastertempo']) assert(player.rounds[n], n)
  for (const c of [1, 2, 3, 4]) {
    for (const n of ['input', 'trim', 'high', 'mid', 'low', 'color']) assert(mixer.knobs[n + c], n + c)
    for (const n of ['cueA', 'cueB', 'to']) assert(mixer.keys[n + c], n + c)
    assert(mixer.faders['vol' + c] && mixer.switches['assign' + c] && mixer.meters[c])
  }
  for (const n of ['space', 'dubecho', 'crush', 'sweep', 'noise', 'filter', 'fxlow', 'fxmid', 'fxhigh', 'toMaster']) assert(mixer.keys[n], n)
  // Real sizes in mm: half of the width, half of the depth.
  for (const [d, w, depth] of [[player, 172.3, 245.2], [mixer, 203.7, 229.2]]) for (const kind of ['keys', 'rounds', 'knobs', 'faders', 'switches']) for (const [n, [x, z]] of Object.entries(d[kind] ?? {})) assert(Math.abs(x) < w && Math.abs(z) < depth, n + ' ' + x + ' ' + z)
  assert.deepEqual(effects.map(e => e.name), mixer.effects)
})

test('no control lies under another one or under the screen of the player', () => {
  for (const [name, d] of [['player', player], ['mixer', mixer]]) {
    const all = [...Object.entries(d.keys).map(([n, [x, z, w, h, y, lean]]) => [n, x, z, w / 2, h / 2, lean, y]), ...Object.entries(d.rounds).map(([n, [x, z, r, , , out]]) => [n, x, z, Math.max(r, out), Math.max(r, out), 0]), ...Object.entries(d.knobs).map(([n, [x, z, r]]) => [n, x, z, r, r, 0]), ...Object.entries(d.faders).map(([n, [x, z, reach, up, w, h]]) => [n, x, z, up ? w / 2 : reach + h / 2, up ? reach + h / 2 : w / 2, 0])]
    if (d.dial) all.push(['dial', d.dial[0], d.dial[1], d.dial[2] + 4.2, d.dial[2] + 4.2, 1, d.dial[4]])
    all.forEach((a, i) => all.slice(i + 1).forEach(b => assert(Math.abs(a[1] - b[1]) >= a[3] + b[3] || Math.abs(a[2] - b[2]) >= a[4] + b[4], name + ': ' + a[0] + ' and ' + b[0])))
    if (!d.tilt) continue
    const [left, , right, front] = d.tilt[3]
    for (const [n, x, z, w, h, lean, y] of all) {
      if (!lean) assert(z - h >= front || x - w >= right + 2 || x + w <= left - 2, n + ' is beside the screen')
      // The glass of the screen is 1.1 mm high.
      else if (x + w > right) assert(y > 1.4, n + ' stands higher than the screen')
    }
  }
})

test('the models of the DJ gear are in the page', () => {
  for (const n of ['dj-player', 'dj-jog', 'dj-mixer', 'dj-knob', 'dj-fader', 'dj-switch']) assert(richNames.includes(n), n)
  for (const n of ['dj-disc', 'dj-arm']) assert(!richNames.includes(n), n)
})

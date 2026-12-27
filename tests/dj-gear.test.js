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
  assert.equal(new Set(mixer.effects).size, 14)
  // Those that the mixer of today does not have come later (docs/DJ_GEAR_PLAN.md).
  assert(effects.filter(e => mixer.effects.includes(e.name)).length >= 10)
})

test('the models of the DJ gear are in the page', () => {
  for (const n of ['dj-player', 'dj-jog', 'dj-mixer', 'dj-knob', 'dj-fader', 'dj-switch']) assert(richNames.includes(n), n)
  for (const n of ['dj-disc', 'dj-arm']) assert(!richNames.includes(n), n)
})

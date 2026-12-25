import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { areaName, areaOf, placeOf } from '../src/chat-area.js'
import { destinations, roomAt } from '../src/town.js'
import { say } from '../worker/say.js'

function crowd(...people) {
  const sockets = people.map((p, i) => {
    let state = { id: 'p' + i, posts: 0, ...p }
    return { heard: [], notices: [], serializeAttachment(v) { state = structuredClone(v) },
      deserializeAttachment: () => structuredClone(state) }
  })
  const town = { broadcast(event, except, only) {
    for (const s of sockets) if (s !== except && (!only || only(s.deserializeAttachment()))) s.heard.push(event)
  } }
  const speak = (i, text, scope, extra) => say(town, sockets[i], sockets[i].deserializeAttachment(),
    { type: 'say', text, scope, ...extra }, text, (t) => sockets[i].notices.push(t))
  return { sockets, speak, heard: () => sockets.map((s) => s.heard.map((e) => e.text).join()) }
}
const at = (x, z, room = roomAt(x, z)) => ({ room, pose: { room, x, z } })

test('every outdoor place has a name, and the north street is one place across two zones', () => {
  for (const d of [...destinations, { id: 'island', x: 55, z: -22 }]) assert.ok(areaName(areaOf(d.id, d.x, d.z)), d.name)
  assert.equal(roomAt(-10, -34), 'plaza')
  assert.equal(roomAt(-26, -34), 'arcade')
  assert.equal(areaOf('plaza', -10, -34), areaOf('arcade', -26, -34))
  assert.notEqual(areaOf('plaza', -2, -6), areaOf('plaza', -10, -34))
  assert.notEqual(areaOf('arcade', -33, -13), areaOf('arcade', -26, -34))
  // Rooms keep their own number, wherever their coordinates happen to be.
  assert.equal(areaOf('door12', 0, -90), 'door12')
  // The south street is one place from end to end, whatever the zone of the arcade does.
  for (const x of [-41, -23.5, -22.4, 5]) assert.equal(areaOf(roomAt(x, 64), x, 64), 'south', x)
  assert.equal(areaName('south'), '南通り')
  assert.notEqual(areaOf('street', 0, 13), 'south')
  assert.equal(placeOf({}), undefined)
  assert.equal(placeOf({ room: 'hill' }), 'hill')
})

test('a line for one place reaches that place only, and a town line reaches everybody', () => {
  const { speak, heard, sockets } = crowd(at(-2, -6), at(-4, -5), at(-10, -34), at(-26, -34), at(0, -90, 'door3'), at(1, -90, 'door4'), {})
  speak(0, '広場', 'here')
  assert.deepEqual(heard(), ['広場', '広場', '', '', '', '', ''])
  speak(3, '北', 'here')
  assert.deepEqual(heard(), ['広場', '広場', '北', '北', '', '', ''])
  speak(4, '店', 'here')
  assert.deepEqual(heard(), ['広場', '広場', '北', '北', '店', '', ''])
  speak(5, '街')
  assert.ok(sockets.every((s) => s.heard.at(-1).text === '街' && s.heard.at(-1).scope === undefined))
  assert.equal(sockets[0].heard[0].scope, 'here')
})

test('the message cannot choose another place, and nothing is sent when the place is unknown', () => {
  const { speak, heard, sockets } = crowd(at(-2, -6), at(0, -90, 'door3'), {})
  speak(0, 'a', 'here', { room: 'door3', area: 'door3' })
  assert.deepEqual(heard(), ['a', '', ''])
  speak(0, 'b', 'door3')
  speak(0, 'b', null)
  speak(2, 'c', 'here')
  assert.deepEqual(heard(), ['a', '', ''])
  assert.equal(sockets[2].notices.length, 1)
})

test('both kinds share one limit and can be reported', () => {
  const { speak, sockets } = crowd(at(-2, -6))
  for (let i = 0; i < 7; i++) speak(0, 'n' + i, i % 2 ? 'here' : undefined)
  assert.equal(sockets[0].heard.length, 5)
  assert.equal(sockets[0].notices.length, 2)
  assert.deepEqual(sockets[0].deserializeAttachment().recent.map((r) => r.text), ['n3', 'n4'])
})

test('the page hides the place tab when the server cannot keep a line to one place', () => {
  const page = readFileSync(new URL('../src/town-chat.js', import.meta.url), 'utf8')
  assert.match(page, /tabs\.here\.hidden = !m\.areas/)
  assert.match(readFileSync(new URL('../worker/town.js', import.meta.url), 'utf8'), /areas: true/)
})

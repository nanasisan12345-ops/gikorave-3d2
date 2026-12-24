import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

// Windows lets people switch its own animation effects off, and browsers report that as a wish
// for less motion. The town is meant to move all the same.
test('nothing in the town stands still because of the animation setting of the system', () => {
  for (const name of readdirSync('src').filter(n => /\.(js|css|html)$/.test(n)))
    assert.doesNotMatch(readFileSync('src/' + name, 'utf8'), /prefers-reduced-motion/, name)
})

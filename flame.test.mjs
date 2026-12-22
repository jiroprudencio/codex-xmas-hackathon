import test from 'node:test'
import {Round} from './app/dist/round.mjs'
import assert from 'node:assert/strict'

test('the flame and sparks stay inside the chart at high levels without moving the cursor', async t => {
  // Track vertical bounds of the translated artwork in CSS pixels.
  let origin, scale, top, cursor
  function point(x, y) {
    if (origin !== undefined) top = Math.min(top, origin + y * scale)
  }
  const ctx = {
    setTransform() {}, clearRect() {}, beginPath() {}, fill() {}, stroke() {}, save() {},
    translate(x, y) { origin = y },
    scale(x, y) { scale = y },
    moveTo: point, lineTo: point, fillRect: point,
    restore() { origin = undefined },
    arc(x, y, radius) { cursor = {x, y, radius} }
  }
  const canvas = {getContext: () => ctx}
  globalThis.document = {getElementById: () => canvas}
  globalThis.devicePixelRatio = 1
  t.after(() => {
    delete globalThis.document
    delete globalThis.devicePixelRatio
  })
  const {chart} = await import('./app/dist/chart.mjs')
  for (const [width, height] of [[740, 101], [288, 64], [325, 72], [994, 136], [1194, 163]]) {
    canvas.clientWidth = width
    canvas.clientHeight = height
    for (const live of [80, 92]) {
      const round = Object.assign(new Round(), {live, waveTime: 9.6, left: 80.4})
      chart(round, false)
      const expected = cursor
      for (const reduced of [false, true]) {
        for (const left of [80, 80.2, 80.4]) {
          top = Infinity
          round.left = left
          round.streak = 5
          chart(round, reduced)
          assert.deepEqual(cursor, expected)
          assert.ok(top >= 0, `Flame clipped at ${width}×${height}, ${live}% (top ${top})`)
          assert.ok(top < cursor.y - cursor.radius, 'Flame must extend above the dot')
        }
      }
    }
  }
})

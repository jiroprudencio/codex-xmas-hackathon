import test from 'node:test'
import assert from 'node:assert/strict'
import { Round, targetAt } from './app/dist/round.mjs'

function play(r, seconds, volume) {
  for (let i = 0; i < Math.round(seconds * 100); i++) {
    r.tick(.01, volume ?? r.target / 100)
  }
}

function reach(r, phase) {
  while (r.phase !== phase && !r.summary) {
    r.tick(.01, r.phase === 'ship' ? r.target / 100 : 0)
  }
  assert.equal(r.phase, phase)
}

test('brief dips reset on recovery, sustained misses print at most once every three seconds', () => {
  const r = new Round()
  play(r, .55, 0)
  play(r, .1)
  play(r, .59, 0)
  assert.equal(r.tickets, 0)
  play(r, .01, 0)
  assert.equal(r.tickets, 1)
  assert.equal(r.printing, true)
  play(r, 1.59, 0)
  assert.equal(r.printing, true)
  play(r, .02, 0)
  assert.equal(r.printing, false)
  play(r, 1.38, 0)
  assert.equal(r.tickets, 1)
  play(r, .02, 0)
  assert.equal(r.tickets, 2)
  play(r, .1)
  play(r, .8, 0)
  assert.equal(r.tickets, 2)
  assert.equal(r.reviews, 0)
  assert.equal(new Round().tickets, 0)
})

test('build jobs rotate every five shipping seconds and pause during checkpoints', () => {
  const r = new Round()
  const first = r.job
  assert.match(first, /\S/)
  play(r, 4.99)
  assert.equal(r.job, first)
  play(r, .02)
  assert.notEqual(r.job, first)
  reach(r, 'conflict')
  const held = r.job
  play(r, 6, 0)
  assert.equal(r.job, held)
  assert.equal(r.tickets, 0)
  assert.equal(new Round().job, first)
})

test('panic starts at 50% and ends after three seconds even across a quick resolution', () => {
  const r = new Round()
  assert.equal(r.panic, false)
  reach(r, 'conflict')
  assert.equal(r.progress, 50)
  assert.equal(r.panic, true)
  play(r, .5, 0)
  for (let i = 0; i < 3; i++) r.clap()
  assert.equal(r.phase, 'ship')
  play(r, 2.49)
  assert.equal(r.panic, true)
  play(r, .02)
  assert.equal(r.panic, false)
  assert.ok(r.progress > 50)
})

test('a printed bug previews a single 100% peak and the chart matches subsequent targets', () => {
  const r = new Round()
  play(r, .59, 0)
  assert.equal(r.targetAfter(1.75), targetAt(r.waveTime + 1.75))
  play(r, .01, 0)
  assert.equal(r.printing, true)
  const forecast = Array.from({length: 61}, (_, i) => r.targetAfter(i / 20))
  for (let i = 0; i <= 11; i++) assert.equal(forecast[i], targetAt(r.waveTime + i / 20))
  for (let i = 31; i <= 39; i++) assert.equal(forecast[i], 100)
  assert.equal(forecast[59], targetAt(r.waveTime + 2.95))
  for (let i = 1; i < forecast.length; i++) {
    assert.ok(Math.abs(forecast[i] - forecast[i - 1]) <= 7, 'No abrupt jumps at the cursor')
    play(r, .05)
    assert.ok(Math.abs(r.target - forecast[i]) <= 1)
  }
})

test('number keys can earn full credit through a ticket peak without triggering another ticket', () => {
  const r = new Round()
  play(r, .6, 0)
  let peak = 0
  for (let i = 0; i < 30; i++) {
    // Aim for the middle of each 100 ms interval, using only keys 0 to 9.
    const key = Math.min(9, Math.round(r.targetAfter(.05) / 10))
    play(r, .1, key / 10)
    peak = Math.max(peak, r.target)
  }
  assert.equal(peak, 100)
  assert.equal(r.tickets, 1)
  assert.ok(Math.abs(r.matchedTime - 3) < 1e-8)
  assert.ok(Math.abs(r.progress - 7.2) < 1e-8)
})

test('resolving a conflict immediately cancels the previous ticket wave', () => {
  const r = new Round()
  reach(r, 'slack')
  reach(r, 'ship')
  play(r, 10.2)
  play(r, .6, 0)
  assert.equal(r.targetAfter(1.75), 100)
  reach(r, 'conflict')
  for (let i = 0; i < 3; i++) r.clap()
  assert.equal(r.phase, 'ship')
  assert.equal(r.printing, false)
  play(r, .6, 0)
  assert.equal(r.tickets, 1, 'Cancelling the spike preserves the printer cooldown')
  play(r, .9)
  assert.equal(r.target, targetAt(r.waveTime))
})

test('a printed ticket never changes the final five-second silence rule', () => {
  for (const noise of [false, true]) {
    const r = new Round()
    play(r, 1, 0)
    assert.equal(r.progress, 0)
    reach(r, 'conflict')
    for (let i = 0; i < 3; i++) r.clap()
    reach(r, 'pm')
    r.enableDark('button')
    reach(r, 'walk')
    reach(r, 'ship')
    play(r, 3.6)
    play(r, .6, 0)
    assert.equal(r.targetAfter(1.75), 100)
    reach(r, 'warning')
    assert.equal(r.printing, false)
    reach(r, 'hush')
    play(r, 4.99, 0)
    assert.equal(r.phase, 'hush')
    assert.equal(r.printing, false)
    assert.equal(r.panic, false)
    r.tick(.01, noise ? .45 : 0)
    assert.equal(r.tickets, 2)
    assert.equal(r.phase, noise ? 'noise' : 'success')
    assert.equal(r.summary.shipped, noise ? 99 : 100)
    assert.equal(r.merged, !noise)
  }
})

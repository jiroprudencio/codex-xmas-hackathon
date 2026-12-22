import test from 'node:test'
import assert from 'node:assert/strict'
import { Round, level } from './game/dist/round.mjs'

function play(r, seconds, volume = 0) {
  for (let i = 0; i < Math.round(seconds * 100); i++) r.tick(.01, volume)
}

function reach(r, state) {
  for (let i = 0; i < 12000 && r.phase !== state; i++) {
    r.tick(.01, r.phase === 'ship' ? 1 : 0)
  }
  assert.equal(r.phase, state)
}

test('louder sound speeds delivery, silence stalls, deadline expires', () => {
  const rounds = [0, .4, 1].map(v => {
    const r = new Round()
    play(r, 5, v)
    return r
  })
  assert.equal(rounds[0].progress, 0)
  assert.ok(rounds[2].progress > rounds[1].progress && rounds[1].progress > 0)
  play(rounds[0], 115)
  assert.equal(rounds[0].phase, 'timeout')
})

test('Slack gives reaction time then rolls back once, later wake is independent', () => {
  const r = new Round()
  reach(r, 'slack')
  assert.equal(r.progress, 25)
  play(r, .5, 1)
  assert.equal(r.progress, 25)
  play(r, 2, 1)
  assert.equal(r.progress, 17)
  assert.equal(r.reviews, 1)
  reach(r, 'conflict')
  assert.equal(r.progress, 50)
  r.clap()
  r.clap()
  r.clap()
  reach(r, 'wake')
  play(r, 2, 1)
  assert.equal(r.reviews, 2)
})

test('sustained yell is not three claps and dark mode needs a decision', () => {
  const r = new Round()
  reach(r, 'conflict')
  play(r, 2, 1)
  assert.equal(r.claps, 0)
  for (let i = 1; i <= 3; i++) {
    play(r, .4)
    play(r, .06, .95)
    assert.equal(r.claps, i)
  }
  reach(r, 'pm')
  play(r, 2, 1)
  assert.equal(r.progress, 75)
  r.darkMode()
  assert.equal(r.dark, true)
  reach(r, 'walk')
  assert.equal(r.progress, 90)
  play(r, 2, .6)
  assert.equal(r.reviews, 1)
})

function finalCheck() {
  const r = new Round()
  reach(r, 'conflict')
  for (let i = 0; i < 3; i++) r.clap()
  reach(r, 'pm')
  r.darkMode()
  reach(r, 'hush')
  assert.equal(r.progress, 99)
  return r
}

test('five quiet seconds ship, then production crashes', () => {
  const r = finalCheck()
  play(r, 4.99)
  assert.equal(r.phase, 'hush')
  r.tick(.01, 0)
  assert.equal(r.phase, 'success')
  assert.equal(r.progress, 100)
  play(r, 4)
  assert.equal(r.phase, 'crash')
  assert.ok(r.left > 0)
})

test('even last-second laughter fails', () => {
  const r = finalCheck()
  play(r, 4.98)
  r.tick(.01, .45)
  assert.equal(r.phase, 'noise')
})

test('microphone measures RMS above the room floor', () => {
  assert.equal(level(new Float32Array([.005, -.005]), .01), 0)
  assert.ok(level(new Float32Array([.08, -.08]), .01) > .6)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Round, level } from './site/dist/round.mjs'
import { prompt } from './site/dist/prompt.mjs'

function play(r, seconds, volume = 0) {
  for (let i = 0; i < Math.round(seconds * 100); i++) r.tick(.01, volume)
}

function reach(r, phase, volume = 1) {
  for (let i = 0; i < 9000 && r.phase !== phase; i++) r.tick(.01, volume)
  assert.equal(r.phase, phase)
}

function throughSlack() {
  const r = new Round()
  reach(r, 'slack')
  reach(r, 'ship', 0)
  reach(r, 'conflict')
  return r
}

function finalCheck() {
  const r = throughSlack()
  for (let i = 0; i < 3; i++) r.clap()
  reach(r, 'pm')
  r.enableDark('button')
  reach(r, 'walk')
  reach(r, 'ship', 0)
  reach(r, 'warning')
  reach(r, 'hush', 0)
  return r
}

test('silence stalls and louder rooms advance faster', () => {
  const progress = [0, .4, 1].map(v => {
    const r = new Round()
    play(r, 5, v)
    return r.progress
  })
  assert.equal(progress[0], 0)
  assert.ok(progress[2] > progress[1] && progress[1] > 0)
})

test('90 seconds exactly, timeout records zero activity and replay is clean', () => {
  const r = new Round()
  play(r, 89.99)
  assert.equal(r.phase, 'ship')
  play(r, .01)
  assert.equal(r.phase, 'timeout')
  assert.deepEqual(r.summary, {shipped:0, seconds:90, claps:0, freezes:0, reviews:0, lost:0, dark:'Off'})
  assert.equal(new Round().summary, null)
  assert.equal(new Round().left, 90)
})

test('only SHOUT, CLAP, and FREEZE during a full round in both modes', () => {
  const r = new Round()
  const seen = new Set()
  for (let i = 0; i < 9000 && !r.summary; i++) {
    const cue = prompt(r, false).command
    assert.equal(prompt(r, true).command, cue)
    seen.add(cue)
    if (cue === 'CLAP' && i % 50 === 0) r.clap()
    r.tick(.01, cue === 'SHOUT' && !(r.phase==='pm' && r.elapsed < .4) ? .44 : 0)
  }
  assert.deepEqual([...seen].sort(), ['CLAP','FREEZE','SHOUT'])
  assert.equal(r.phase, 'success')
  assert.ok(r.left > 5)
})

test('fresh peak after quiet counts once and a sustained shout never substitutes for claps', () => {
  const r = throughSlack()
  assert.equal(r.progress, 50)
  play(r, 2, 1)
  assert.equal(r.claps, 0)
  play(r, .09)
  play(r, .2, 1)
  assert.equal(r.claps, 0)
  for (let i = 1; i <= 2; i++) {
    play(r, .3)
    play(r, .4, .7)
    assert.equal(prompt(r, false).count, i + '/3')
  }
  play(r, .3)
  play(r, .02, 1)
  assert.equal(r.phase, 'ship')
  reach(r, 'pm')
  assert.equal(r.progress, 75)
  assert.equal(prompt(r, true).count, '“DARK MODE”')
  play(r, 1, .9)
  assert.equal(r.dark, false)
  play(r, .3)
  play(r, .02, .75)
  assert.equal(r.dark, true)
  assert.equal(r.darkMethod, 'Volume')
  assert.equal(r.phase, 'ship')
})

test('timeout preserves partial claps and the completed freeze', () => {
  const r = throughSlack()
  r.clap()
  r.clap()
  play(r, 90)
  assert.deepEqual(r.summary, {shipped:50, seconds:90, claps:2, freezes:1, reviews:0, lost:0, dark:'Off'})
  r.clap()
  assert.equal(r.summary.claps, 2)
  assert.equal(r.phase, 'timeout')
})

test('review grace period and rollback count only once, even after crossing 25% again', () => {
  const r = new Round()
  reach(r, 'slack')
  play(r, 1, 1)
  assert.equal(r.progress, 25)
  play(r, .5, 1)
  assert.equal(r.progress, 17)
  reach(r, 'conflict')
  play(r, 90)
  assert.deepEqual(r.summary, {shipped:50, seconds:90, claps:0, freezes:0, reviews:1, lost:8, dark:'Off'})
})

test('sleepwalking also rolls back and records net shipment', () => {
  const r = throughSlack()
  for (let i = 0; i < 3; i++) r.clap()
  reach(r, 'pm')
  r.enableDark('button')
  reach(r, 'walk')
  play(r, 2, 1)
  play(r, 90)
  assert.deepEqual(r.summary, {shipped:82, seconds:90, claps:3, freezes:1, reviews:1, lost:8, dark:'Manual'})
})

test('exactly five seconds ship, results stay frozen through the crash', () => {
  const r = finalCheck()
  play(r, 4.99)
  assert.equal(r.phase, 'hush')
  assert.equal(r.summary, null)
  r.tick(.01, 0)
  assert.equal(r.phase, 'success')
  const result = r.summary
  assert.deepEqual(result, {shipped:100, seconds:Math.round(90-r.left), claps:3, freezes:3, reviews:0, lost:0, dark:'Manual'})
  play(r, 5, 1)
  assert.equal(r.phase, 'crash')
  assert.deepEqual(r.summary, result)
  assert.match(prompt(r, true).hint, /Local template/)
})

test('late noise fails with 99% progress and no credit for the last freeze', () => {
  const r = finalCheck()
  play(r, 4.98)
  r.tick(.01, .45)
  assert.equal(r.phase, 'noise')
  assert.equal(r.summary.shipped, 99)
  assert.equal(r.summary.freezes, 2)
})

test('microphone measures volume above the room floor', () => {
  assert.equal(level(new Float32Array([.005, -.005]), .01), 0)
  assert.ok(level(new Float32Array([.08, -.08]), .01) > .6)
})

test('help and summary are labelled, starting clock reads 01:30', () => {
  const html = readFileSync(new URL('./site/dist/index.html', import.meta.url), 'utf8')
  assert.match(html, /<dialog id="how" aria-labelledby="instructions">/)
  assert.match(html, /aria-label="Round summary"/)
  assert.match(html, /role="timer">01:30</)
})

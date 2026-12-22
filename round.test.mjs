import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { prompt } from './game/dist/prompt.mjs'
import { Round, level } from './game/dist/round.mjs'

function play(r, seconds, volume = 0) {
  for (let i = 0; i < Math.round(seconds * 100); i++) r.tick(.01, volume)
}

function reach(r, state) {
  for (let i = 0; i < 9000 && r.phase !== state; i++) {
    if (r.phase === 'stomp') r.stomp()
    const v = {ship: 1, hum: .4, wave: r.step === 1 ? 0 : .8}
    r.tick(.01, v[r.phase] ?? 0)
  }
  assert.equal(r.phase, state)
}

test('louder sound speeds delivery, silence stalls, deadline expires', () => {
  const rounds = [0, .4, 1].map(v => {
    const r = new Round()
    play(r, 3, v)
    return r
  })
  assert.equal(rounds[0].progress, 0)
  assert.ok(rounds[2].progress > rounds[1].progress && rounds[1].progress > 0)
  play(rounds[0], 86.99)
  assert.equal(rounds[0].phase, 'ship')
  play(rounds[0], .01)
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

test('fresh rounds and restarts get exactly 90 seconds', () => {
  const r = new Round()
  assert.equal(r.left, 90)
  reach(r, 'stomp')
  play(r, 90)
  assert.equal(r.phase, 'timeout')
  assert.equal(new Round().left, 90)
})

test('two separated stomps start the server, sustained sound does not', () => {
  const r = new Round()
  reach(r, 'stomp')
  assert.equal(r.progress, 12)
  play(r, 1, 1)
  assert.equal(r.stomps, 0)
  play(r, .25)
  play(r, 1, .7)
  assert.equal(r.stomps, 1)
  play(r, .25)
  play(r, .1, .7)
  assert.equal(r.phase, 'ship')
  assert.equal(r.stomps, 2)
  r.stomp()
  assert.equal(r.stomps, 2)
})

test('hum needs two seconds in range, pauses out of range, and resumes', () => {
  const r = new Round()
  reach(r, 'hum')
  assert.equal(r.progress, 38)
  play(r, 1, .45)
  play(r, 3, 1)
  play(r, 3, 0)
  play(r, .99, .4)
  assert.equal(r.phase, 'hum')
  play(r, .01, .4)
  assert.equal(r.phase, 'ship')
})

test('wave needs a cheer, a continuous freeze, then another cheer', () => {
  const r = new Round()
  reach(r, 'conflict')
  for (let n=0; n<3; n++) r.clap()
  reach(r, 'pm')
  r.darkMode()
  reach(r, 'wave')
  assert.equal(r.progress, 82)
  play(r, 3, .8)
  assert.equal(r.step, 1)
  play(r, .6)
  play(r, .25, 1)
  play(r, .6)
  assert.equal(r.step, 1)
  play(r, 2)
  assert.equal(r.step, 2)
  play(r, 1, .7)
  assert.equal(r.phase, 'ship')
  reach(r, 'walk')
})

test('a moderately loud room can finish with reaction time and a rollback', () => {
  const r = new Round()
  for (let i=0; i<9000 && r.phase!=='success'; i++) {
    if (r.elapsed > 1.5) {
      if (r.phase==='stomp' && i%50===0) r.stomp()
      if (r.phase==='conflict' && i%50===0) r.clap()
      if (r.phase==='pm') r.darkMode()
    }
    const input = {ship: .42, slack: .6, hum: .35, wave: r.step===1 ? 0 : .6}
    r.tick(.01, r.elapsed > 1 ? input[r.phase] ?? 0 : 0)
  }
  assert.equal(r.phase, 'success')
  assert.equal(r.reviews, 1)
  assert.ok(r.left > 5)
})
test('the help control targets a labelled dialog and the initial clock is 01:30', () => {
  const html = readFileSync(new URL('./game/dist/index.html', import.meta.url), 'utf8')
  assert.match(html, /<dialog id="how" aria-labelledby="instructions">/)
  assert.match(html, /<h2 id="instructions">How to play/)
  assert.match(html, /role="timer">01:30</)
})

test('audience cues follow the activity, volume, and wave step', () => {
  const r = new Round()
  const cue = (v=0) => prompt(r, false, v)
  assert.equal(cue().command, 'SHOUT')
  reach(r, 'stomp')
  r.stomp()
  assert.equal(cue().count, '1/2')
  reach(r, 'hum')
  assert.deepEqual([0,.5,.9].map(v => cue(v).count), ['LOUDER','HOLD IT','SOFTER'])
  reach(r, 'conflict')
  assert.equal(cue().command, 'CLAP')
  r.clap()
  assert.equal(cue().count, '1/3')
  r.clap()
  r.clap()
  reach(r, 'pm')
  r.darkMode()
  reach(r, 'wave')
  assert.equal(cue().command, 'SHOUT')
  play(r, .8, .6)
  assert.equal(cue().command, 'FREEZE')
  play(r, 1)
  assert.equal(cue().command, 'SHOUT')
})

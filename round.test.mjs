import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Round, level, targetAt, match } from './app/dist/round.mjs'
import { prompt } from './app/dist/prompt.mjs'

function play(r, seconds, volume = 0) {
  for (let i = 0; i < Math.round(seconds * 100); i++) r.tick(.01, volume)
}

function reach(r, phase, volume) {
  for (let i = 0; i < 9000 && r.phase !== phase; i++) r.tick(.01, volume ?? r.target / 100)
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

test('the wave stays in reach, gives warning, and pauses during checkpoints', () => {
  let low = 100, high = 0
  for (let i = 0; i < 6000; i++) {
    const t = i / 100
    const target = targetAt(t)
    low = Math.min(low, target)
    high = Math.max(high, target)
    assert.ok(Math.abs(target - targetAt(t + .1)) <= 7)
  }
  assert.equal(low, 25)
  assert.equal(high, 85)
  const r = new Round()
  reach(r, 'slack')
  const paused = r.waveTime
  reach(r, 'ship', 0)
  assert.equal(r.waveTime, paused)
})

test('the 20-second loop includes holds, a low bounce and a double peak', () => {
  assert.equal(targetAt(0), 55)
  assert.equal(targetAt(1.5), 85)
  assert.equal(targetAt(4.5), 25)
  // This six-second run allows a streak with a 300 ms response delay.
  for (let tick = 86; tick <= 200; tick++) {
    const t = tick / 20
    assert.equal(match(targetAt(t), targetAt(t - .3)), 1)
  }
  assert.ok(targetAt(6) > targetAt(5) && targetAt(6) > targetAt(7))
  assert.ok(targetAt(15) > targetAt(16) && targetAt(17) > targetAt(16))
  const changes = Array.from({length:40}, (_, i) => targetAt((i+1)/2) - targetAt(i/2))
  assert.ok(changes.filter(delta => delta >= 28).length >= 4, 'Sharp climbs')
  assert.ok(changes.filter(delta => delta <= -28).length >= 4, 'Sharp drops')
  assert.ok(changes.filter(delta => !delta).length >= 12, 'Time to hold a level')
  // The chart looks three seconds behind the cursor, even before time zero.
  for (let tick = -60; tick < 400; tick++) {
    assert.equal(targetAt(tick / 20), targetAt(tick / 20 + 20))
  }
})

test('within 12 points counts in both directions, partial credit tails off', () => {
  for (const sign of [-1,1]) {
    assert.equal(match(50,50 + sign*12), 1)
    assert.ok(match(50,50 + sign*17) < 1)
    assert.ok(match(50,50 + sign*17) > match(50,50 + sign*22))
    assert.equal(match(50,50 + sign*22), 0)
  }
})

test('following the sequence with a delay beats every constant volume over a full loop', () => {
  function scoreLoop(input) {
    let total = 0
    for (let i = 0; i < 400; i++) {
      const t = i / 20
      total += match(targetAt(t), input(t))
    }
    return total / 400
  }
  const delayed = scoreLoop(t => Math.round(targetAt(t - .5) / 10) * 10)
  // The quick ramps reward leading the cursor. Even half a second late beats a fixed input.
  assert.ok(scoreLoop(t => Math.round(targetAt(t - .25) / 10) * 10) > .9)
  assert.ok(delayed > .68)
  for (let level = 0; level <= 100; level++) {
    assert.ok(scoreLoop(() => level) < Math.min(.6, delayed))
  }
})

test('90 seconds exactly, timeout records zero activity and replay is clean', () => {
  const r = new Round()
  play(r, 89.99)
  assert.equal(r.phase, 'ship')
  play(r, .01)
  assert.equal(r.phase, 'timeout')
  assert.deepEqual(r.summary, {accuracy:0, shipped:0, seconds:90, claps:0, freezes:0, reviews:0, lost:0, dark:'Off'})
  assert.equal(new Round().summary, null)
  assert.equal(new Round().left, 90)
})

test('a full round is winnable with ten-point steps and reaction time', () => {
  const r = new Round()
  let volume = 0
  for (let i = 0; i < 9000 && !r.summary; i++) {
    if (i % 50 === 0) {
      volume = r.phase === 'ship' ? Math.min(9, Math.round(r.target / 10)) / 10 : 0
      if (r.clapping) r.clap()
      if (r.phase === 'pm') r.enableDark('button')
    }
    r.tick(.01, volume)
  }
  assert.equal(r.phase, 'success')
  assert.ok(r.left > 10)
  assert.ok(r.summary.accuracy > 75)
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
  assert.equal(prompt(r, true).command, 'DARK MODE')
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
  assert.deepEqual(r.summary, {accuracy:100, shipped:50, seconds:90, claps:2, freezes:1, reviews:0, lost:0, dark:'Off'})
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
  assert.deepEqual(r.summary, {accuracy:100, shipped:50, seconds:90, claps:0, freezes:0, reviews:1, lost:8, dark:'Off'})
})

test('sleepwalking also rolls back and records net shipment', () => {
  const r = throughSlack()
  for (let i = 0; i < 3; i++) r.clap()
  reach(r, 'pm')
  r.enableDark('button')
  reach(r, 'walk')
  play(r, 2, 1)
  play(r, 90)
  // About 37.5 of the 82.9 shipping seconds were on target before the rollback.
  assert.deepEqual(r.summary, {accuracy:45, shipped:82, seconds:90, claps:3, freezes:1, reviews:1, lost:8, dark:'Manual'})
})

test('exactly five seconds ship, results stay frozen through the crash', () => {
  const r = finalCheck()
  play(r, 4.99)
  assert.equal(r.phase, 'hush')
  assert.equal(r.summary, null)
  r.tick(.01, 0)
  assert.equal(r.phase, 'success')
  const result = r.summary
  assert.deepEqual(result, {accuracy:100, shipped:100, seconds:Math.round(90-r.left), claps:3, freezes:3, reviews:0, lost:0, dark:'Manual'})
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
  const html = readFileSync(new URL('./app/dist/index.html', import.meta.url), 'utf8')
  assert.match(html, /<dialog id="how" aria-labelledby="instructions">/)
  assert.match(html, /aria-label="Round summary"/)
  assert.match(html, /role="timer">01:30</)
})

test('accuracy counts time inside the band only during shipping', () => {
  const r = new Round()
  play(r, 3, 0)
  for (let i = 0; i < 100; i++) r.tick(.01, r.target / 100)
  r.finish('timeout')
  assert.equal(r.summary.accuracy, 25)
})

test('the dark mode pause must be continuous, and the meter agrees at the threshold', () => {
  const r = throughSlack()
  for (let i = 0; i < 3; i++) r.clap()
  reach(r, 'pm')
  play(r, .08, .319)
  assert.equal(r.live, 31)
  play(r, .2, .4)
  play(r, .08, 0)
  play(r, .02, .5)
  assert.equal(r.dark, false)
  play(r, .2, 0)
  play(r, .01, .32)
  assert.equal(r.dark, true)
})

test('the tracker ignites at five consecutive seconds, resets on a miss and at checkpoints', () => {
  const r = new Round()
  const track = n => { for (let i=0; i<n; i++) r.tick(.01, r.target / 100) }
  track(499)
  assert.equal(r.onFire, false)
  track(1)
  assert.equal(r.onFire, true)
  r.tick(.01, 0)
  assert.equal(r.onFire, false)
  track(499)
  assert.equal(r.onFire, false)
  track(1)
  assert.equal(r.onFire, true)
  reach(r, 'slack')
  assert.equal(r.onFire, false)
  reach(r, 'ship', 0)
  assert.equal(r.onFire, false)
})

test('the supervisor requests a receipt at halftime without changing the active task', () => {
  const r = throughSlack()
  while (r.left > 45.01) r.tick(.01, 0)
  assert.equal(r.requestVisible, false)
  r.tick(.02, 0)
  assert.equal(r.requestVisible, true)
  assert.equal(r.phase, 'conflict')
  assert.equal(r.claps, 0)
  play(r, 8)
  assert.equal(r.requestVisible, false)
})

test('commit messages follow milestones once and only a successful PR merges', () => {
  const r = new Round()
  assert.equal(r.latestCommit, undefined)
  reach(r, 'slack')
  assert.equal(r.latestCommit.percent, 25)
  play(r, 2, 1)
  assert.equal(r.latestCommit.percent, 25)
  reach(r, 'conflict')
  assert.equal(r.latestCommit.percent, 50)
  for (let i=0; i<3; i++) r.clap()
  reach(r, 'pm')
  assert.equal(r.latestCommit.percent, 75)
  assert.equal(r.merged, false)
  const win = finalCheck()
  play(win, 5)
  assert.equal(win.merged, true)
  assert.equal(prompt(win, false).command, 'PR MERGED')
  play(win, 3.1)
  assert.equal(win.merged, true)
  const fail = finalCheck()
  play(fail, .1, 1)
  assert.equal(fail.merged, false)
  play(r, 90)
  assert.equal(r.merged, false)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { Microphone } from './app/dist/mic.mjs'

test('permission is lazy, refused permission releases audio', async () => {
  let opened = 0
  const mic = new Microphone()
  assert.equal(mic.active, false)
  await assert.rejects(mic.open({getUserMedia() { opened++; throw Error('Denied') }}, Context))
  assert.equal(opened, 1)
  assert.equal(mic.active, false)
})

class Context {
  state = 'running'
  resume() {}
  createMediaStreamSource() { return { connect() {} } }
  createAnalyser() { return {getFloatTimeDomainData(a) { a.fill(.08) }} }
  close() { this.state = 'closed' }
}

test('sample live stream and stop tracks on exit', async () => {
  let stopped = false
  const mic = new Microphone()
  await mic.open({getUserMedia: () => ({
    active: true, getTracks: () => [{stop: () => { stopped = true }}]
  })}, Context)
  assert.ok(mic.read() > .6)
  mic.close()
  assert.equal(mic.active, false)
  assert.ok(stopped)
})

test('a quiet rise registers without breaking a freeze after a calibration spike', () => {
  const mic = new Microphone()
  let rms = .006
  mic.analyser = {getFloatTimeDomainData(a) {
    for (let i=0; i<a.length; i++) a[i] = i%2 ? -rms : rms
  }}
  for (let i=0; i<100; i++) mic.calibrate()
  rms = .08
  for (let i=0; i<20; i++) mic.calibrate()
  mic.finishCalibration()
  rms = .006
  assert.equal(mic.read(), 0)
  rms = .008
  assert.ok(mic.read() > .01 && mic.read() < .16)
  rms = .02
  assert.ok(mic.read() >= .16)
})


test('switching to manual while permission is pending releases a late stream immediately', async () => {
  const mic = new Microphone()
  let allow, resume, stopped = false
  class Suspended extends Context {
    resume() { return new Promise(resolve => { resume = resolve }) }
  }
  const request = mic.open({getUserMedia: () => new Promise(resolve => { allow = resolve })}, Suspended)
  mic.close()
  allow({getTracks: () => [{stop: () => { stopped = true }}]})
  await Promise.resolve()
  const releasedBeforeResume = stopped
  resume()
  await request
  assert.ok(releasedBeforeResume)
  assert.equal(mic.active, false)
})

async function openMic(Audio = Context) {
  const track = {readyState: 'live', muted: false, stop() { this.readyState = 'ended' }}
  const stream = {active: true, getTracks: () => [track]}
  const mic = new Microphone()
  await mic.open({getUserMedia: () => stream}, Audio)
  return {mic, track, stream}
}

test('a temporarily muted live track recovers without reopening or timing out later', async () => {
  const {mic, track} = await openMic()
  track.muted = true
  assert.equal(mic.check(0), 'waiting')
  assert.equal(mic.waitingFor, 'muted')
  assert.equal(mic.check(2), 'waiting')
  track.muted = false
  assert.equal(mic.check(.02), 'ready')
  assert.equal(mic.waitingFor, null)
  assert.ok(mic.read() > 0)
  track.muted = true
  assert.equal(mic.check(2), 'waiting')
  assert.equal(mic.check(1), 'muted')
  mic.close()
  assert.equal(track.readyState, 'ended')
})

test('a suspended or interrupted context can recover, a closed context cannot', async () => {
  const {mic} = await openMic()
  mic.context.state = 'suspended'
  assert.equal(mic.check(.1), 'waiting')
  mic.context.state = 'running'
  assert.equal(mic.check(.1), 'ready')
  mic.context.state = 'interrupted'
  assert.equal(mic.check(.1), 'waiting')
  assert.equal(mic.check(3), 'interrupted')
  mic.context.state = 'closed'
  assert.equal(mic.check(0), 'closed')
  mic.close()
})

test('ended, inactive, and missing tracks fail immediately even when muted', async () => {
  const {mic, stream, track} = await openMic()
  track.muted = true
  track.readyState = 'ended'
  assert.equal(mic.check(.01), 'ended')
  track.readyState = 'live'
  stream.active = false
  assert.equal(mic.check(.01), 'ended')
  stream.active = true
  stream.getTracks = () => []
  assert.equal(mic.check(.01), 'ended')
  mic.close()
})

test('a pending resume cannot strand a granted mic, and resume is retried after interruption', {timeout: 1500}, async () => {
  class Paused extends Context {
    state = 'suspended'
    calls = 0
    resume() { this.calls++; return new Promise(() => {}) }
  }
  const {mic} = await openMic(Paused)
  assert.equal(mic.check(.1), 'waiting')
  assert.equal(mic.check(3), 'suspended')
  assert.equal(mic.context.calls, 1)
  mic.close()

  const running = await openMic()
  let retries = 0
  running.mic.context.resume = () => { retries++ }
  running.mic.context.state = 'interrupted'
  assert.equal(running.mic.check(.1), 'waiting')
  running.mic.context.state = 'suspended'
  assert.equal(running.mic.check(.1), 'waiting')
  assert.equal(running.mic.check(.1), 'waiting')
  assert.equal(retries, 1)
  running.mic.close()
})

test('a failed resume is bounded and does not poison later recovery', async () => {
  class Blocked extends Context {
    state = 'suspended'
    async resume() { throw Error('Cannot resume') }
  }
  const {mic, track} = await openMic(Blocked)
  assert.equal(mic.check(0), 'waiting')
  await Promise.resolve()
  assert.equal(mic.check(1), 'waiting')
  mic.context.state = 'running'
  assert.equal(mic.check(0), 'ready')
  track.muted = true
  assert.equal(mic.check(.5), 'waiting')
  track.muted = false
  assert.equal(mic.check(.1), 'ready')
  mic.context.state = 'suspended'
  assert.equal(mic.check(3), 'suspended')
  mic.close()
})

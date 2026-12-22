import test from 'node:test'
import assert from 'node:assert/strict'
import { Microphone } from './shhhip/dist/mic.mjs'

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

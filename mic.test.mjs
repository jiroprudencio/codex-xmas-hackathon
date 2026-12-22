import test from 'node:test'
import assert from 'node:assert/strict'
import { Microphone } from './game/dist/mic.mjs'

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

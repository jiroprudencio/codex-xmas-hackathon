import test from 'node:test'
import assert from 'node:assert/strict'
import { listenForDarkMode } from './game/dist/speech.mjs'
import { Round } from './game/dist/round.mjs'

function checkpoint() {
  const r = new Round()
  r.progress = 75
  r.next = 3
  r.enter('pm')
  return r
}

function fake() {
  let engine
  const r = checkpoint()
  class Recognition {
    constructor() { engine = this }
    start() { this.started = true }
    abort() { this.aborted = true }
    hear(transcript, isFinal = true) {
      const row = Object.assign([{transcript}], {isFinal})
      this.onresult?.({results:[row], resultIndex:0})
    }
  }
  const cancel = listenForDarkMode(r, true, Recognition)
  return {r, engine, cancel}
}

test('no opt-in or wrong phase never starts recognition', () => {
  let created = 0
  class Probe { constructor() { created++ } }
  listenForDarkMode(checkpoint(), false, Probe)
  listenForDarkMode(new Round(), true, Probe)
  assert.equal(created, 0)
})

test('unsupported recognition and startup exceptions keep the local volume path', () => {
  for (const Engine of [null, class {start(){ throw Error('unavailable') }}]) {
    const r = checkpoint()
    listenForDarkMode(r, true, Engine)
    assert.equal(r.speech, 'unavailable')
    r.tick(.3, 1)
    assert.equal(r.dark, false)
    for(let n=0;n<25;n++) r.tick(.01, 0)
    r.tick(.02, .7)
    assert.equal(r.darkMethod, 'Volume')
  }
})

test('requires a final phrase while listening, independent of how many voices spoke', () => {
  const {r, engine} = fake()
  assert.ok(engine.started)
  engine.hear('dark mode', false)
  for(let n=0;n<25;n++) r.tick(.01, 0)
  r.tick(.02, 1)
  assert.equal(r.dark, false)
  engine.hear('Dark MODE! Dark mode.')
  assert.equal(r.darkMethod, 'Speech')
  assert.equal(r.phase, 'ship')
  assert.ok(engine.aborted)
})

test('overlapping, partial, and wrong words do not activate the phrase check', () => {
  for (const words of ['dark', 'dart mode', 'dark ... noise ... mode', 'not dark mode', '']) {
    const {r,engine} = fake()
    engine.hear(words)
    assert.equal(r.dark, false)
    assert.equal(r.speech, 'miss')
    r.enableDark('button')
    assert.equal(r.darkMethod, 'Manual')
  }
})

test('denial, network errors, no match, and silence allow manual recovery', () => {
  for (const error of ['not-allowed', 'service-not-allowed','network','no-speech','nomatch','end']) {
    const {r,engine} = fake()
    if (error==='nomatch') engine.onnomatch()
    else if (error==='end') engine.onend()
    else engine.onerror({error})
    assert.equal(r.dark, false)
    assert.notEqual(r.speech, 'listening')
    assert.ok(engine.aborted)
    r.enableDark('button')
    assert.equal(r.phase, 'ship')
  }
})

test('cancellation prevents late results and stale activation', () => {
  const {r,engine,cancel} = fake()
  const late = engine.onresult
  cancel()
  late({results:[Object.assign([{transcript:'dark mode'}],{isFinal:true})],resultIndex:0})
  assert.ok(engine.aborted)
  assert.equal(r.dark, false)
})

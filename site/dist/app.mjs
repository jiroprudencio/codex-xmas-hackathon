import './logo.mjs'
import { draw } from './office.mjs'
import { Round, outcomes, roundSeconds } from './round.mjs'
import { prompt } from './prompt.mjs'
import { listenForDarkMode } from './speech.mjs'
import { Microphone } from './mic.mjs'

const $ = id => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let round, mic, calibration, last, painted, held, previousPhase
let volume = 0
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
let speechEnabled = false
let cancelSpeech

function stopSpeech() {
  cancelSpeech?.()
  cancelSpeech = null
}

function text(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value
}

function message(title, hint) {
  text('title', title)
  text('hint', hint)
}

function footer(mode, note) {
  text('source', mode)
  text('detail', note)
  $('source').classList.toggle('live', Boolean(mic?.active))
}

function hold(state) {
  held = state
  $('action').classList.toggle('held', Boolean(state))
}

function reset(error) {
  stopSpeech()
  speechEnabled = false
  mic?.close()
  mic = round = previousPhase = null
  calibration = volume = 0
  hold(false)
  $('summary').hidden = true
  $('hud').hidden = false
  $('controls').hidden = true
  $('choices').hidden = $('start').hidden = false
  message(error || 'Ready to deploy?', error
    ? 'Try the mic again or choose manual mode to play without audio.'
    : 'Shout, clap, and freeze together. Ship in 90 seconds.')
  footer('Mic off', 'Volume only by default · Speech is optional')
}

function begin() {
  round = new Round()
  last = performance.now()
  $('choices').hidden = true
  $('controls').hidden = false
  $('reset').hidden = false
  text('reset', 'Restart')
  updateControls()
  $('title').focus({preventScroll:true})
}

$('title').tabIndex = -1
$('start').onclick = () => {
  $('optIn').hidden = !Recognition
  $('support').hidden = Boolean(Recognition)
  $('setup').showModal()
}
$('local').onclick = () => openMic(false)
$('optIn').onclick = () => openMic(true)

async function openMic(withSpeech) {
  $('setup').close()
  speechEnabled = withSpeech
  const request = mic = new Microphone()
  $('start').hidden = true
  message('Allow microphone access', 'Choose Allow in your browser, or switch to manual mode.')
  try {
    await request.open()
    if (request !== mic) return request.close()
    calibration = 2
    last = performance.now()
    message('Measuring the room…', 'Keep quiet for two seconds.')
    footer('Mic live', 'Calibrating background noise')
  } catch {
    if (mic === request) reset('Microphone unavailable')
  }
}
$('manual').onclick = () => {
  reset()
  begin()
}
$('reset').onclick = () => {
  reset()
  $('start').focus()
}
$('guide').onclick = () => {
  stopSpeech()
  hold(false)
  $('how').showModal()
}
$('how').onclose = () => {
  last = performance.now()
  if (round && !outcomes.includes(round.phase)) $('title').focus({preventScroll:true})
}
$('full').hidden = !document.fullscreenEnabled
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { $('full').hidden = true }
}

function showSummary(result) {
  $('hud').hidden = true
  text('shipped', result.shipped + '% shipped')
  text('seconds', result.seconds + 's')
  text('claps', result.claps + '/3')
  text('darkResult', result.dark)
  text('freezes', result.freezes + '/3')
  text('reviews', String(result.reviews))
  text('lost', result.lost + ' pts')
  $('summary').hidden = false
}

function updateControls() {
  const {phase} = round
  const over = outcomes.includes(phase)
  stopSpeech()
  if (phase === 'pm') {
    cancelSpeech = listenForDarkMode(round, Boolean(mic && speechEnabled), Recognition)
  }
  const tap = round.clapping || phase === 'pm'
  if (tap) hold(false)
  $('action').hidden = Boolean(round.summary || (mic && !tap))
  text('action', round.clapping ? 'Clap · C' : phase === 'pm' ? 'Dark mode · D' : 'Hold to shout')
  if (!mic) footer('Manual mode', 'Space to shout · C to clap · Release to freeze')
  else footer('Mic live', speechEnabled && !round.dark
    ? 'Phrase check at 75% · Browser may send audio to vendor'
    : 'Volume only · Below 16% counts as quiet')
  if (round.summary) {
    showSummary(round.summary)
    mic?.close()
    mic = null
    hold(false)
    footer('Mic off', phase === 'crash' ? 'Incident report · Local template' : 'Round complete')
    $('reset').hidden = !over
    text('reset','Play again')
    if (over) $('reset').focus({preventScroll:true})
  }
  previousPhase = phase
}

function tapAction() {
  if (round?.clapping) round.clap()
  else if (round?.phase === 'pm') round.enableDark('button')
  else return
  if (round.phase !== previousPhase) updateControls()
}

let pressedAsNoise = false
const action = $('action')
action.onpointerdown = event => {
  pressedAsNoise = !round.clapping && round.phase !== 'pm'
  if (!pressedAsNoise) return
  action.setPointerCapture(event.pointerId)
  hold(true)
}
action.onlostpointercapture = () => hold(false)
action.onclick = event => {
  if (!event.detail || !pressedAsNoise) tapAction()
}
action.oncontextmenu = event => event.preventDefault()
window.addEventListener('keydown', e => {
  if (!round || round.summary || $('how').open || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Space' && (e.target.tagName !== 'BUTTON' || e.target === action)) {
    e.preventDefault()
    if (e.repeat) return
    if (round.clapping || round.phase === 'pm') tapAction()
    else if (!mic) hold(true)
  }
  if (!e.repeat && ((e.code === 'KeyC' && round.clapping) ||
    (e.code === 'KeyD' && round.phase === 'pm'))) tapAction()
})
window.addEventListener('keyup', e => {
  if (e.code === 'Space') hold(false)
})
window.addEventListener('blur', () => hold(false))
window.addEventListener('pagehide', () => reset())
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopSpeech()
  hold(false)
  last = performance.now()
})

function meter(id, label, count) {
  const bar = $(id)
  for (let i=0; i<count; i++) bar.append(document.createElement('i'))
  let old
  return n => {
    if (old === n) return
    old = n
    bar.setAttribute('aria-valuenow', n)
    text(label,n+'%')
    for (let i=0; i<count; i++) bar.children[i].classList.toggle('on', i < Math.round(n*count/100))
  }
}
const progress = meter('progress','percent',36)
const loud = meter('volume','loud',18)

function renderPrompt() {
  $('cue').hidden = !round
  if (!round) return text('spoken', '')
  const {command, title, hint, count, fill, tone} = prompt(round, !mic)
  message(title, hint)
  text('command', command)
  text('count', count)
  $('cue').dataset.tone = tone
  $('cue').classList.toggle('phrase', round.phase === 'pm')
  if (round.phase === 'pm' && mic && round.speech !== 'listening') {
    footer('Mic live', 'Volume only · Words are not checked')
  }
  $('beats').hidden = fill === undefined
  if (fill !== undefined) $('beats').style.setProperty('--filled', Math.round(fill * 100) + '%')
  text('spoken', command + ' ' + (round.clapping || round.phase === 'pm' ? count : ''))
}

function frame(now) {
  const dt = Math.max(0,(now-last)/1000)
  last = now
  if (!$('how').open && !document.hidden) {
    if (mic && (round || calibration) && !mic.active) reset('Microphone disconnected')
    if (calibration) {
      mic.calibrate()
      calibration = Math.max(0,calibration-dt)
      if (!calibration) {
        mic.finishCalibration()
        begin()
      }
    } else if (round) {
      volume = mic ? mic.read() : held ? 1 : 0
      round.tick(dt,volume)
      if (round.phase !== previousPhase) updateControls()
    }
  }
  if (!painted || now-painted>=1000/30) {
    painted = now
    const s = Math.ceil(round?.left ?? roundSeconds)
    const pad = n => String(n).padStart(2,'0')
    text('time',pad(Math.floor(s/60))+':'+pad(s%60))
    progress(Math.floor(round?.progress || 0))
    loud(Math.round(volume*100))
    renderPrompt()
    draw(reduced.matches ? 0 : now/1000,round,volume)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

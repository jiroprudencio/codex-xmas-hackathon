import './logo.mjs'
import { draw } from './office.mjs'
import { Round, outcomes, roundSeconds } from './round.mjs'
import { prompt } from './prompt.mjs'
import { Microphone } from './mic.mjs'

const $ = id => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let round, mic, calibration, last, painted, held, previousPhase
let volume = 0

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
  mic?.close()
  mic = round = previousPhase = null
  calibration = volume = 0
  hold(false)
  $('controls').hidden = true
  $('choices').hidden = $('start').hidden = false
  message(error || 'Ready to deploy?', error
    ? 'Try the mic again or choose manual mode to play without audio.'
    : 'You have 90 seconds. Shout, stomp, hum, clap, and freeze together.')
  footer('Mic off', 'Audio stays on this device')
}

function begin() {
  round = new Round()
  last = performance.now()
  $('choices').hidden = true
  $('controls').hidden = false
  $('reset').hidden = false
  text('reset', 'Restart')
  footer(mic ? 'Mic live' : 'Manual mode', mic ? 'Audio stays on this device' : 'Hold Space for noise · Release for silence')
  updateControls()
  $('title').focus({preventScroll:true})
}

$('title').tabIndex = -1
$('start').onclick = async () => {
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

const taps = {stomp: 'Stomp · S', conflict: 'Clap · C', pm: 'Dark mode · D'}

function updateControls() {
  const {phase} = round
  const over = outcomes.includes(phase)
  if (held === 'hum' || phase === 'hum' || taps[phase]) hold(false)
  $('action').hidden = over || phase === 'success' || (mic && !taps[phase] && phase !== 'hum')
  text('action', taps[phase] || (phase === 'hum' ? 'Hold to hum · H' : 'Hold for noise'))
  if (phase === 'success' || over) {
    mic?.close()
    mic = null
    hold(false)
    footer('Mic off', phase === 'crash' ? 'Local template · No AI used' : 'Audio stays on this device')
    $('reset').hidden = !over
    text('reset','Play again')
    if (over) $('reset').focus({preventScroll:true})
  }
  previousPhase = phase
}

function special() {
  if (round?.phase==='stomp') round.stomp()
  else if (round?.phase==='conflict') round.clap()
  else if (round?.phase==='pm') round.darkMode()
  else return false
  if (round.phase !== previousPhase) updateControls()
  return true
}

let pressedAsNoise = false
const action = $('action')
action.onpointerdown = event => {
  pressedAsNoise = !taps[round.phase]
  if (!pressedAsNoise) return
  action.setPointerCapture(event.pointerId)
  hold(round.phase === 'hum' ? 'hum' : 'noise')
}
action.onlostpointercapture = () => hold(false)
action.onclick = event => {
  if (!event.detail || !pressedAsNoise) special()
}
action.oncontextmenu = event => event.preventDefault()
window.addEventListener('keydown', e => {
  if (!round || $('how').open || e.altKey || e.ctrlKey || e.metaKey || outcomes.includes(round.phase)) return
  const {phase} = round
  if (e.code === 'Space' && (e.target.tagName !== 'BUTTON' || e.target === action)) {
    e.preventDefault()
    if (!e.repeat && !special() && !mic) hold(phase === 'hum' ? 'hum' : 'noise')
  }
  if (e.repeat) return
  if (e.code === 'KeyH' && phase === 'hum') hold('hum')
  if ((e.code === 'KeyS' && phase === 'stomp') ||
      (e.code === 'KeyC' && phase === 'conflict') ||
      (e.code === 'KeyD' && phase === 'pm')) special()
})
window.addEventListener('keyup', e => {
  if (e.code === 'Space' || (e.code === 'KeyH' && held === 'hum')) hold(false)
})
window.addEventListener('blur', () => hold(false))
window.addEventListener('pagehide', () => reset())
document.addEventListener('visibilitychange', () => {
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
  const {command, title, hint, count, fill, tone} = prompt(round, !mic, volume)
  message(title, hint)
  text('command', command)
  text('count', count)
  $('cue').dataset.tone = tone
  $('beats').hidden = fill === undefined
  if (fill !== undefined) $('beats').style.setProperty('--filled', Math.round(fill * 100) + '%')
  text('spoken', command + ' ' + (['stomp','conflict','hum'].includes(round.phase) ? count : ''))
}

function frame(now) {
  const dt = Math.max(0,(now-last)/1000)
  last = now
  if (!$('how').open && !document.hidden) {
    if (mic && (round || calibration) && !mic.active) reset('Microphone disconnected')
    if (calibration) {
      mic.calibrate()
      calibration = Math.max(0,calibration-dt)
      if (!calibration) begin()
    } else if (round) {
      volume = held === 'hum' ? .42 : mic ? mic.read() : held ? 1 : 0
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

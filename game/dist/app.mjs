import './logo.mjs'
import { draw } from './office.mjs'
import { Round, outcomes, listening } from './round.mjs'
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
  $('action').classList.toggle('held', state)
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
    : 'Cheer to ship faster. Go silent when the senior wakes.')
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
  updatePrompt()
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
$('how').onclose = () => { last = performance.now() }
$('full').hidden = !document.fullscreenEnabled
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { $('full').hidden = true }
}

function updatePrompt() {
  const {phase, reviews, claps} = round
  const manual = !mic
  const prompts = {
    ship: ['Make some noise!', manual ? 'Hold Space or the button to deploy. Release when the senior stirs.' : 'Cheer to speed up deployment. Watch for the senior!'],
    slack: ['Slack ping! Go silent.', 'The senior woke up. Stay quiet to avoid code review.'],
    wake: ['Shhh! The senior is awake.', 'Stay silent until they fall asleep again.'],
    walk: ['Sleepwalking! Stay silent.', 'One squeak and the senior will review your code.'],
    review: ['Code review! −8%', '“Could we make this a microservice?” Get ready to try again.'],
    conflict: ['Merge conflict!', 'Clap three times with gaps, tap C, or use the clap button.'],
    merged: ['Conflict resolved!', 'All three claps approved. Get ready to cheer.'],
    pm: ['AI product manager', '“Tiny change. Can we get dark mode?” Press D or use the button.'],
    warning: ['99% · Go silent now!', 'Settle down. The final five-second check is about to start.'],
    hush: ['Five seconds of silence', 'No laughs. No whispers. Production is listening.'],
    success: ['Shipped! 100%', 'You did it! Nothing could possibly go wrong.'],
    crash: ['Production crashed!', 'Incident report · Local template. The audience shipped three claps straight to production. It lasted 3 seconds and survived ' + reviews + ' reviews.'],
    noise: ['Deployment failed!', 'The senior heard you at 99%. Even a giggle can break the build.'],
    timeout: ['Time’s up!', 'The release window closed at ' + Math.floor(round.progress) + '%.']
  }
  message(...prompts[phase])
  const over = outcomes.includes(phase)
  const canHold = manual && !over && phase !== 'success'
  $('action').hidden = !canHold && !['conflict','pm'].includes(phase)
  text('action', phase==='conflict' ? 'Clap · '+claps+'/3' : phase==='pm' ? 'Enable dark mode' : 'Hold for noise')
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
  if (round?.phase==='conflict') round.clap()
  else if (round?.phase==='pm') round.darkMode()
  else return false
  updatePrompt()
  return true
}

let pressedAsNoise = false
const action = $('action')
action.onpointerdown = event => {
  pressedAsNoise = !mic && !['conflict','pm'].includes(round?.phase)
  if (!pressedAsNoise) return
  action.setPointerCapture(event.pointerId)
  hold(true)
}
action.onlostpointercapture = () => hold(false)
action.onclick = event => {
  if (!event.detail || !pressedAsNoise) special()
}
action.oncontextmenu = event => event.preventDefault()
window.addEventListener('keydown', e => {
  if (!round || $('how').open || e.altKey || e.ctrlKey || e.metaKey || outcomes.includes(round.phase)) return
  if (e.code==='Space' && !mic && (e.target.tagName!=='BUTTON' || e.target===action)) {
    e.preventDefault()
    if (!e.repeat && !special()) hold(true)
  }
  if (!e.repeat && ((e.code==='KeyC' && round.phase==='conflict') ||
    (e.code==='KeyD' && round.phase==='pm'))) special()
})
window.addEventListener('keyup', e => { if (e.code==='Space') hold(false) })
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

function cue() {
  if (!round) return ''
  const {phase,elapsed,claps} = round
  const remaining = n => Math.ceil(n - elapsed) + 's'
  if (listening.includes(phase)) return 'SILENCE · ' + remaining(phase==='walk'?6:4)
  if (phase==='hush') return 'SHHH · ' + remaining(5)
  if (phase==='warning') return 'QUIET IN ' + remaining(2)
  if (phase==='conflict') return 'CLAPS · ' + claps + '/3'
  return {success:'SHIPPED!',crash:'500 · SERVER ERROR',review:'ROLLBACK',noise:'TOO LOUD!'}[phase] || ''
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
      volume = mic ? mic.read() : held ? 1 : 0
      round.tick(dt,volume)
      if (round.phase !== previousPhase || (round.phase==='conflict' && $('action').textContent !== 'Clap · '+round.claps+'/3')) updatePrompt()
    }
  }
  if (!painted || now-painted>=1000/30) {
    painted = now
    const s = Math.ceil(round?.left ?? 120)
    const pad = n => String(n).padStart(2,'0')
    text('time',pad(Math.floor(s/60))+':'+pad(s%60))
    progress(Math.floor(round?.progress || 0))
    loud(Math.round(volume*100))
    const banner = cue()
    $('cue').hidden = !banner
    text('cue',banner)
    draw(reduced.matches ? 0 : now/1000,round,volume)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

import './logo.mjs'
import { draw } from './office.mjs'
import { Round, commits, jobs, outcomes, roundSeconds } from './round.mjs'
import { prompt } from './prompt.mjs'
import { chart } from './chart.mjs'
import { Microphone } from './mic.mjs'

const $ = id => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let round, mic, calibration, last, painted, previousPhase
let volume = 0
const slider = $('level')
const action = $('action')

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

function reset(error, hint = 'Try the mic again or choose manual mode to play without audio.') {
  mic?.close()
  mic = round = previousPhase = null
  calibration = volume = 0
  slider.value = 0
  $('machine').classList.remove('done')
  $('queue').hidden = $('request').hidden = $('commit').hidden = $('summary').hidden = true
  $('detail').hidden = false
  $('tracker').classList.remove('hot')
  $('title').classList.remove('panic')
  $('hud').hidden = $('levels').hidden = $('chart').hidden = false
  $('controls').hidden = true
  $('choices').hidden = $('start').hidden = false
  message(error || 'Ready to deploy?', error
    ? hint
    : 'Follow the gold wave with your volume. Ship in 90 seconds.')
  footer('Mic off', 'Local volume detection · No recording')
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

function showCalibration() {
  message('Measuring the room…', 'Keep quiet for two seconds.')
  footer('Mic live', 'Calibrating background noise')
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
    if (micReady(0)) showCalibration()
  } catch (error) {
    if (mic !== request) return
    reset('Microphone unavailable', {
      NotAllowedError: 'Access blocked. Open the game directly and allow the mic, or use manual mode.',
      NotFoundError: 'No microphone found. Connect one or use manual mode.',
      NotReadableError: 'The browser could not read this input. Check the selected mic or use manual mode.'
    }[error.name])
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
  $('machine').classList.add('done')
  const {title, hint} = prompt(round, false)
  text('stamp', round.merged ? 'PR merged' : 'Unmerged')
  $('stamp').classList.toggle('merged', round.merged)
  text('outcome', title)
  text('report', hint)
  text('best', Math.floor(round.bestStreak + 1e-8) + 's')
  const reached = commits.slice(0, round.next)
  $('log').hidden = !reached.length
  $('log').replaceChildren(...reached.map(commit => {
    const line = document.createElement('li')
    line.textContent = commit.percent + '%  ' + commit.message
    return line
  }))
  $('hud').hidden = true
  text('shipped', result.shipped + '% shipped')
  text('accuracy', result.accuracy + '% on target')
  text('seconds', result.seconds + 's')
  text('tickets', String(round.tickets))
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
  const tap = round.clapping || phase === 'pm'
  slider.hidden = Boolean(mic || tap || round.summary)
  action.hidden = Boolean(round.summary || (mic && !tap))
  if (tap) slider.value = 0
  text('action', {conflict: 'Clap · C', pm: 'Dark mode · D'}[phase] ?? 'Mute')
  if (!mic) footer('Manual mode', '0–9 or arrows to adjust · Space to mute')
  else footer('Mic live', 'Below 16% counts as quiet')
  if (round.summary) {
    $('levels').hidden = $('chart').hidden = true
    if (over) showSummary(round.summary)
    mic?.close()
    mic = null
    slider.value = 0
    footer('Mic off', phase === 'crash' ? 'Incident report · Local template' : 'Round complete')
    $('reset').hidden = !over
    text('reset','Play again')
    if (over) $('outcome').focus()
  }
  const commit = round.latestCommit
  $('commit').hidden = !commit || Boolean(round.summary)
  $('detail').hidden = !$('commit').hidden
  if (commit) text('commit', 'Commit ' + commit.percent + '% · ' + commit.message)
  previousPhase = phase
}

action.onclick = () => {
  if (round.clapping) round.clap()
  else if (round.phase === 'pm') round.enableDark('button')
  else slider.value = 0
  if (round.phase !== previousPhase) updateControls()
}

window.addEventListener('keydown', e => {
  if (!round || round.summary || mic?.waitingFor || $('how').open || e.altKey || e.ctrlKey || e.metaKey) return
  if ((e.code === 'KeyC' && round.clapping) || (e.code === 'KeyD' && round.phase === 'pm')) {
    if (!e.repeat) action.click()
    return
  }
  if (slider.hidden) return
  if (/^[0-9]$/.test(e.key)) slider.value = Number(e.key) * 10
  if (e.code === 'Space' && (e.target.tagName !== 'BUTTON' || e.target === action)) {
    e.preventDefault()
    slider.value = 0
  }
  if (e.key.startsWith('Arrow')) {
    e.preventDefault()
    const up = e.key === 'ArrowUp' || e.key === 'ArrowRight'
    slider.value = Number(slider.value) + (up ? 5 : -5)
  }
})
window.addEventListener('pagehide', () => reset())
document.addEventListener('visibilitychange', () => {
  last = performance.now()
})

const bar = $('progress')
for (let i = 0; i < 36; i++) bar.append(document.createElement('i'))

function progress(percent) {
  if (bar.getAttribute('aria-valuenow') === String(percent)) return
  bar.setAttribute('aria-valuenow', percent)
  text('percent', percent + '%')
  const filled = Math.round(percent * bar.children.length / 100)
  for (let i = 0; i < bar.children.length; i++) bar.children[i].classList.toggle('on', i < filled)
}

function renderQueue() {
  const open = round && !round.summary && !round.requestVisible && round.progress < 99
  $('queue').hidden = !open
  if (!open) return
  text('position', (round.jobIndex + 1) + '/' + jobs.length)
  text('job', round.job)
  text('nextJob', jobs[round.jobIndex + 1] ?? 'Done')
  text('ticket', 'Bug #' + round.tickets)
  $('ticket').hidden = !round.printing
}

function renderPrompt() {
  $('cue').hidden = !round
  if (!round) return text('spoken', '')
  const {command, title, hint, count, fill, tone} = prompt(round, !mic)
  message(round.panic ? 'Who pushed to main?' : title, hint)
  $('title').classList.toggle('panic', round.panic)
  text('command', command)
  text('count', count)
  $('cue').dataset.tone = tone
  $('beats').hidden = fill === undefined
  if (fill !== undefined) $('beats').style.setProperty('--filled', Math.round(fill * 100) + '%')
  text('spoken', command + ' ' + (round.clapping ? count : ''))
}

// Never calibrate, advance a checkpoint, or count silence without live input.
function micReady(dt) {
  const wasWaiting = mic.waitingFor
  const state = mic.check(dt)
  if (state === 'waiting') {
    if (!wasWaiting) {
      $('cue').hidden = $('action').hidden = true
      $('title').classList.remove('panic')
      text('spoken', '')
      text('loud', '–')
      message('Waiting for microphone…', 'Check your input. Play resumes when the mic is ready.')
      footer('Mic paused', 'Waiting for input')
    }
    return false
  }
  if (state !== 'ready') {
    if (state === 'ended') reset('Microphone disconnected')
    else if (state === 'muted') reset('Microphone still muted', 'Check the selected input and its mute switch, or use manual mode.')
    else reset('Browser audio stopped', 'Retry with this tab active, or choose manual mode.')
    return false
  }
  if (wasWaiting) {
    if (round) updateControls()
    else showCalibration()
    return false
  }
  return true
}

function frame(now) {
  const dt = Math.max(0,(now-last)/1000)
  last = now
  if (!$('how').open && !document.hidden) {
    if (mic && (round || calibration) && !micReady(dt)) return requestAnimationFrame(frame)
    if (calibration) {
      mic.calibrate()
      calibration = Math.max(0,calibration-dt)
      if (!calibration) {
        mic.finishCalibration()
        begin()
      }
    } else if (round) {
      const raw = mic ? mic.read() : Number(slider.value) / 100
      // Smooth room fluctuations, but keep single claps and silence checks immediate.
      volume = mic && round.phase === 'ship' ? raw + (volume - raw) * Math.exp(-dt / .1) : raw
      round.tick(dt,volume)
      if (round.phase !== previousPhase) updateControls()
    }
  }
  if (!mic?.waitingFor && (!painted || now-painted>=1000/30)) {
    painted = now
    const s = Math.ceil(round?.left ?? roundSeconds)
    const pad = n => String(n).padStart(2,'0')
    text('time',pad(Math.floor(s/60))+':'+pad(s%60))
    progress(Math.floor(round?.progress || 0))
    $('request').hidden = !round?.requestVisible
    $('tracker').classList.toggle('hot', Boolean(round?.onFire))
    if (!round?.summary) {
      text('target', chart(round, reduced.matches))
      text('loud', (round?.live ?? 0) + '%')
    }
    renderQueue()
    renderPrompt()
    draw(reduced.matches ? 0 : now/1000,round,volume)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

import { targetAt, tolerance, limits } from './round.mjs'

const canvas = document.getElementById('chart')
const ctx = canvas.getContext('2d')
const gold = '#ffcf77'
const blue = '#69eaff'
const history = []
let lastRound, lastPhase

function guide(round) {
  if (!round || round.phase === 'ship') {
    const target = round?.target ?? targetAt(0)
    return { label: target + '%', target, wave: true }
  }
  if (round.clapping || round.phase === 'pm') {
    const target = round.clapping ? limits.clap : limits.burst
    return { label: '≥' + target + '%', target, edge: 100 }
  }
  return { label: '<' + limits.quiet + '%', target: limits.quiet, edge: 0 }
}

// Show the last three seconds of input and the next five seconds of the wave.
export function chart(round, reduced) {
  const width = canvas.clientWidth, height = canvas.clientHeight
  const ratio = Math.min(devicePixelRatio, 2)
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  ctx.clearRect(0, 0, width, height)
  const time = round ? -round.left : 0
  const x = offset => (offset + 3) * width / 8
  const y = level => height - 10 - (height - 20) * level / 100
  const { label, target, wave: shipping, edge } = guide(round)
  const goal = offset => {
    if (!shipping) return target
    return round ? round.targetAfter(offset) : targetAt(offset)
  }
  if (round !== lastRound || round?.phase !== lastPhase) history.length = 0
  lastRound = round
  lastPhase = round?.phase
  if (round && history.at(-1)?.time !== time) history.push({time, level:round.live})
  while (history.length && history[0].time < time - 3.1) history.shift()

  ctx.fillStyle = '#e6dcff35'
  for (let i = 0; i <= 100; i += 25) ctx.fillRect(0, y(i), width, 1)
  for (let i = -3; i <= 5; i++) ctx.fillRect(x(i), 0, 1, height)

  ctx.beginPath()
  for (let i = -60; i <= 100; i++) ctx.lineTo(x(i/20), y(Math.min(100, goal(i/20) + (shipping ? tolerance : 0))))
  for (let i = 100; i >= -60; i--) {
    ctx.lineTo(x(i/20), y(shipping ? goal(i/20) - tolerance : edge))
  }
  ctx.fillStyle = '#ffbf4045'
  ctx.fill()

  ctx.lineJoin = 'round'
  function stroke(colour) {
    ctx.strokeStyle = '#100c22'
    ctx.lineWidth = 6
    ctx.stroke()
    ctx.strokeStyle = colour
    ctx.lineWidth = 3
    ctx.stroke()
  }
  ctx.beginPath()
  for (let i = -60; i <= 100; i++) ctx.lineTo(x(i/20), y(goal(i/20)))
  stroke(gold)
  ctx.fillStyle = '#ffffffaa'
  ctx.fillRect(x(0) - 1, 0, 2, height)
  ctx.fillStyle = gold
  ctx.fillRect(x(0) - 6, y(goal(0)) - 6, 12, 12)
  ctx.beginPath()
  for (const sample of history) ctx.lineTo(x(sample.time - time), y(sample.level))
  stroke(blue)
  const liveY = y(round?.live ?? 0)
  if (round?.onFire) flame(x(0), liveY, reduced ? 0 : time, width)
  ctx.beginPath()
  ctx.arc(x(0), liveY, 7, 0, Math.PI * 2)
  ctx.fillStyle = blue
  ctx.fill()
  ctx.strokeStyle = '#100c22'
  ctx.lineWidth = 2
  ctx.stroke()
  return label
}


// Extend behind the cursor so the next target and blue centre remain visible.
function flame(x, y, time, width) {
  // Reserve one pixel above the tallest flicker, up to 18 sprite units above the dot.
  const unit = Math.min(width < 500 ? 1.5 : 2.5, (y - 1) / 18)
  const flicker = Math.round(Math.sin(time * 16) * 1.5)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(unit, unit)
  for (const [colour, inset] of [['#ff492c', 0], ['#ffae32', 2], ['#fff79d', 4]]) {
    ctx.fillStyle = colour
    ctx.beginPath()
    ctx.moveTo(-4, 2)
    ctx.lineTo(-10 + inset, -2)
    ctx.lineTo(-13 + inset, -8 + flicker + inset)
    ctx.lineTo(-7 + inset, -5 + inset)
    ctx.lineTo(-6, -11 + inset)
    ctx.lineTo(-3, -16 + flicker + inset * 2)
    ctx.lineTo(1, -7 + inset)
    ctx.lineTo(4, -10 - flicker + inset)
    ctx.lineTo(5 - inset, -2)
    ctx.lineTo(3 - inset, 2)
    ctx.fill()
  }
  ctx.fillStyle = '#ffd663'
  ctx.fillRect(-9, -12 - flicker, 1.5, 2)
  ctx.fillRect(-16, -7 + flicker, 1.5, 1.5)
  ctx.restore()
}

import { targetAt, tolerance } from './round.mjs'

const canvas = document.getElementById('chart')
const ctx = canvas.getContext('2d')
const gold = '#ffcf77'
const blue = '#69eaff'
const history = []
let lastRound

// Show the last three seconds of input and the next five seconds of the wave.
export function chart(round) {
  canvas.hidden = Boolean(round?.summary)
  if (canvas.hidden) return
  const width = canvas.clientWidth, height = canvas.clientHeight
  const ratio = Math.min(devicePixelRatio, 2)
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  ctx.clearRect(0, 0, width, height)
  const time = round ? -round.left : 0
  const wave = round?.waveTime ?? 0
  const x = offset => (offset + 3) * width / 8
  const y = level => height - 10 - (height - 20) * level / 100
  const phase = round?.phase ?? 'ship'
  const shipping = phase === 'ship'
  const threshold = {conflict: 54, pm: 32}[phase] ?? 16
  const goal = offset => shipping ? targetAt(wave + offset) : threshold
  const radius = shipping ? tolerance : 0
  if (round !== lastRound || !round) history.length = 0
  lastRound = round
  if (round && history.at(-1)?.time !== time) history.push({time, level:round.live})
  while (history.length && history[0].time < time - 3.1) history.shift()

  ctx.fillStyle = '#e6dcff35'
  for (let i = 0; i <= 100; i += 25) ctx.fillRect(0, y(i), width, 1)
  for (let i = -3; i <= 5; i++) ctx.fillRect(x(i), 0, 1, height)

  ctx.beginPath()
  for (let i = -60; i <= 100; i++) ctx.lineTo(x(i/20), y(goal(i/20) + radius))
  for (let i = 100; i >= -60; i--) {
    const edge = shipping ? goal(i/20) - radius : threshold === 16 ? 0 : 100
    ctx.lineTo(x(i/20), y(edge))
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
  ctx.beginPath()
  ctx.arc(x(0), y(round?.live ?? 0), 7, 0, Math.PI * 2)
  ctx.fillStyle = blue
  ctx.fill()
  ctx.strokeStyle = '#100c22'
  ctx.lineWidth = 2
  ctx.stroke()
}

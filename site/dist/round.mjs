export const roundSeconds = 90
const events = [[25, 'slack'], [50, 'conflict'], [75, 'pm'], [90, 'walk'], [99, 'warning']]
const quiet = .16
const rollback = 8
export const outcomes = ['crash', 'noise', 'timeout']

export function level(samples, floor) {
  let sum = 0
  for (const s of samples) sum += s * s
  const rms = Math.sqrt(sum / samples.length)
  return Math.min(1, Math.log10(1 + 95 * Math.max(0, rms - floor)))
}

export class Round {
  left = roundSeconds
  progress = 0
  phase = 'ship'
  elapsed = 0
  next = 0
  darkMethod = 'Off'
  speech = 'off'

  get dark() {
    return this.darkMethod !== 'Off'
  }
  still = 0
  claps = 0
  beats = 0
  freezes = 0
  reviews = 0
  summary = null

  get clapping() {
    return this.phase === 'conflict'
  }

  enter(phase) {
    this.phase = phase
    this.elapsed = 0
    this.still = 0
    this.beats = 0
  }

  finish(phase) {
    // The celebration and subsequent crash share the same final score.
    this.summary = {
      shipped: Math.floor(this.progress),
      seconds: Math.round(roundSeconds - this.left),
      claps: this.claps,
      freezes: this.freezes,
      reviews: this.reviews,
      lost: this.reviews * rollback,
      dark: this.darkMethod
    }
    this.enter(phase)
  }

  clap() {
    if (!this.clapping) return
    this.claps++
    this.still = 0
    if (++this.beats === 3) this.enter('ship')
  }

  enableDark(method) {
    if (this.phase !== 'pm') return
    this.darkMethod = {button: 'Manual', volume: 'Volume', speech: 'Speech'}[method]
    this.enter('ship')
  }

  tick(dt, volume) {
    if (outcomes.includes(this.phase)) return
    this.elapsed += dt
    if (this.phase === 'success') {
      if (this.elapsed >= 3) this.enter('crash')
      return
    }
    this.left = Math.max(0, this.left - dt)
    if (this.left < 1e-8) return this.finish('timeout')

    switch (this.phase) {
      case 'ship': {
        const [threshold, phase] = events[this.next]
        if (volume >= quiet) this.progress += dt * (1.65 + 1.55 * volume)
        if (this.progress >= threshold) {
          this.progress = threshold
          this.next++
          this.enter(phase)
        }
        break
      }
      case 'pm':
        // Once recognition stops, require a new burst after a short pause.
        if (this.speech === 'listening') break
        if (volume < .32) this.still += Math.min(dt, .05)
        else if (this.still >= .14) this.enableDark('volume')
        break
      case 'conflict':
        // A cheer carried across the checkpoint cannot count as a clap.
        if (volume < .32) this.still += Math.min(dt, .05)
        else if (volume >= .54 && this.still >= .14) this.clap()
        else if (this.still < .14) this.still = 0
        break
      case 'slack':
      case 'walk':
        if (this.elapsed >= 1.3 && volume >= quiet) {
          this.reviews++
          this.progress -= rollback
          this.enter('review')
        } else if (this.elapsed >= (this.phase === 'walk' ? 6 : 4)) {
          this.freezes++
          this.enter('ship')
        }
        break
      case 'review':
        if (this.elapsed >= 1.8) this.enter('ship')
        break
      case 'warning':
        if (this.elapsed >= 2) this.enter('hush')
        break
      case 'hush':
        if (volume >= quiet) this.finish('noise')
        else if (this.elapsed >= 5 - 1e-8) {
          this.freezes++
          this.progress = 100
          this.finish('success')
        }
    }
  }
}

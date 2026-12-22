export const roundSeconds = 90
const events = [
  [12, 'stomp'], [25, 'slack'], [38, 'hum'], [50, 'conflict'], [64, 'wake'],
  [75, 'pm'], [82, 'wave'], [90, 'walk'], [99, 'warning']
]
export const quiet = .16
export const listening = ['slack', 'wake', 'walk']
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
  reviews = 0
  claps = 0
  dark = false
  next = 0
  still = 0
  stomps = 0
  charge = 0
  step = 0

  enter(phase) {
    this.phase = phase
    this.elapsed = 0
    this.still = 0
    this.charge = 0
    this.step = 0
  }

  stomp() {
    if (this.phase === 'stomp' && ++this.stomps === 2) this.enter('ship')
  }

  clap() {
    if (this.phase === 'conflict' && ++this.claps === 3) this.enter('merged')
  }

  darkMode() {
    if (this.phase !== 'pm') return
    this.dark = true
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
    if (this.left < 1e-8) return this.enter('timeout')

    if (listening.includes(this.phase)) {
      if (this.elapsed >= 1.3 && volume >= quiet) {
        this.reviews++
        this.progress -= 8
        this.enter('review')
      } else if (this.elapsed >= (this.phase === 'walk' ? 6 : 4)) {
        this.enter('ship')
      }
      return
    }
    switch (this.phase) {
      case 'ship': {
        const [threshold, phase] = events[this.next]
        if (volume >= quiet) this.progress += dt * (2.1 + 1.6 * volume)
        if (this.progress >= threshold) {
          this.progress = threshold
          this.next++
          this.enter(phase)
        }
        break
      }
      case 'stomp':
      case 'conflict':
        // Only a fresh peak after a gap counts, never the preceding cheer.
        if (volume < .32) this.still += Math.min(dt, .05)
        else if (volume >= .54) {
          if (this.still >= .14) {
            if (this.phase === 'stomp') this.stomp()
            else this.clap()
          }
          this.still = 0
        }
        break
      case 'hum':
        // Keep partial credit when a noisy room briefly leaves the target band.
        if (volume >= quiet && volume <= .7) this.charge += dt / 2
        if (this.charge >= 1 - 1e-8) this.enter('ship')
        break
      case 'wave': {
        const freeze = this.step === 1
        const matches = freeze ? volume < quiet : volume >= .32
        this.charge = matches ? this.charge + dt / (freeze ? 1 : .75) : 0
        if (this.charge >= 1 - 1e-8) {
          this.charge = 0
          if (++this.step === 3) this.enter('ship')
        }
        break
      }
      case 'merged':
      case 'review':
        if (this.elapsed >= 1.8) this.enter('ship')
        break
      case 'warning':
        if (this.elapsed >= 2) this.enter('hush')
        break
      case 'hush':
        if (volume >= quiet) this.enter('noise')
        else if (this.elapsed >= 5 - 1e-8) {
          this.progress = 100
          this.enter('success')
        }
    }
  }
}

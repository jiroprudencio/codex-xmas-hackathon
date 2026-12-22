export const roundSeconds = 90
const events = [
  {percent: 25, phase: 'slack', message: 'Mute Slack. Wake senior instead.'},
  {percent: 50, phase: 'conflict', message: 'Keep both versions. Twice the code!'},
  {percent: 75, phase: 'pm', message: 'Dark mode. Lowered the sun.'},
  {percent: 90, phase: 'walk'},
  {percent: 99, phase: 'warning'}
]
export const commits = events.filter(event => event.message)
export const jobs = [
  'Defrost the cloud', 'Lint the tinsel', 'Unit test Rudolph', 'Patch Santa’s VPN',
  'Rebase the sleigh', 'Cache the cookies', 'Refactor coal', 'Benchmark eggnog',
  'Ship a chimney', 'Debug the elves', 'Minify snowflakes', 'Reboot the moon',
  'Encrypt the socks', 'Index the snow', 'Unzip the gifts', 'Approve the gravy',
  'Rollback December', 'Deploy next year'
]
export const limits = { quiet: 16, burst: 32, clap: 54 }
const rollback = 8
export const outcomes = ['crash', 'noise', 'timeout']

// Half-second beats. Repeated levels give the room time to settle between jumps.
const sequence = [
  55, 55, 85, 85, 85, 55, 50, 55, 25, 25,
  35, 50, 62, 50, 35, 35, 50, 65, 80, 85,
  85, 55, 40, 25, 25, 25, 25, 55, 45, 55,
  85, 85, 50, 50, 85, 85, 60, 30, 30, 30
]
const beat = 500
export const tolerance = 12
export function targetAt(seconds) {
  // Integer milliseconds keep the chart history and the live cursor in sync at wraparound.
  const period = sequence.length * beat
  const time = ((Math.round(seconds * 1000) % period) + period) % period
  const i = Math.floor(time / beat)
  const next = sequence[(i + 1) % sequence.length]
  return Math.round(sequence[i] + (next - sequence[i]) * (time % beat) / beat)
}

export function match(target, live) {
  const miss = Math.max(0, Math.abs(target - live) - tolerance)
  return Math.max(0, 1 - miss / 10)
}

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
  waveTime = 0
  matchedTime = 0
  live = 0
  streak = 0
  bestStreak = 0
  tickets = 0
  missTime = 0
  lastTicket = Infinity
  surges = []
  panicStart = Infinity

  // The queue waits while the wave is paused at a checkpoint.
  get jobIndex() {
    return Math.min(Math.floor((this.waveTime + 1e-8) / 5), jobs.length - 1)
  }

  get job() {
    return jobs[this.jobIndex]
  }

  get printAge() {
    return this.lastTicket - this.left
  }

  get printing() {
    return this.surges.length > 0 && this.printAge < 1.6
  }

  get panic() {
    return !this.summary && this.panicStart - this.left < 3 - 1e-8
  }

  trackMiss(dt) {
    this.missTime += dt
    if (this.missTime >= .6 - 1e-8 && this.printAge >= 3 - 1e-8) {
      this.tickets++
      this.lastTicket = this.left
      // The three-second chart history can still show the preceding ticket.
      if (this.surges.length === 2) this.surges.shift()
      this.surges.push(this.waveTime)
    }
  }

  get onFire() {
    return this.streak >= 5 - 1e-8
  }

  get requestVisible() {
    const sinceHalf = roundSeconds / 2 - this.left
    return !this.summary && sinceHalf >= -1e-8 && sinceHalf < 8
  }

  get latestCommit() {
    return commits[Math.min(this.next, commits.length) - 1]
  }

  get merged() {
    return this.summary?.shipped === 100
  }

  // One target for scoring, the gold line, and its five-second preview.
  targetAfter(offset) {
    const time = this.waveTime + offset
    for (const start of this.surges) {
      const age = time - start
      if (age < .55 || age > 2.95) continue
      // Join the original wave at both ends. The ramp takes one second each way.
      if (age < 1.55) return 100 - Math.round((100 - targetAt(start + .55)) * (1.55 - age))
      if (age > 1.95) return 100 - Math.round((100 - targetAt(start + 2.95)) * (age - 1.95))
      return 100
    }
    return targetAt(time)
  }

  get target() {
    return this.targetAfter(0)
  }

  get onTarget() {
    return match(this.target, this.live) === 1
  }

  get dark() {
    return this.darkMethod !== 'Off'
  }
  still = 0
  claps = 0
  freezes = 0
  reviews = 0
  summary = null

  get clapping() {
    return this.phase === 'conflict'
  }

  enter(phase) {
    this.phase = phase
    this.surges.length = 0
    if (phase === 'conflict') this.panicStart = this.left
    this.missTime = 0
    this.streak = 0
    this.elapsed = 0
    this.still = 0
  }

  finish(phase) {
    // The celebration and subsequent crash share the same final score.
    this.summary = {
      accuracy: this.waveTime ? Math.round(100 * this.matchedTime / this.waveTime) : 0,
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
    if (this.claps === 3) this.enter('ship')
  }

  enableDark(method) {
    if (this.phase !== 'pm') return
    this.darkMethod = {button: 'Manual', volume: 'Volume'}[method]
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

    // A displayed 16%, 32%, or 54% must actually meet that threshold.
    this.live = this.phase === 'ship' ? Math.round(volume * 100) : Math.floor(volume * 100)
    switch (this.phase) {
      case 'ship': {
        const {percent, phase} = events[this.next]
        this.waveTime += dt
        const score = match(this.target, this.live)
        if (score === 1) {
          this.missTime = 0
          this.matchedTime += dt
          this.streak += dt
          this.bestStreak = Math.max(this.bestStreak, this.streak)
        } else {
          this.streak = 0
          this.trackMiss(dt)
        }
        this.progress += dt * 2.4 * score
        if (this.progress >= percent) {
          this.progress = percent
          this.next++
          this.enter(phase)
        }
        break
      }
      case 'pm':
      case 'conflict':
        // A carried-over cheer cannot count as a new burst.
        if (this.live < limits.burst) this.still += Math.min(dt, .05)
        else if (this.still < .14) this.still = 0
        else if (this.phase === 'pm') this.enableDark('volume')
        else if (this.live >= limits.clap) this.clap()
        break
      case 'slack':
      case 'walk':
        if (this.elapsed >= 1.3 && this.live >= limits.quiet) {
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
        if (this.live >= limits.quiet) this.finish('noise')
        else if (this.elapsed >= 5 - 1e-8) {
          this.freezes++
          this.progress = 100
          this.finish('success')
        }
    }
  }
}

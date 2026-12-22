import { level } from './round.mjs'

export class Microphone {
  floor = .004
  readings = []
  samples = new Float32Array(2048)
  waitingFor = null
  waited = 0

  get state() {
    const track = this.stream?.getTracks()[0]
    if (!this.stream?.active || !track || track.readyState === 'ended') return 'ended'
    if (this.context.state !== 'running') return this.context.state
    return track.muted ? 'muted' : 'ready'
  }

  get active() {
    return this.state === 'ready'
  }

  // Start on the user gesture. A pending resume must not block a granted stream.
  async resume() {
    if (this.resuming) return
    this.resuming = true
    try {
      await this.context.resume()
    } catch {
      // The state check below also covers browsers that never settle resume().
    } finally {
      this.resuming = false
    }
  }

  check(dt) {
    const state = this.state
    if (state === 'ready' || state === 'ended' || state === 'closed') {
      this.waitingFor = null
      this.waited = 0
      return state
    }
    if (state === 'suspended' && this.waitingFor !== state) this.resume()
    this.waitingFor = state
    this.waited += dt
    return this.waited < 3 ? 'waiting' : state
  }

  async open(devices = navigator.mediaDevices, Context = window.AudioContext) {
    try {
      this.context = new Context()
      this.resume()
      this.stream = await devices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      })
      // Manual mode can take over while the permission prompt is open.
      if (!this.context) return this.close()
      this.analyser = this.context.createAnalyser()
      this.analyser.fftSize = this.samples.length
      this.context.createMediaStreamSource(this.stream).connect(this.analyser)
    } catch (error) {
      this.close()
      throw error
    }
  }

  read() {
    this.analyser.getFloatTimeDomainData(this.samples)
    return level(this.samples, this.floor)
  }

  calibrate() {
    this.analyser.getFloatTimeDomainData(this.samples)
    const power = this.samples.reduce((sum, n) => sum + n * n, 0) / this.samples.length
    this.readings.push(Math.sqrt(power))
  }

  finishCalibration() {
    // A brief loud sound near the end must not drown out softer inputs.
    this.readings.sort((a, b) => a - b)
    const median = this.readings[Math.floor(this.readings.length / 2)] ?? 0
    this.floor = median * 1.05
    this.readings.length = 0
  }

  close() {
    this.stream?.getTracks().forEach(track => track.stop())
    this.stream = null
    if (this.context && this.context.state !== 'closed') this.context.close()
    this.context = null
  }
}

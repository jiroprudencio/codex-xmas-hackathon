import { level } from './round.mjs'

export class Microphone {
  floor = .004
  readings = []
  samples = new Float32Array(2048)

  get active() {
    return Boolean(this.stream?.active && !this.stream.getTracks()[0].muted &&
      this.context?.state === 'running')
  }

  async open(devices = navigator.mediaDevices, Context = window.AudioContext) {
    try {
      this.context = new Context()
      const ready = Promise.resolve(this.context.resume()).then(() => true, () => false)
      this.stream = await devices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      })
      // Manual mode can take over while the permission prompt is open.
      if (!this.context) return this.close()
      if (!await ready) throw Error('Audio context unavailable')
      if (!this.context) return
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
    this.context?.close()
    this.context = null
  }
}

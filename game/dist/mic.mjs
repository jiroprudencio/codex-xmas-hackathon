import { level } from './round.mjs'

export class Microphone {
  floor = .004
  samples = new Float32Array(2048)

  get active() {
    return Boolean(this.stream?.active && !this.stream.getTracks()[0].muted &&
      this.context?.state === 'running')
  }

  async open(devices = navigator.mediaDevices, Context = window.AudioContext) {
    try {
      this.context = new Context()
      const ready = this.context.resume()
      const stream = await devices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      })
      this.stream = stream
      await ready
      if (!this.context) return this.close()
      this.analyser = this.context.createAnalyser()
      this.analyser.fftSize = this.samples.length
      this.context.createMediaStreamSource(stream).connect(this.analyser)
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
    const rms = this.samples.reduce((sum, n) => sum + n * n, 0) / this.samples.length
    this.floor = this.floor * .93 + Math.min(.04, Math.sqrt(rms) * 1.6) * .07
  }

  close() {
    this.stream?.getTracks().forEach(track => track.stop())
    this.stream = null
    this.context?.close()
    this.context = null
  }
}

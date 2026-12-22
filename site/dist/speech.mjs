// One bounded attempt at 75%. Never save or log the transcript.
export function listenForDarkMode(round, optedIn, Recognition) {
  if (!optedIn || round.phase !== 'pm') return
  let engine, timer
  let closed = false

  function finish(status) {
    if (closed) return
    closed = true
    clearTimeout(timer)
    if (engine) {
      engine.onresult = engine.onend = engine.onerror = engine.onnomatch = null
      try { engine.abort() } catch { /* Already stopped. */ }
    }
    if (round.phase !== 'pm') return
    round.speech = status
    round.still = 0
    if (status === 'matched') round.enableDark('speech')
  }

  try {
    if (!Recognition) return finish('unavailable')
    engine = new Recognition()
    engine.lang = 'en-GB'
    engine.continuous = false
    engine.interimResults = false
    engine.maxAlternatives = 1
    engine.onresult = event => {
      const result = event.results[event.resultIndex]
      if (!result?.isFinal) return
      const words = (result[0]?.transcript ?? '').toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
      finish(/^dark mode( dark mode)*$/.test(words) ? 'matched' : 'miss')
    }
    engine.onerror = ({error}) => finish(
      ['not-allowed','service-not-allowed'].includes(error) ? 'denied' : 'miss')
    engine.onnomatch = engine.onend = () => finish('miss')
    round.speech = 'listening'
    timer = setTimeout(() => finish('miss'), 7000)
    engine.start()
  } catch {
    finish('unavailable')
  }
  return () => finish('cancelled')
}

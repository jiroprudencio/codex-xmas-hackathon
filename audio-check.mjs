// Local-only browser check. Audio goes to a synthetic MediaStream, never to speakers.
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'

const html = `<!doctype html>
<title>SHHHIP IT audio check</title>
<button>Run synthetic audio check</button>
<pre></pre>
<script type="module">
import {Microphone} from './mic.mjs'
import {Round} from './round.mjs'
const log = line => document.querySelector('pre').textContent += line + '\\n'
document.querySelector('button').onclick = async () => {
  const ctx = new AudioContext()
  const dest = ctx.createMediaStreamDestination()
  const source = ctx.createOscillator()
  const gain = ctx.createGain()
  gain.gain.value = 0
  source.connect(gain).connect(dest)
  source.start()
  const mic = new Microphone()
  const assert = (ok, label) => {
    if (!ok) throw Error(label)
    log('PASS ' + label)
  }
  const sample = async amplitude => {
    gain.gain.value = amplitude
    await new Promise(resolve => setTimeout(resolve,180))
    return mic.read()
  }
  try {
    await mic.open({getUserMedia: async () => dest.stream})
    // Simulate a room, then a short spike during a two-second calibration.
    for (let i=0; i<11; i++) {
      await sample(i < 10 ? .0085 : .1)
      mic.calibrate()
    }
    mic.finishCalibration()
    const quiet = await sample(.0085)
    const buzz = await sample(.0113)
    log('Room / quiet rise = ' + quiet.toFixed(3) + ' / ' + buzz.toFixed(3))
    assert(quiet===0 && buzz>.01 && buzz<.16, 'Quiet rise visible and safe during freeze')
    const low = await sample(.03)
    const high = await sample(.2)
    log('Silence / soft / loud = ' + [quiet, low, high].map(n => n.toFixed(3)).join(' / '))
    assert(mic.active && quiet < .16 && low > .16 && high > low, 'Live Web Audio analyser')
    const mid = await sample(.05)
    const strong = await sample(.087)
    const levels = [low, mid, strong]
    log('Tracking levels ' + levels.map(n => Math.round(n*100)).join(' / '))
    const round = new Round()
    const drive = (n, v) => { for (let i=0; i<n; i++) round.tick(.02,v) }
    const until = (phase, value) => {
      for (let i=0; i<1500 && round.phase!==phase; i++) {
        const nearest = levels.reduce((a,b) =>
          Math.abs(a*100-round.target) < Math.abs(b*100-round.target) ? a : b)
        round.tick(.02, round.phase==='ship' ? nearest : value)
      }
      assert(round.phase===phase, 'Reached ' + phase)
    }
    const clapThree = async () => {
      drive(25, high)
      assert(round.claps===0, 'Continuous sound rejected')
      const before = round.claps
      for (let i=1; i<=3; i++) {
        drive(10, await sample(0))
        drive(2, await sample(.18))
        assert(round.claps === before + i, 'Peak ' + i)
      }
    }
    until('review', high)
    assert(round.matchedTime / round.waveTime > .8, 'Measured levels track over 80% of the wave')
    assert(round.progress === 17, 'Noisy Slack rollback')
    until('conflict', high)
    await clapThree()
    until('pm', low)
    drive(25, high)
    assert(!round.dark, 'Carried-over noise rejected at 75%')
    drive(15, await sample(0))
    drive(1, await sample(.10))
    assert(round.darkMethod==='Volume', 'Dark mode via fresh sound')
    until('walk', high)
    until('ship', quiet)
    until('warning', high)
    until('hush', quiet)
    drive(247, buzz)
    assert(round.phase==='hush', 'Still listening after 4.94 seconds')
    drive(1, await sample(.05))
    assert(round.phase==='noise', 'Noise fails at 99%')
    const s = round.summary
    assert(s.shipped===99 && s.claps===3 && s.freezes===1 && s.reviews===1 && s.lost===8, 'Actual failure summary')
  } catch (err) { log('FAIL ' + err.message) }
  finally {
    mic.close()
    await ctx.close()
    assert(!dest.stream.active, 'Stream stopped')
  }
}
</script>`
const server = createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if (req.url==='/') {
    res.setHeader('Content-Type','text/html')
    res.end(html)
  } else if (req.url === '/rounds') {
    res.setHeader('Content-Type','text/html')
    res.end(readFileSync(new URL('./browser-check.html',import.meta.url)))
  } else if (/^\/(index\.html|style\.css|[a-z]+\.mjs)$/.test(req.url) &&
      existsSync(new URL('./shhhip/dist'+req.url,import.meta.url))) {
    const type = req.url.endsWith('.mjs') ? 'javascript' : req.url.split('.').pop()
    res.setHeader('Content-Type','text/' + type + '; charset=utf-8')
    res.end(readFileSync(new URL('./shhhip/dist'+req.url,import.meta.url)))
  } else {
    res.writeHead(404)
    res.end()
  }
})
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
setTimeout(()=>server.close(), 300000)

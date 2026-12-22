// Local-only browser check. Audio goes to a synthetic MediaStream, never to speakers.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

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
    await sample(0)
    mic.calibrate()
    const quiet = await sample(0)
    const low = await sample(.03)
    const high = await sample(.2)
    log('Silence / soft / loud = ' + [quiet, low, high].map(n => n.toFixed(3)).join(' / '))
    assert(mic.active && quiet < .16 && low > .16 && high > low, 'Live Web Audio analyser')
    const round = new Round()
    const drive = (n,v) => {for(let i=0;i<n;i++) round.tick(.02,v)}
    drive(530, high)
    assert(round.phase === 'review' && round.progress === 17, 'Noisy Slack rollback')
    drive(100,quiet)
    drive(600,high)
    assert(round.phase === 'conflict' && !round.claps, 'Held noise blocked')
    for(let i=1;i<=3;i++) {
      drive(10,await sample(0))
      drive(2,await sample(.18))
      assert(round.claps === i, 'Pulse ' + i)
    }
    for(let i=0; i<5000 && round.phase!=='hush'; i++) {
      round.darkMode()
      round.tick(.02, round.phase==='ship' ? high : quiet)
    }
    drive(247,quiet)
    assert(round.phase==='hush', 'Still listening after 4.94 seconds')
    drive(1,await sample(.05))
    assert(round.phase==='noise', 'Noise fails at 99%')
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
  } else if (['/round.mjs','/mic.mjs'].includes(req.url)) {
    res.setHeader('Content-Type','text/javascript')
    res.end(readFileSync(new URL('./game/dist'+req.url,import.meta.url)))
  } else {
    res.writeHead(404)
    res.end()
  }
})
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
setTimeout(()=>server.close(), 180000)

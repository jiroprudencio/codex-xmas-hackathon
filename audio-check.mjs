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
    const until = (phase, value) => {
      for (let i=0; i<1500 && round.phase!==phase; i++) round.tick(.02, value)
      assert(round.phase===phase, 'Reached ' + phase)
    }
    const beats = async (key, n) => {
      drive(25, high)
      assert(!round[key], 'Held noise blocked for ' + key)
      for(let i=1;i<=n;i++) {
        drive(10,await sample(0))
        drive(2,await sample(.18))
        assert(round[key] === i, key + ' ' + i)
      }
    }
    until('stomp', high)
    await beats('stomps',2)
    until('review', high)
    assert(round.progress === 17, 'Noisy Slack rollback')
    until('hum', high)
    drive(110, high)
    assert(round.charge===0, 'Loud sound cannot complete the hum')
    drive(100, await sample(.03))
    assert(round.phase==='ship', 'Two seconds of moderate sound')
    until('conflict', high)
    await beats('claps',3)
    until('wake', high)
    until('ship', quiet)
    until('pm', high)
    round.darkMode()
    until('wave', high)
    drive(60, await sample(.18))
    assert(round.step===1, 'First wave cheer')
    drive(55, await sample(0))
    assert(round.step===2, 'Wave freeze')
    drive(40, await sample(.18))
    assert(round.phase==='ship', 'Final wave cheer')
    until('walk', high)
    until('ship', quiet)
    until('warning', high)
    until('hush', quiet)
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

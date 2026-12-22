function shipping(r) {
  if (r.next === 0) return 'Wake the build server!'
  if (r.next === 1) return 'The senior is asleep'
  if (r.next === 2) return 'Merge conflict resolved!'
  if (r.next === 3) return 'Dark mode activated!'
  return 'One last push!'
}

function darkCue(r, manual) {
  if (manual) return 'Shout “dark mode” together! Press D or use the button.'
  if (r.speech === 'listening') return 'Listening for “dark mode”. Say it together, or press D.'
  const reason = {
    unavailable: 'Speech unavailable.', denied: 'Speech denied.',
    miss: 'Phrase missed.', cancelled: 'Speech stopped.'
  }[r.speech] || 'Volume only.'
  return reason + ' Pause, then shout together. Any loud sound works, or press D.'
}

export function prompt(r, manual) {
  const {phase, elapsed, beats, summary} = r
  const left = duration => Math.max(1, Math.ceil(duration - elapsed)) + 's'
  const freeze = manual ? 'Release Space or the button.' : 'Go silent.'
  const clap = manual ? 'Tap C or the clap button three times.' : 'Clap three times with a short pause between beats.'
  const prompts = {
    ship: ['SHOUT', shipping(r), manual ? 'Hold Space or the shout button to ship.' : 'Make noise together. Louder rooms ship faster.'],
    slack: ['FREEZE', 'Slack ping! The senior woke up.', freeze + ' Avoid a code review.', left(4)],
    conflict: ['CLAP', 'Merge conflict!', clap, beats + '/3'],
    pm: ['SHOUT', 'AI product manager wants dark mode', darkCue(r, manual), '“DARK MODE”'],
    walk: ['FREEZE', 'The senior is sleepwalking!', freeze + ' Wait until they fall asleep.', left(6)],
    review: ['FREEZE', 'Code review! −8 points', '“Could we make this a microservice?” Wait for SHOUT.', left(1.8)],
    warning: ['FREEZE', '99% · Get quiet now!', 'The five-second silence check starts in a moment.', 'Ready ' + left(2)],
    hush: ['FREEZE', 'Five seconds of silence', 'One sound above the quiet threshold breaks the build.', left(5)],
    success: ['SHIPPED!', '100% deployed!', 'Nothing could possibly go wrong.'],
    crash: ['CRASH!', 'Production crashed!', 'Incident report · Local template. The audience approved a release with ' + r.claps + ' claps and zero backups. Uptime 3s.'],
    noise: ['TOO LOUD', 'Deployment failed!', 'The senior heard you during the final freeze. Even a giggle can break the build.'],
    timeout: ['TIME UP', 'Time’s up!', 'The release window closed at ' + summary?.shipped + '%.']
  }
  const [command, title, hint, count = ''] = prompts[phase]
  const tone = ['SHOUT','SHIPPED!'].includes(command) ? 'go' : r.clapping ? 'task' : 'stop'
  return {command, title, hint, count, tone, fill: r.clapping ? beats / 3 : undefined}
}

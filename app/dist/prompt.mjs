const shipping = [
  'Wake the build server!', 'The senior is asleep', 'Merge conflict resolved!',
  'Dark mode activated!', 'One last push!'
]

export function prompt(r, manual) {
  const {phase, elapsed, claps, summary} = r
  const left = duration => Math.max(1, Math.ceil(duration - elapsed)) + 's'
  const freeze = manual ? 'Mute with Space or set level to 0.' : 'Go silent.'
  const clap = manual ? 'Tap C or the clap button three times.' : 'Clap three times with a short pause between claps.'
  const prompts = {
    ship: [r.onTarget ? 'ON TARGET' : r.live < r.target ? 'LOUDER' : 'SOFTER',
      r.printing ? 'Bug surge to 100%!' : shipping[r.next], manual ? 'Drag the slider or use 0–9. Space mutes.' : 'Keep your dot inside the gold wave.'],
    slack: ['FREEZE', 'Slack ping! The senior woke up.', freeze + ' Avoid a code review.', left(4)],
    conflict: ['CLAP', 'Merge conflict!', clap, claps + '/3'],
    pm: ['DARK MODE', 'AI product manager wants dark mode', manual ? 'Press D or tap Dark mode.' : 'Pause, then make a sound. Or press D.'],
    walk: ['FREEZE', 'The senior is sleepwalking!', freeze + ' Wait until they fall asleep.', left(6)],
    review: ['FREEZE', 'Code review! −8 points', '“Could we make this a microservice?” Wait for the wave.', left(1.8)],
    warning: ['FREEZE', '99% · Get quiet now!', 'The five-second silence check starts in a moment.', 'Ready ' + left(2)],
    hush: ['FREEZE', 'Five seconds of silence', 'One sound above the quiet threshold breaks the build.', left(5)],
    success: ['PR MERGED', '100% deployed!', 'The audience approved. What could go wrong?'],
    crash: ['CRASH!', 'Production crashed!', 'Local template · The audience approved the PR with ' + r.claps + ' claps. Nobody approved a backup. Uptime 3s.'],
    noise: ['TOO LOUD', 'Deployment failed!', 'The senior heard you during the final freeze. Even a giggle can break the build.'],
    timeout: ['TIME UP', 'Time’s up!', 'The release window closed at ' + summary?.shipped + '%.']
  }
  const [command, title, hint, count = ''] = prompts[phase]
  const tone = ['ON TARGET','PR MERGED'].includes(command) ? 'go' : ['ship','conflict','pm'].includes(phase) ? 'task' : 'stop'
  return {command, title, hint, count, tone, fill: r.clapping ? claps / 3 : undefined}
}

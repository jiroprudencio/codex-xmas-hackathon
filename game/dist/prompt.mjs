// Anything above the noise floor advances these stretches. The prompts
// vary the audience's part without adding more mandatory checkpoints.
function shipping(progress) {
  if (progress < 12) return ['SHOUT', 'Wake the build server!', 'Shout “Ship it!” together. Louder rooms ship faster.']
  if (progress < 25) return ['CHEER', 'The server is up!', 'Give the developer a cheer. Watch for the Slack ping.']
  if (progress < 38) return ['DRUMROLL', 'Run the test suite', 'Drum your fingers on your knees like a frantic typist.']
  if (progress < 50) return ['BUZZ', 'Chase the bugs away', 'Buzz like a swarm of bees. Get ready to clap.']
  if (progress < 64) return ['LAUGH', 'The tests passed on my machine', 'Give us your best villain laugh. Freeze when the senior stirs.']
  if (progress < 75) return ['CHEER', 'The senior is asleep', 'Cheer like your pull request just got approved.']
  if (progress < 82) return ['HOWL', 'Dark mode activated', 'Howl at the moon. Get ready for a stadium wave.']
  return ['SHOUT', 'One last push!', 'Shout “Ship it!” together. Be ready to go silent.']
}

function activity(r, manual) {
  const {phase, progress, reviews, stomps, claps, elapsed, step, charge} = r
  const left = duration => Math.max(1, Math.ceil(duration - elapsed)) + 's'
  const shout = manual ? 'Hold Space or the button.' : 'Make some noise.'
  const freeze = manual ? 'Release Space or the button.' : 'Stay silent.'
  const total = (n, goal) => n + '/' + goal
  const wave = step === 1 ? 'FREEZE' : 'SHOUT'
  const [word, title, hint] = shipping(progress)
  const prompts = {
    ship: [word, title, hint + (manual ? ' Hold Space.' : '')],
    stomp: ['STOMP', 'Boot the server twice', 'Stomp or pat your knees twice with a pause. You can also tap S.', total(stomps, 2), stomps / 2],
    slack: ['FREEZE', 'Slack ping! The senior woke up.', freeze + ' Avoid code review.', left(4)],
    hum: ['HUM', 'Cool the CPU', 'Hum like a fan at 16–70% volume for two seconds, or hold H.', '', charge],
    conflict: ['CLAP', 'Merge conflict!', 'Clap three times with gaps, or tap C three times.', total(claps, 3), claps / 3],
    merged: ['MERGED', 'Conflict resolved!', 'Three claps approved. Get your villain laugh ready.'],
    wake: ['FREEZE', 'The senior is listening!', freeze + ' Wait for the all-clear.', left(4)],
    pm: ['DARK MODE', 'AI product manager', '“Tiny change. Can we get dark mode?” Press D or use the button.'],
    wave: [wave, 'Stadium wave · ' + (step + 1) + ' of 3',
      (step === 1 ? 'Arms down! ' + freeze : 'Hands up! ' + shout) + ' Fill the bar.', total(step + 1, 3), charge],
    walk: ['FREEZE', 'Sleepwalking!', freeze + ' One squeak and the senior will review your code.', left(6)],
    review: ['OOPS', 'Code review! −8%', '“Could we make this a microservice?” Get ready to try again.'],
    warning: ['SHHH', '99% · Go silent now!', 'Settle down before the five-second check.', left(2)],
    hush: ['FREEZE', 'Five seconds of silence', 'No laughs. No whispers. Production is listening.', left(5)],
    success: ['SHIPPED!', '100% deployed!', 'You did it! Nothing could possibly go wrong.'],
    crash: ['CRASH!', 'Production crashed!', 'Incident report · Local template. The audience stomped twice on the server and clapped it into production. Uptime 3s. Reviews ' + reviews + '.'],
    noise: ['TOO LOUD', 'Deployment failed!', 'The senior heard you at 99%. Even a giggle can break the build.'],
    timeout: ['TIME UP', 'Time’s up!', 'The release window closed at ' + Math.floor(progress) + '%.']
  }
  return prompts[phase]
}

export function prompt(r, manual, volume) {
  const [command, title, hint, detail, fill] = activity(r, manual)
  let count = detail || ''
  if (r.phase === 'hum') count = volume < .16 ? 'LOUDER' : volume > .7 ? 'SOFTER' : 'HOLD IT'
  const tone = ['FREEZE','SHHH','OOPS','CRASH!','TOO LOUD','TIME UP'].includes(command)
    ? 'stop' : ['stomp','conflict','pm','hum','wave'].includes(r.phase) ? 'task' : 'go'
  return {command, title, hint, count, fill, tone}
}

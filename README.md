# Codex Xmas Hackathon

## SHHHIP IT

Play the 90-second, audience-powered deployment game at
[the local preview](http://127.0.0.1:4187/). To start a fresh preview from
this worktree with Python 3, run the following if the port is free.

```sh
python -m http.server 4187 --bind 127.0.0.1 --directory game/dist
```

Choose **Play with mic**, grant permission, and let the room settle for two
seconds. The browser measures volume locally. No audio is stored or sent.
Use a loopback URL or HTTPS with microphone access enabled. A denied or lost
mic returns you to the input choice. The incident report is a local template.

**Manual mode** uses Space or the on-screen noise button. Hold for noise
and release for silence. The louder the room, the faster progress advances.
Help pauses play. The 90-second clock covers active play.
Follow the big words above the office. SHOUT, CHEER, DRUMROLL, BUZZ, LAUGH,
and HOWL are prompts for the audience. Any sound above the quiet threshold
works for those stretches. The following checkpoints have specific rules.

| Deployment | Audience cue |
| --- | --- |
| 12% | Stomp or pat your knees twice with a gap. Tap S twice to simulate. |
| 25% | Slack wakes the senior. Go silent. |
| 38% | Hum for two seconds between 16% and 70% on the meter, or hold H. |
| 50% | Clap three times, leaving a gap between claps, or tap C three times. |
| 64% | The senior stirs again. Stay quiet. |
| 75% | Press D or select dark mode for the simulated AI product manager. |
| 82% | Wave together. Shout for 0.75s, freeze for 1s, then shout for 0.75s. |
| 90% | Stay quiet while the senior sleepwalks. |
| 99% | Settle within two seconds, then stay silent for five seconds. |

A noisy wake-up after the reaction window costs eight percentage points.
Final noise fails the deployment immediately. A successful deployment gets
three seconds of glory before production crashes.

Each checkpoint also has an on-screen control in manual mode. The hum can
be completed in shorter bursts. The three parts of the wave each require
a continuous sound or silence. If you miss a part, try that part again.

### What the microphone hears

The game samples volume and timing in the browser. It uses an initial
two-second calibration, then displays the sound level relative to the room.
The meter is a game scale, not a calibrated decibel reading. The game
does not detect pitch, recognise words, or track movement. Two stomps and
three claps are counted as separate peaks at or above 54% with at least 140 ms
below 32% between them. Keep a short pause before the first beat too.
The wave checks for 32% or more on each cheer and less than 16% in the
middle. The final five seconds must stay below 16%.

Rehearse with the actual microphone. Echo can merge beats, and background
music or conversation can trigger a rollback or fail the final check.
Use manual mode in a noisy venue.

### Verification

Run `node --test` with Node 24. Run `node audio-check.mjs` and open its
printed loopback URL to run the synthetic browser test. Its temporary server
exits after three minutes. The oscillator feeds a MediaStream directly
without using the microphone or speakers. Real claps are approximated by
separated volume peaks, so rehearse in the venue.

Only `game/dist` and `game/.openai/hosting.json` belong in the private Site.
There is no build step. See [private build review](REVIEW.md).

## Set up a checkout

```sh
git clone https://github.com/jiroprudencio/codex-xmas-hackathon.git
cd codex-xmas-hackathon
git config --local core.hooksPath .githooks
```

Run the last command once per clone. It enables the pre-commit hook, which
checks staged changes for whitespace errors and leftover conflict markers.

See [Contributing](CONTRIBUTING.md) for branch, verification, and review steps.

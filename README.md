# Codex Xmas Hackathon

## SHHHIP IT

Play the 90-second, audience-powered deployment game at
[the local preview](http://127.0.0.1:4187/). To start a fresh preview from
this worktree with Python 3, run the following if the port is free.

```sh
python -m http.server 4187 --bind 127.0.0.1 --directory site/dist
```

Choose **Manual mode** to play without mic access. **Play with mic** offers
local volume detection by default and an optional phrase check for one
round. Allow mic access, then stay quiet for the two-second calibration.
Help pauses play. Each round allows 90 seconds of active play.

| Cue | What to do | Fallback |
| --- | --- | --- |
| SHOUT | Make noise to advance. Louder rooms ship faster. | Hold Space or the shout button in manual mode. |
| CLAP | At 50%, pause and clap three times with gaps to resolve the conflict. | Tap C or the clap button three times. |
| SHOUT “DARK MODE” | At 75%, pause and say the phrase together. | Press D or tap Dark mode. |
| FREEZE | Stay silent at 25%, 90%, and 99%. | Release Space or the button. |

A noisy wake-up after the reaction window costs eight percentage points.
At 99%, settle within two seconds and stay below the quiet threshold for
five seconds. The round summary shows net progress, elapsed time, claps,
completed freezes, reviews, losses, and how dark mode was enabled.
After success the score stays visible through the crash and local report.

### What the microphone hears

Volume mode processes sound in the browser. The game subtracts the median
background level plus a 5% margin. The display is relative to that level.
Quiet buzzing can still show 0% if masked by the room or filtered by the
input device. Below 16% on the game meter counts as quiet. Each clap needs
a new peak of at least 54% after at least 140 ms below 32%. Echo can
merge claps, and background speech or music can break a freeze.

At 75%, volume mode accepts a new burst at 32% or more after a short
gap. It does not check words. The optional English phrase check tries
once for up to seven seconds. It accepts a final “dark mode” transcript
or repetitions. If it misses, is unsupported, or is denied, the volume
check and D/button remain available while mic capture continues.

**Before enabling speech, get the room’s agreement.** The browser may
send room audio to its speech provider. See
[MDN’s browser support and processing notes](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).
The game does not store audio or transcripts. Voices can overlap, a single
speaker can trigger the phrase, and group participation cannot be verified.

### Verification

Run `node --test` with Node 24. Run `node audio-check.mjs` and open its
printed loopback URL to run the synthetic browser test. Its temporary server
exits after three minutes. The oscillator feeds a MediaStream directly
without using the microphone or speakers. The speech tests use simulated
recognition results and do not contact a speech provider.

Only `site/dist` and `site/.openai/hosting.json` belong in the private Site.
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

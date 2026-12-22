# Codex Xmas Hackathon

## SHHHIP IT

Play the two-minute, audience-powered deployment game at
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
Help pauses play. The two-minute limit covers active play.

| Deployment | Audience cue |
| --- | --- |
| 25% | Slack wakes the senior. Go silent. |
| 50% | Clap three times, leaving a gap between claps, or tap C three times. |
| 64% | The senior stirs again. Stay quiet. |
| 75% | Press D or select dark mode for the simulated AI product manager. |
| 90% | Stay quiet while the senior sleepwalks. |
| 99% | Settle within two seconds, then stay silent for five seconds. |

A noisy wake-up after the reaction window costs eight percentage points.
Final noise fails the deployment immediately. A successful deployment gets
three seconds of glory before production crashes.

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

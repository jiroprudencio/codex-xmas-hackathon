# Codex Xmas Hackathon

## SHHHIP IT

[Play the full office demo locally](http://127.0.0.1:4203/). To start a fresh
server when the port is free, run this command from the worktree.

```sh
python -m http.server 4203 --bind 127.0.0.1 --directory app/dist
```

The [rollback preview](http://127.0.0.1:4197/) runs the demo before the printer,
queue, and panic, at commit `29ddb52363e96dff9d678b37d709644bd36c51e9`.
The [original chaos preview](http://127.0.0.1:4199/) runs commit `2c56a32`
before the receipt, volume display, and flame fixes. The [previous layout](http://127.0.0.1:4201/)
runs commit `6876e4b`. The four demo servers
use snapshots under `.cache/`. The previews on 4187,
4191, and 4195 serve `game/dist`, `site/dist`, and `shhhip/dist` respectively.
Keep those snapshots intact. The current source is in `app/`.

### How to play

Ship in 90 seconds. Choose **Play with mic** and stay quiet for two
seconds, or choose **Manual mode**. Help pauses the round.

Follow the gold wave at the white line. The blue dot and trail show your
level. Look to the right for the next five seconds. Raise or lower the
room volume to stay in the band. The 20-second pattern mixes quick half-second
changes, a mid-tempo bounce, short holds, and a double peak. The regular
target ranges from 25% to 85%.
Within 12 percentage points you ship at full
speed. Beyond that the speed decreases to zero at a 22-point difference.
Accuracy measures the share of shipping time in the band. The wave and
accuracy clock pause during checkpoints.

In manual mode drag the slider, press 0–9 to set 0–90%, or use the arrows
for five-point steps. Space and Mute set the level to zero.

| Deployment | Action |
| --- | --- |
| 25% | Freeze when Slack wakes the senior. |
| 50% | Clap three times with gaps. C or the clap button also works. |
| 75% | For dark mode, pause briefly, then make a sound. Or press D or tap Dark mode. |
| 90% | Freeze while the senior sleepwalks. |
| 99% | Take two seconds to settle, then stay quiet for five seconds. |

Stay on target for five consecutive seconds to light the tracker. Miss
for 0.6 seconds and the office printer spits out a bug ticket, at most
once every three seconds. Watch for a peak coming towards the white line.
It rises to 100%, holds for 0.4 seconds, and returns to the usual wave.
Press 9 to match the peak, or drag the slider to the top. A checkpoint
cancels the surge. The build queue advances every five seconds
of wave time. At 50% the office panics for three seconds. Keep clapping.
Halfway through the 90-second round, Nora requests a receipt. The printer changes
the target without deducting points. No extra controls are needed.

Noise during a senior check costs eight points after the reaction window.
Noise during final silence fails the release. The receipt shows how much
shipped, accuracy, elapsed time, checkpoint results, commits, and bug
tickets. At 100% the PR merges, production crashes, and a local template
blames the audience.

### Microphone behaviour

The game measures relative loudness locally. It subtracts the median
background level plus 5%, then applies a logarithmic scale. A short
smoothing filter stabilises the shipping trace. Checkpoints use the
direct signal. Quiet means below 16%. A clap needs a peak at 54% or
more after at least 140 ms below 32%. Dark mode needs a fresh rise to
32% after the same pause.

Quiet sounds may register 0% if masked by the background or filtered
by the device. Echo can merge claps, and music can break a freeze.
The browser needs permission to use a microphone. If access is blocked,
choose manual mode. No microphone is needed for manual play.

### Verification

Run `node --test`. For browser checks run `node audio-check.mjs` and
open the printed loopback URL. The root checks synthetic Web Audio.
Open `/rounds` on that server for two concurrent rounds. It uses browser
permissions policy to block physical capture, supplies a synthetic stream,
and tests manual recovery. Open `/rounds#failures` in a new tab to check the
noise and timeout receipts. Tab once from the focused result heading to
reach **Play again**. The fixture exits after five minutes.

Only `app/dist` and `app/.openai/hosting.json` belong in the private Site.
The [private build review](REVIEW.md) describes saved version 5. The four
newer demos are local only.

## Set up a checkout

```sh
git clone https://github.com/jiroprudencio/codex-xmas-hackathon.git
cd codex-xmas-hackathon
git config --local core.hooksPath .githooks
```

Run the last command once per clone. It enables the pre-commit hook, which
checks staged changes for whitespace errors and leftover conflict markers.

See [Contributing](CONTRIBUTING.md) for branch, verification, and review steps.

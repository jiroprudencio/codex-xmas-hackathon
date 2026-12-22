# SHHHIP IT

[**Play SHHHIP IT in your browser**](https://shhhip-it.jjir0.chatgpt.site/) · 90 seconds · No sign-in required

The build is nearly ready, the senior engineer is asleep, and the whole
room controls the release. Match the gold wave with your volume, clap
through a merge conflict, and get everyone quiet for the last five seconds.

## Run a demo

1. Put **one browser window** on the shared screen. Each device runs an
   independent round. For a crowd, use one microphone facing the room.
2. Choose **Play with mic**, allow access, and stay quiet for two seconds
   while the game measures the background. Choose **Manual mode** to play
   without a microphone, including while the permission request is open.
3. Watch the white line. Keep the blue dot inside the gold band by getting
   louder or quieter. Look right to see the next five seconds. Open
   **How to play** to pause.

In manual mode, drag the slider, press **0–9** to set 0–90%, or use the
arrow keys for five-point steps. **Space** or **Mute** sets your level to
zero. The clap and dark mode buttons and shortcuts work in both modes.

| Deployment | Audience cue | What to do |
| --- | --- | --- |
| 25% | Freeze | Slack wakes the senior. Go quiet for the four-second check. |
| 50% | Clap | Clap three times with gaps, tap **Clap** three times, or press **C** three times. |
| 75% | Dark mode | Pause, then make a fresh sound. You can also tap **Dark mode** or press **D**. |
| 90% | Freeze | The senior starts sleepwalking. Keep quiet for the six-second check. |
| 99% | Final silence | Take two seconds to settle, then stay below 16% for five seconds. A noise during those five seconds fails the release. |

The wave pauses at checkpoints, but the clock keeps running. **Leave more
than seven seconds for the final silence check.** At 100% the PR merges.
Three seconds later production crashes, and a receipt shows the round
stats and an incident report written from a local template. Select
**Play again** to reset.

## Scoring and surprises

- The 20-second wave repeats between 25% and 85%. Stay within 12 percentage
  points to ship at full speed. Speed drops to zero at a 22-point gap.
  Accuracy is the share of wave time spent in the band.
- Five consecutive seconds on target light the tracker on fire. Miss for
  0.6 seconds and the printer can issue a bug ticket, at most once every
  three seconds. Follow the spike to 100% and back down. **9** is close
  enough for the peak. A checkpoint cancels the spike.
- At 25% and 90%, the senior gives you 1.3 seconds to quiet down. A reading
  of 16% or higher after that costs eight percentage points of progress.
- The build queue, office panic, and Nora’s halfway receipt request are
  part of the show. Keep following the big cue.

## Microphone behaviour

The game measures relative loudness and timing in the browser. It does
not record audio, upload it, or recognise words. Calibration sets the
noise floor 5% above the median background level. The game smooths the
wave tracker and uses the direct signal for checkpoints.

A clap needs a peak of at least 54% after 140 ms below 32%. Dark mode
needs a fresh rise to 32% after the same pause. Other sounds can trigger
either cue. Quiet buzzing can read 0%, echo can merge claps, and music
can break a freeze. Use **Manual mode** if the room or browser makes
microphone play unreliable.

## Set up a checkout

The demo lives on `codex/shhhip-it`. For a fresh checkout from GitHub
once the branch is published, run the following in a parent directory.

```sh
git clone --branch codex/shhhip-it https://github.com/jiroprudencio/codex-xmas-hackathon.git shhhip-it-demo
cd shhhip-it-demo
git config --local core.hooksPath .githooks
```

The last command enables the pre-commit check for whitespace errors and
conflict markers. From an existing checkout of the game, start here.
The static game needs no build step, packages, or API keys.

```sh
python -m http.server 4205 --bind 127.0.0.1 --directory app/dist
```

Open [the local game](http://127.0.0.1:4205/). Use Python 3
(`python3` or `py -3` on some machines). If the port is busy, choose a
free port and change the URL to match. Use loopback or HTTPS for mic access.

## Tests and source

Run these commands from the repository root. The checks use Node.js
built-ins and were tested with Node.js 24.

```sh
node --test
node audio-check.mjs
```

The second command prints a loopback URL and serves browser checks for
five minutes. Use a Chromium browser, keep the test tab active, and run
one check at a time. No physical mic is needed.

| Path on the test server | Check |
| --- | --- |
| `/` | Select **Run synthetic audio check** for calibration and volume thresholds. |
| `/rounds` | Select **Run browser rounds** for simulated audio and manual play, then **Check replay**. |
| `/rounds#failures` | Open in a fresh tab and select **Run failure rounds** for final noise and timeout receipts. |

`app/dist/` contains the editable game files. `round.mjs` owns scoring and
checkpoints, `mic.mjs` measures sound, and `app.mjs` connects the inputs to
the chart and office. Sites serves this directory using
`app/.openai/hosting.json`. The browser checks and tests stay outside it.

See the [version 6 release record](REVIEW.md) for the exact build and
hosted results, and [Contributing](CONTRIBUTING.md) for the review workflow.

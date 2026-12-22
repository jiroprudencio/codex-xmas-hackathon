# SHHHIP IT

[**Play in your browser**](https://shhhip-it.jjir0.chatgpt.site/) · [Run a demo](#run-a-demo) · [Local setup](#run-locally) · [Test results](REVIEW.md)

Your audience has **90 seconds** to ship a Christmas release. Get louder
and quieter together to follow the gold wave, clap through a merge conflict,
and try to keep a straight face at 99%. One giggle can break the build.

![SHHHIP IT start screen with a developer, a sleeping senior engineer, and a gold target at 55% above the blue live volume dot at 0%.](https://raw.githubusercontent.com/jiroprudencio/shhhip-it/914e3bb3444b897ff436a3443e10b00f23ed8fdd/docs/SHHHIP-IT-gallery.png)

## Run a demo

Share **one screen** with the room. Each browser runs its own round.
Anyone with the link can play without signing in.

- **Play with mic** · Point one microphone towards the crowd. Allow access,
  then stay quiet for two seconds while the game measures the room.
- **Manual mode** · Drag the slider or use the keyboard. You can switch
  to manual play while the mic prompt is open. Once a round starts,
  **Restart** takes you back to the mode selection screen.

### Follow the gold wave

Watch the **white line**. The gold square shows the target and the blue
dot shows your live level. Keep the dot inside the gold band. In the
screenshot, the target is **55%**, so anything from **43% to 67%** ships
at full speed. Look right to see the next five seconds.

| Progress | Cue | What the room does |
| ---: | --- | --- |
| 25% | **FREEZE** | Slack wakes the senior. Stay quiet for the four-second check. |
| 50% | **CLAP** | Clap three times with a gap between claps to resolve the merge conflict. |
| 75% | **DARK MODE** | Pause briefly, then make one fresh sound to switch off the lights. |
| 90% | **FREEZE** | The senior is sleepwalking. Stay quiet for the six-second check. |
| 99% | **FREEZE** | Take two seconds to settle, then stay below 16% for five seconds. |

> **Reach 99% with more than seven seconds left.** The wave pauses at
> checkpoints, but the countdown continues. Open **How to play** to pause
> the round.

### Controls

| Action | On screen | Keyboard |
| --- | --- | --- |
| Set volume in manual mode | Drag the slider | `0`–`9` set 0–90%. Arrow keys adjust by five points. |
| Go quiet in manual mode | **Mute** | `Space` or `0` |
| Resolve the conflict in either mode | Tap **Clap** three times | Press `C` three times |
| Activate dark mode in either mode | Tap **Dark mode** | Press `D` |

<details>
<summary><strong>Scoring, bug tickets, and the ending</strong></summary>

- The 20-second pattern repeats between 25% and 85%. A gap of up to
  12 percentage points gives full speed. Progress slows beyond that and
  stops at a gap of 22 points. Accuracy measures the share of wave time
  spent inside the band.
- Stay on target for five seconds to set the tracker on fire. Miss for
  0.6 seconds and the printer can issue a bug ticket, at most once every
  three seconds. Follow the spike to 100% and back down. In manual mode,
  `9` gets you close enough. A checkpoint cancels the spike.
- At 25% and 90%, you have 1.3 seconds to quiet down. After that, a reading
  of 16% or higher costs eight percentage points. During the last five
  seconds at 99%, the same reading fails the release.
- The build queue, office panic, and Nora’s halfway request need no extra
  input. At 100%, the pull request merges. Three seconds later, production
  crashes. The receipt shows your actual results and a local template
  supplies the incident report. Select **Play again** for another round.

</details>

## Microphone behaviour

The game measures **loudness and timing** in your browser. It does not
record audio, upload it, or recognise words. Echo can merge claps, music
can break a freeze, and quiet buzzing can register as 0%. If the room is
too noisy or the browser blocks access, use **Manual mode**.

Calibration sets the noise floor 5% above the median background level.
The wave uses a smoothed reading. Checkpoints use the direct signal.
Each clap needs a peak of at least 54% after 140 ms below 32%. Dark mode
needs a fresh rise to 32% after the same pause. Any sound that meets the
threshold can trigger the cue.

## Run locally

The game uses static HTML, CSS, and JavaScript. You need Git and Python 3
for the steps below. There are no packages to install, API keys to set,
or build steps to run.

```sh
git clone https://github.com/jiroprudencio/shhhip-it.git
cd shhhip-it
python -m http.server 4205 --bind 127.0.0.1 --directory app/dist
```

Open [the local game](http://127.0.0.1:4205/). If you already have a
checkout, run only the last command from the repository root. Use
`python3` or `py -3` if needed. If port 4205 is busy, change it in both
the command and the URL. Use loopback or HTTPS for microphone access.

## Code and tests

ChatGPT Sites serves the editable files in [`app/dist/`](app/dist/) directly.
[`app.mjs`](app/dist/app.mjs) feeds the room or slider level into the round.
[`round.mjs`](app/dist/round.mjs) supplies the same target to scoring and
the [chart](app/dist/chart.mjs), so the gold wave always shows the level
that earns points.

Run `node --test` for the automated suite or `node audio-check.mjs` for
the local browser checks. Both use Node.js built-ins and were tested with
Node.js 24.

[Contributing and browser checks](CONTRIBUTING.md) · [Version 6 release record](REVIEW.md)

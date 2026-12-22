# SHHHIP IT · Hackathon release review

[Play SHHHIP IT online](https://shhhip-it.jjir0.chatgpt.site/). Version 6 is public.
Anyone with the link can play without signing in. Each device runs its own round.
See the [demo instructions](README.md#run-a-demo) for setup and controls.

## Exact build

| Item | Verified value |
| --- | --- |
| Tested game revision on `codex/shhhip-it` | `c2a6cc167ae297a5754392b708608202fde26441` |
| Local `app/` and private source tree | `d822e48361d51975a31377fb32fb06f252c75d7b` |
| Private source commit | `afa27128e94c41ad74d20316802d07abb239d9bc` |
| Sites archive content hash | `sha256:6cf57401861a81fb4a75b631c21cb4ca6f569bc211b68a67c690a64d07bc74c3` |
| Local compressed archive SHA-256 | `02d0fbfc18c8117bf686ad4cfcafa7d8ef78fd4a2c4f8f9d67e19ca60fb057a5` |

The archive contains the nine files under `dist/` and the hosting
manifest, totalling 67,903 bytes before compression. Every file matched
the tested revision byte for byte. Tests, documentation, and credentials
stayed outside the package.
The short-lived source credential was held in memory and discarded.

## Deployment record

Sites confirmed deployment `appgdep_6b2a21958e488191944b062bb316d9b8`
succeeded for the exact IDs below. The Site received version 6 privately.
Public access was then enabled under policy revision 2. No editor access was
added. The deployment left the tunnel bindings unchanged.

```json
{
  "project_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9",
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_3a88b71b6d60819183bb53fa0489b174"
}
```

## Public verification

- The short URL above returned HTTP 200 without sign-in. The previous
  address redirects to it with HTTP 307. Sites confirmed the same public
  version, source commit, and archive hash after the URL change.
- The first signed-out request returned HTTP 401 during the audience change.
  Two subsequent checks returned HTTP 200 without credentials. The game
  body matched, and all seven scripts and the stylesheet matched byte for byte.
  The host adds markup to the HTML.
- The hosted microphone flow displayed the permission request. Switching
  to manual mode worked. No browser permissions or system settings changed.
- A hosted round timed out at 99% and correctly displayed the unmerged receipt.
  A fresh keyboard round shipped 100% in 59 seconds with 99% accuracy,
  three claps, dark mode, and three freezes including five seconds of final
  silence. The merge, crash receipt, and replay worked. No warnings or errors
  appeared in the browser console.

## Local verification

- All 31 Node tests passed. Checks included the sharper 20-second target,
  the printed ticket's 100% surge, cancellation at checkpoints, and the
  five-second final silence test.
- The manual browser round shipped 100% in 62 seconds at 95% accuracy.
  The simulated microphone round shipped 100% in 64 seconds at 83% accuracy.
  Browser checks covered denied capture, keyboard and on-screen controls,
  claps, freezes, dark mode, the merge, the crash receipt, and replay.
- Separate rounds verified noise failure at 99% and a 90-second timeout.
  Layout checks covered 15 viewport sizes from 320 × 568 to 2560 × 1080.
  The receipt can scroll on short screens.
- The standalone game logged no errors. An intermittent MutationObserver
  error in the embedded test harness had no source location and did not
  interrupt the runs.
- The previews on ports 4187, 4191, 4195, 4197, 4199, 4201, and 4203
  matched their respective revisions. Version 6 was read back from Sites
  with the source commit, archive hash, and file count above.

The game measures local relative volume and timing. Live microphone
capture on the hosted origin and a real crowd remain unverified. Quiet buzzing can
fall below calibration, echo can merge claps,
and background music can break silence. Manual mode works without capture.
See [microphone behaviour](README.md#microphone-behaviour).

## Rehearsal history

These snapshots refer to the original demo machine. A fresh checkout
only needs `app/dist/`. The [local setup instructions](README.md#set-up-a-checkout)
use a separate port.

| Local port | Tested revision | Purpose |
| --- | --- | --- |
| 4187 | `17eb8a7` | Early audience cues |
| 4191 | `8660a85` | Wave tracking |
| 4195 | `ead4881` | Christmas office |
| 4197 | `29ddb52363e96dff9d678b37d709644bd36c51e9` | Rollback checkpoint before the printer, queue, and office panic |
| 4199 | `2c56a32` | First printer and queue demo |
| 4201 | `6876e4b` | Receipt, volume, and flame fixes |
| 4203 | `c2a6cc1` | Version 6 with the full-width room and ticket surge |

The first three previews use `game/dist/`, `site/dist/`, and `shhhip/dist/`
on that machine. The other four use snapshots under `.cache/`. All seven
are excluded from the current Git tree.

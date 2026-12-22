# SHHHIP IT · Version 6

[**Play the public release**](https://shhhip-it.jjir0.chatgpt.site/) · [Demo guide](README.md#run-a-demo) · [Repeat the checks](CONTRIBUTING.md#check-a-change)

The hosted keyboard round shipped **100% in 59 seconds** with **99% accuracy**.
Anyone with the link can play without signing in. Use one shared screen
and one microphone for a crowd. Each browser runs its own round.

## Round results

| Environment | Input | Shipped | Time | On target |
| --- | --- | ---: | ---: | ---: |
| Public Site | Keyboard | 100% | 59 s | 99% |
| Local browser | Manual controls | 100% | 62 s | 95% |
| Local browser | Simulated microphone | 100% | 64 s | 83% |

The public run completed three claps, dark mode, and all three freezes,
including five seconds of final silence. The pull request merged, the
scripted production crash printed an incident receipt, and replay worked.
A separate hosted round timed out at 99% and correctly showed **Unmerged**.

## Microphone limits

The hosted game displayed the microphone permission request. Switching
to manual mode worked without changing browser permissions or system
settings. **Physical capture on the hosted Site and real crowd acoustics
remain unverified.**

Quiet buzzing can fall below the calibrated noise floor, echo can merge
claps, and background music can break silence. See [microphone behaviour](README.md#microphone-behaviour)
for thresholds and [manual controls](README.md#controls) for a fallback.

## Public verification

- The short URL returned HTTP 200 without credentials. The previous
  address redirected to it with HTTP 307. Sites confirmed the same
  version, source commit, and archive hash after the URL change.
- During the original audience change, the first signed-out request
  returned HTTP 401. Two subsequent requests returned HTTP 200.
- The game body matched the tested HTML. The host adds markup to the
  page. All seven scripts and the stylesheet matched byte for byte.
- The hosted browser console showed no warnings or errors.

## Local verification

| Check | Result |
| --- | --- |
| Automated suite | All 31 Node tests passed. |
| Wave and printer | The 20-second pattern, ticket surge to 100%, and cancellation at checkpoints passed. |
| Input | Simulated Web Audio, denied microphone access, keyboard controls, and on-screen controls passed. |
| Endings | The merge, crash receipt, replay, noise failure at 99%, and 90-second timeout passed. |
| Layout | Checked 15 viewport sizes from 320 × 568 to 2560 × 1080. The receipt scrolls on short screens. |

The standalone game logged no errors. The embedded test page
intermittently reported a `MutationObserver` error without a source
location. It did not interrupt the rounds.

## Exact build

The nine game files and hosting manifest totalled 67,903 bytes before
compression. They matched the tested revision byte for byte. Sites
returned the expected source commit, archive hash, and ten-file count
when the saved version was read back.

<details>
<summary><strong>Build hashes and deployment identifiers</strong></summary>

| Item | Verified value |
| --- | --- |
| Tested game revision on `codex/shhhip-it` | `c2a6cc167ae297a5754392b708608202fde26441` |
| Local `app/` and private source tree | `d822e48361d51975a31377fb32fb06f252c75d7b` |
| Private source commit | `afa27128e94c41ad74d20316802d07abb239d9bc` |
| Sites archive content hash | `sha256:6cf57401861a81fb4a75b631c21cb4ca6f569bc211b68a67c690a64d07bc74c3` |
| Local compressed archive SHA-256 | `02d0fbfc18c8117bf686ad4cfcafa7d8ef78fd4a2c4f8f9d67e19ca60fb057a5` |

Tests, documentation, and credentials stayed outside the package.
The short-lived source credential was held in memory and discarded.

### Deployment record

Sites confirmed deployment `appgdep_6b2a21958e488191944b062bb316d9b8`.
The owner-only deployment succeeded before public access was enabled
under policy revision 2. Editor access and tunnel bindings were unchanged.

```json
{
  "project_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9",
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_3a88b71b6d60819183bb53fa0489b174"
}
```

</details>

## Rehearsal history

The seven local previews matched their respective revisions. These ports
belong to the original demo machine. To run the game elsewhere, follow the
[local setup instructions](README.md#run-locally).

<details>
<summary><strong>Preview ports and rollback checkpoint</strong></summary>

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

</details>

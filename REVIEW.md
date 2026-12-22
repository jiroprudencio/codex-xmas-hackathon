# SHHHIP IT · Wave build review

[Play the tested local version](http://127.0.0.1:4191/) in a fresh tab.
Version 4 is saved and has no deployment ID. The owner-only
[live Site](https://shhhip-it-night-shift.jjir0.chatgpt.site) still serves version 2.
The access check after saving showed one owner, no other users, no editors,
no groups, and no external visitors. Access policy revision 1 is unchanged.

| Item | Value |
| --- | --- |
| Tested local game revision | `a3320d9eb7471b36d01cf6c0cf0feaa83e9c89ae` |
| Game and private source tree | `4d88f19f1a704d1c0d2fddbabdc9a4cf4f16aa52` |
| Site | `appgprj_6b2a03b20d3881919e026e4b91cc39e9` |
| Saved version 4 | `appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_a2be3b5eb1a08191b3f43f2c1ad0c9bc` |
| Private source commit | `b2835216ee1df4f5bf6264925302b13b90e37791` |
| Sites archive content hash | `sha256:a64f778c85521819b3d9d970028b15e9feaef3cc3d20ca8168ed8bc4e37892de` |
| Local compressed archive SHA-256 | `e03c048651055d5a89e2ee80302547ddfe0b9b38ee0707d04b884b0ed282f66a` |

The saved source contains nine game files under `dist/` and the hosting
manifest. The served files matched the tested SHA-256 digests. Tests,
documentation, and credentials are excluded. No deployment is scheduled.

## Deployment control for review

After approval, recheck the owner-only audience, version, source commit,
and archive hash. Use `deploy_private_site_version` with these exact
arguments. Omit tunnel bindings and leave the audience unchanged.

```json
{
  "project_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9",
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_a2be3b5eb1a08191b3f43f2c1ad0c9bc"
}
```

## Verification

- All 19 Node tests passed. They cover the wave, matching boundaries,
  reaction delay, checkpoints, timeouts, final silence, summaries,
  calibration, denied permissions, and late microphone grants.
- In two real-time browser rounds, manual inputs shipped 100% in 61 seconds
  with 99% accuracy. A synthetic Web Audio stream shipped 100% in 62 seconds
  with 97% accuracy. Both completed three claps, three freezes, dark mode,
  the crash report, and replay. The mic stream stopped on completion.
- The browser blocked physical capture through permissions policy in a
  test frame. Manual play worked after denial. Standalone testing verified
  slider dragging, the keyboard, and the absence of console errors.
- A separate synthetic test detected a quiet rise at about 6%, counted
  three separated peaks, rejected sustained noise, recorded a rollback,
  and failed at 99% after a sound 4.94 seconds into final silence.
- In simulation, tracking with a half-second delay shipped in 63 seconds.
  Holding 55% through shipping with correct checkpoints timed out at 90%
  shipped. Constant maximum volume shipped 3%.
- The files served on 4191 matched the tested game. The separate preview
  on 4187 still matched `17eb8a7`. The private archive matched all ten
  source files byte for byte, with its manifest staged in `dist/.openai/`.

## Review findings

The review of `04d4914` identified a late mic grant that could leave a
stream open and an interrupted pause that could trigger dark mode.
Regression tests failed before the fixes in `0cef5ce`. Inverting the
accuracy condition in a disposable copy failed seven tests. All passed
after restoration. The cleanup in `a3320d9` shares the chart and checkpoint
limits, removes the second clap counter and an unreachable animation state,
and clears stale history when the target changes tasks.

The embedded test page logged one MutationObserver error with no source
location. Neither the game nor fixture uses MutationObserver, and the error
did not appear in the standalone preview. It did not interrupt either run.
Physical room acoustics, actual device permission prompts, and capture on
the hosted origin remain unverified. See [microphone behaviour](README.md#microphone-behaviour).

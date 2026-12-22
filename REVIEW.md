# SHHHIP IT · Three-cue build review

[Play the tested local version](http://127.0.0.1:4187/) in a fresh tab.
Version 3 is saved and has no deployment ID. The owner-only
[live Site](https://shhhip-it-night-shift.jjir0.chatgpt.site) still serves version 2.
The access check after saving showed one owner, no other users, no editors,
no groups, and no external visitors. Access policy revision 1 is unchanged.

| Item | Value |
| --- | --- |
| Site | `appgprj_6b2a03b20d3881919e026e4b91cc39e9` |
| Saved version 3 | `appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_2e56f16d29e4819191e9430e73b1261e` |
| Private source commit | `0a90be1ee681d5966c9f17244447299c8aa2551e` |
| Sites archive content hash | `sha256:788086b2b819ac044c9578729a41bdfa8949ac11c8411e451f2f5ed4f6524ab0` |
| Local compressed archive SHA-256 | `d5e1bd5fefd223331661bb8ac9b072f3113af95643823edad83571f4e7660e69` |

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
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_2e56f16d29e4819191e9430e73b1261e"
}
```

## Verification

- All 20 Node tests passed. These cover game timing and outcomes, prompts,
  microphone lifecycle and calibration, and simulated speech events.
  Speech cases include repeated words, garbled results, denied access,
  unavailable recognition, and late results after cancellation.
- A browser win reached 100% in 55 seconds with three claps, three freezes,
  manual dark mode, and no reviews. Verified keyboard and on-screen controls,
  the disclosure, the volume-only default, the crash report, and replay.
- A second round timed out at 90 seconds with 50% shipped, two claps, one
  review, and eight percentage points lost. Dark mode stayed off.
- In the browser, a synthetic MediaStream fed the Web Audio analyser.
  Background read 0%, a slight increase registered about 6%, and loud
  input reached 100%. Verified rollback, separate clap peaks, a fresh
  burst for dark mode, and failure after 4.94 seconds of final silence.
- No room audio was sent to a speech provider during testing. Neither a
  physical crowd nor the hosted origin has been tested with this build.
  A single voice can trigger recognition, and overlapping voices can
  prevent a match. See [microphone behaviour and controls](README.md#what-the-microphone-hears).

# SHHHIP IT · Christmas build review

[Play the tested local version](http://127.0.0.1:4195/) in a fresh tab.
Version 5 is saved and has no deployment ID. The owner-only
[live Site](https://shhhip-it-night-shift.jjir0.chatgpt.site) still serves version 2.
The access check after saving showed one owner, no other users, no editors,
no groups, and no external visitors. Access policy revision 1 is unchanged.

| Item | Value |
| --- | --- |
| Tested local game revision | `498a9202a918e5e12d45caca6fd3c65237d9ef22` |
| Game and private source tree | `cfba96359073c8a4f0745f3911497cfe2cdd3ec3` |
| Site | `appgprj_6b2a03b20d3881919e026e4b91cc39e9` |
| Saved version 5 | `appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_c7b612be4dd48191b8893ce408188112` |
| Private source commit | `80ec0de0e1a9d06c69f5f2f16eeaad0a6f0e66c9` |
| Sites archive content hash | `sha256:4d545be27e38fe91f78afc4afee471634234c79a2f345b47fedf8b8abab6dcb1` |
| Local compressed archive SHA-256 | `c6918aaf0e4d555a0e04466169a3326da3980516246fcc06d662a1bfcea73830` |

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
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_c7b612be4dd48191b8893ce408188112"
}
```

## Verification

- All 20 Node tests passed, including the 20-second repeat, the history
  before the cursor at time zero, matching boundaries, checkpoints,
  permission handling, rollback, timeout, and final silence.
- A simulated half-second response delay with ten-point volume steps
  shipped in 65 seconds. A 750 ms delay shipped in 81 seconds. Holding
  55% during shipping timed out at 94% deployed. The round still allows
  90 seconds, and the wave pauses for the checkpoint tasks.
- The manual browser round shipped 100% in 61 seconds at 99% accuracy.
  A synthetic Web Audio stream shipped 100% in 62 seconds at 97% accuracy.
  Both completed three claps, three freezes, dark mode, the crash report,
  and replay. The microphone stream closed after the round.
- A restricted browser frame denied capture and offered manual recovery.
  Synthetic audio checks also covered a quiet rise, a noisy rollback,
  rejection of sustained noise as claps, fresh dark-mode activation,
  and failure 4.94 seconds into the final freeze.
- Checked the festive artwork, live trace, and cues at desktop, tablet,
  and phone sizes. The standalone preview logged no warnings or errors.
  The embedded test page still logged one MutationObserver error without
  a source location. It did not interrupt the runs.
- Files served from 4195 matched the tested game revision. Port 4187 still
  matched `17eb8a7`, and port 4191 still matched `8660a85`. The private
  archive matched the nine assets and the hosting manifest byte for byte.

The browser checks used synthetic audio. Physical room acoustics, device
permission prompts, and microphone access on the hosted origin remain
unverified. See [microphone behaviour](README.md#microphone-behaviour).

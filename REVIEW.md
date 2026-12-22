# SHHHIP IT · 90-second build review

[Play the tested local version](http://127.0.0.1:4187/).
Version 2 is saved and has no deployment ID. The owner-only
[live Site](https://shhhip-it-night-shift.jjir0.chatgpt.site) still serves version 1.
The access check after saving showed one owner, no other users, no editors,
no groups, and no external visitors. Access policy revision 1 is unchanged.

| Item | Value |
| --- | --- |
| Site | `appgprj_6b2a03b20d3881919e026e4b91cc39e9` |
| Saved version 2 | `appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_9d1329f0a6e0819193beebe7dd725049` |
| Private source commit | `0b199cef4d13a8e5e08278c518779c06ce75fc36` |
| Sites archive content hash | `sha256:e4ee6d55632b937ea67b4389b09ee34668704058b2200d20e638aa52aa107ad6` |
| Local compressed archive SHA-256 | `cd89c129e7e7767fb48b4d29463277e460cc410a5dce4ac590fceb47bb0b87c0` |

The saved source contains the eight game files under `dist/` and the
hosting manifest. The packager stages the latter at `dist/.openai/hosting.json`.
Each served file matched its tested SHA-256 digest, and the unpacked game
files matched the local originals byte for byte. Tests and documentation
remain outside the Site. No deployment is scheduled.

## Deployment control for review

After approval, recheck the owner-only audience, version, source commit,
and archive hash. The private publication action is
`deploy_private_site_version` with these exact arguments. Omit tunnel bindings.

```json
{
  "project_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9",
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_9d1329f0a6e0819193beebe7dd725049"
}
```

## Verification

- All 15 Node tests passed. They cover the deadline, progress, penalties,
  activities, prompts, initial clock, help markup, mic lifecycle, and endings.
- The final local browser round reached 100% with 22 seconds left. Both
  on-screen and keyboard input worked. Verified help, all activities, the
  final freeze, success, crash, and replay back to 01:30.
- The start screen fit at 320 × 640, 768 × 900, 1024 × 768, and 1440 × 900.
- The browser audio test fed a synthetic MediaStream to the Web Audio
  analyser. It verified two distinct stomps, a noisy rollback, rejection
  of an over-loud hum, a moderate hum, three claps, the three-part wave,
  a noise failure after 4.94 seconds of silence, and stream cleanup.
- This build has not been tested on the hosted origin or with a live room.
  See [microphone behaviour and controls](README.md#what-the-microphone-hears).

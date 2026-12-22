# SHHHIP IT private build review

The owner-only Site has saved version 1. No deployment was started.
The local preview serves the exact static files at http://127.0.0.1:4187/.
There is no hosted preview URL in the saved Site record. Hosted microphone
permission and physical room acoustics remain unverified.

| Item | Value |
| --- | --- |
| Site | `appgprj_6b2a03b20d3881919e026e4b91cc39e9` |
| Saved version | `appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_3e50fe08e028819184efcb3aedd5509d` |
| Private source commit | `bccb7f60680c7ab1840b1ad68d82089f064e206f` |
| Sites archive content hash | `sha256:2b46e094beee922db41c686879956050155e166ec3402b5eba5548b0c1023301` |
| Local compressed archive SHA-256 | `ca0ba8fbb801fe605667ead6a442c08d8655e62b01e51a92038f43bec47b646b` |

The Sites helper packaged the seven tested files in `dist/` and staged
the corresponding hosting manifest under `dist/.openai/`. The archive
contents were compared with local source. Sites records eight files.
The hashes identify different containers.

## Deployment control for review

The next action would be `deploy_private_site_version` with exactly these
arguments. It publishes the saved version to its current owner-only audience.
Recheck owner-only access before use. No tunnel bindings are required.

```json
{
  "project_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9",
  "version_id": "appgprj_6b2a03b20d3881919e026e4b91cc39e9~appgver_3e50fe08e028819184efcb3aedd5509d"
}
```

## Test evidence

- Eight Node tests passed, covering the timer, volume, wake-ups, rollback,
  claps, dark mode, final silence, late noise, crash, and mocked mic lifecycle.
- A manual browser run reached 100% with 53 seconds left, then displayed
  the crash and local incident report. Replay reset the meters and timer.
- Synthetic Web Audio input measured 0%, 42.5%, and 100%. Late noise at
  4.94 seconds failed the final check. The stream stopped at the end.
- The start screen fit at 320 × 640, 768 × 900, 1024 × 768, and 1440 × 900.
- No external AI, browser automation package, or third-party assets are needed.

# Contributing to SHHHIP IT

[Run the game locally](README.md#run-locally) · [Check a change](#check-a-change) · [Request review](#request-review)

## Set up a checkout

Follow the [local setup instructions](README.md#run-locally). From the
repository root, enable the pre-commit hook once per clone.

```sh
git config --local core.hooksPath .githooks
```

The hook checks staged lines for whitespace errors and conflict markers.
Start each change on a short-lived branch from an up-to-date `main`.
In a fresh clone, you can create one with `git switch -c feature/short-description`.

## Find the right file

The [hosting manifest](app/.openai/hosting.json) serves [`app/dist/`](app/dist/).
These are the editable game files. There is no compilation step.

| Area | Files |
| --- | --- |
| Round timing, scoring, and checkpoints | [`round.mjs`](app/dist/round.mjs) |
| Microphone capture and calibration | [`mic.mjs`](app/dist/mic.mjs) |
| Input, game loop, prompts, and receipt | [`app.mjs`](app/dist/app.mjs), [`prompt.mjs`](app/dist/prompt.mjs) |
| Target wave and live trace | [`chart.mjs`](app/dist/chart.mjs) |
| Pixel office and logo | [`office.mjs`](app/dist/office.mjs), [`logo.mjs`](app/dist/logo.mjs) |
| Layout, controls, and accessibility | [`index.html`](app/dist/index.html), [`style.css`](app/dist/style.css) |

Use UTF-8, two spaces per indentation level, and LF line endings. Windows
batch files use CRLF in the working tree. Keep generated files and
credentials out of Git. Use placeholders in `.env.example` if configuration
becomes necessary, and keep real values in `.env`.

## Check a change

Run the automated suite from the repository root with Node.js. The
[release checks](REVIEW.md#local-verification) used Node.js 24.

```sh
node --test
```

### Browser checks

For changes to input, timing, or the interface, start the local test server.

```sh
node audio-check.mjs
```

Use the **loopback URL printed by the command**. Its port differs from
the game server’s port. Open it in Chromium, keep the test tab active,
and run one check at a time. The server closes after five minutes.
The checks use synthetic audio and require no physical microphone.

| Path | Start | What to look for |
| --- | --- | --- |
| `/` | **Run synthetic audio check** | Calibration, thresholds, rollback, and stream shutdown pass. |
| `/rounds` | **Run browser rounds** | The simulated mic and manual rounds both merge and show receipts. |
| `/rounds#failures` | **Run failure rounds** in a fresh tab | Noise fails the release at 99%. The idle round times out at 0%. |

For both round checks, wait for **ROUNDS PASSED**, select **Check replay**,
and look for **DONE**. If you change microphone handling, distinguish
synthetic results from anything you verified with a physical microphone.

## Prepare a commit

Stage related changes together. Read the patch for unintended files and
sensitive values, then run the same check as the hook.

```sh
git diff --cached
git diff --cached --check
```

Fix any reported lines and stage them again. Keep each commit focused on
one change. Use a short, imperative title such as `docs: clarify setup`.

## Request review

Fetch the latest base and review the full branch diff before pushing.

```sh
git fetch origin main
git diff origin/main...HEAD
git diff --check origin/main...HEAD
```

Push your feature branch with `git push -u origin HEAD` and open a pull
request against `main`. Use the [pull request template](.github/pull_request_template.md)
to explain what changed, why, how you verified it, and what remains untested.
Update the [player guide](README.md#run-a-demo) if controls or cues change.

[GitHub Actions](.github/workflows/git-checks.yml) checks new lines for
whitespace errors and conflict markers. Run the game tests locally.
Address review feedback and wait for approval and passing checks before merging.

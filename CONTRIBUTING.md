# Contributing

Follow the [checkout instructions](README.md#set-up-a-checkout) to enable the
local hook. Start each change on a short-lived branch from an up-to-date `main`.

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/short-description
```

## Prepare a commit

Use UTF-8, two spaces per indentation level, and LF line endings. Windows
batch files (`.bat` and `.cmd`) use CRLF in the working tree.
Keep credentials and generated files out of Git. If configuration becomes
necessary, put only placeholders in `.env.example` and real values in `.env`.

Stage related changes together. Review the patch for unintended files and
sensitive values, then run the same check as the hook.

```sh
git diff --cached
git diff --cached --check
```

Fix any reported lines and stage them again. Keep each commit focused on one
change and give it a short, imperative title such as `docs: clarify setup`.

## Request review

Fetch the latest base and check the full pull request diff before pushing.

```sh
git fetch origin main
git diff --check origin/main...HEAD
git push -u origin HEAD
```

Open a pull request against `main`. Explain what changed, why, and how you
verified it. GitHub Actions checks the lines the branch introduces for
whitespace errors and leftover conflict markers. Address review feedback
and wait for approval and passing checks before merging.

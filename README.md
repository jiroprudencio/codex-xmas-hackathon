# Codex Xmas Hackathon

This repository contains the contribution guidelines and Git checks for the
hackathon. There is no application code yet, so Git is the only prerequisite.

## Set up a checkout

```sh
git clone https://github.com/jiroprudencio/codex-xmas-hackathon.git
cd codex-xmas-hackathon
git config --local core.hooksPath .githooks
```

Run the last command once per clone. It enables the pre-commit hook, which
checks staged changes for whitespace errors and leftover conflict markers.

See [Contributing](CONTRIBUTING.md) for branch, verification, and review steps.

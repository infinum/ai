# gh-attach

Tells agents that GitHub CLI 2.99.0+ can upload screenshots and screen recordings straight into pull requests, issues, and comments with the `--attach` flag. Most models were trained before the flag existed, so without this skill they ask you to drag images in through the browser.

## Usage

The skill triggers on its own when an agent opens or edits a PR or issue (or comments on one) with `gh` and there is media to include. To invoke it directly:

```
/gh-attach:gh-attach
```

(Plugin-installed skills are namespaced as `/<plugin>:<skill>`.)

## What it does

- Checks that the installed `gh` supports `--attach` (feature detection through `--help`). If not, the agent tells you to upgrade and does not use workarounds.
- Has the agent look at each image before upload, because an upload publishes it to everyone who can see the PR or issue.
- Shows how to attach with alt text, how to place images inside the body (for example a before/after table), and how video embeds.
- Handles partial upload failures without opening a duplicate PR.

## When to use

- PRs with UI changes: before/after screenshots, screen recordings.
- Bug reports and issue comments with a repro screenshot.

Requirements: `gh` 2.99.0 or later, GitHub.com or GitHub Enterprise Cloud (not Enterprise Server), and push access to the repository.

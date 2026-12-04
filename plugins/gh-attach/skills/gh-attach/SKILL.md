---
name: gh-attach
description: GitHub CLI 2.99.0+ has a repeatable --attach flag that uploads local images and videos into pull request, issue, and comment bodies. Use when creating or editing a GitHub PR or issue, or commenting on one, with gh and there is a screenshot, before/after image, GIF, screen recording, or other file (log, PDF) to include — or when the user asks to add an image or video to a PR, issue, or comment. For images and videos, prefer it over telling the user to drag files in through the browser, committing images to the repo just to link them, or calling undocumented upload endpoints. Not Cowork-ready — needs the local `gh` CLI and shell egress to github.com.
---

# Attach images and videos with `gh --attach`

Since **gh v2.99.0** (released 2026-09-01), these commands take a repeatable `--attach <file>` flag. It uploads a local image or video to GitHub and puts it in the body:

| Command | Effect |
|---|---|
| `gh pr create` / `gh issue create` | Uploads and adds to the new body |
| `gh pr edit` / `gh issue edit` | Without `--body`/`--body-file`, keeps the existing body and appends |
| `gh pr comment` / `gh issue comment` | Uploads into the comment |

Other commands do **not** take it: `gh pr review`, `gh release create` (releases use positional asset arguments or `gh release upload`), `gh gist`.

Your training data may predate this flag. Do not conclude it is missing — check.

## 1. Check that it is available

Feature-detect instead of comparing version strings:

```bash
gh pr create --help | grep -q -- '--attach' && echo supported
```

If not supported, `gh --version` shows the version. Tell the user that gh 2.99.0+ adds `--attach` and that they can upgrade (for example `brew upgrade gh`). Until then, open the PR without the media and say which files they should add in the browser. Do not commit screenshots to the repository only to link them, and do not script calls to undocumented upload endpoints.

Other limits:

- **Host:** GitHub.com and GitHub Enterprise Cloud only. Not GitHub Enterprise Server.
- **Access:** push access to the repository is required.
- **Count:** up to 50 files per command. The same file cannot be attached twice.
- **File types and sizes** (gh 2.105.0 source): images `png`, `jpg`/`jpeg`, `gif`, `webp`, `svg`, up to 10 MiB each. Videos `mp4`, `mov`, `webm`, up to 100 MiB each; the server can refuse smaller videos, depending on the account plan. gh refuses every other type (PDF, log, zip, CSV, HAR, …) and empty files before anything uploads. See [Other file types](#other-file-types).

## 2. Look at the file before you upload it

An upload publishes the file to everyone who can see the PR or issue, and it cannot be undone. Screenshots often catch tokens, emails, customer data, or other windows. View each image yourself before you attach it (most agents can read image files). If it shows something sensitive, stop and tell the user. Most agents cannot watch a video. Before you upload one, tell the user which video you will upload and ask them to confirm that it shows nothing sensitive, unless they gave it to you for this upload. Only attach files the user made or asked you to make, or that you made in this task.

## 3. Main use case: open a PR with screenshots and a screen recording

Put the media and the PR body file in one directory **outside the repository's working tree**, so that the media is not committed by mistake. Reference each file in the body with a relative Markdown path, and pass each file with `--attach`. gh uploads the files and replaces each local path with the uploaded URL.

**1. Make the media directory.** Use your session's scratch directory, or create one with `mkdir -p` or `mktemp -d`. Write its **absolute path** literally in every later command. Shell variables (such as `MEDIA=$(mktemp -d)`) are usually lost between separate tool calls, and running `mktemp -d` again makes a new, empty directory. Save or copy the screenshots and the recording into this directory. The example uses `/tmp/pr-media-login-fix`.

**2. Write the body file** (`/tmp/pr-media-login-fix/pr-body.md`, next to the media):

```markdown
## Summary

- Shows the server error message under the login form instead of a generic toast.

## Screenshots

| Before | After |
|---|---|
| ![Login form before the fix: generic error toast](./login-before.png) | ![Login form after the fix: error message under the password field](./login-after.png) |

## Screen recording

![Login flow after the fix](./login-flow.mp4)

## Test plan

- [ ] Log in with a wrong password and check the error message.
```

**3. Open the PR** from the repository, with the same absolute path:

```bash
gh pr create --draft --title "Show the login error under the form" \
  --body-file /tmp/pr-media-login-fix/pr-body.md \
  --attach /tmp/pr-media-login-fix/login-before.png \
  --attach /tmp/pr-media-login-fix/login-after.png \
  --attach /tmp/pr-media-login-fix/login-flow.mp4
```

Result: the two screenshots show in the table, and the video shows as a player under "Screen recording".

Rules for the body:

- **Paths.** gh resolves a relative path in a `--body-file` against **that file's directory** first, then the working directory, and matches it to an `--attach` file by absolute path. Absolute paths in both the body and `--attach` also work.
- **Use Markdown, not HTML.** gh rewrites `![alt](path)` images, `[text](path)` links, and reference-style link definitions. HTML such as `<img src="./a.png" width="400">` is not one of these forms, so do not use it for local files. Paths inside code spans and code fences are left alone.
- **Videos.** A video plays only when `![…](./file.mp4)` is the only content in its paragraph. Anywhere else, for example in a table cell or next to text, gh turns it into a plain link. Put each video in its own paragraph. A video cannot have alt text, and gh refuses a video embedded through a reference-style definition (`![demo][1]`).
- **Images.** The alt text written in the body is kept. Write alt text that says what the screenshot shows, not only the file name.
- **Not referenced.** gh appends any attached file that the body does not reference at the end of the body.
- **Short interactions.** For a few seconds of UI motion, a `gif` shows inline like an image. For longer flows, use `mp4`.

### Other commands

When you do not write a body, use `#` to give alt text:

```bash
# Add media to an existing PR or issue (the body is kept and the media is appended)
gh pr edit 456 --attach './after.png#Settings screen after the fix' --attach ./walkthrough.mp4

# Comment with a repro screenshot
gh issue comment 123 --attach './repro.png#Crash dialog after tapping Save'
```

Quote each `--attach` value. Otherwise the shell splits alt text at spaces, and some shells (zsh with `extendedglob`) treat `#` as a glob character.

### Other file types

gh refuses files that are not in the list in step 1, for example PDF, log, zip, CSV or HAR files. Then:

- **Text** (logs, stack traces, config): put it in the body in a fenced code block. If it is long, put it in a `<details>` block. Remove secrets and personal data first.
- **Convert** when a supported format shows the same thing: for example a screenshot of the relevant PDF page, or `ffmpeg -i demo.mkv demo.mp4` when `ffmpeg` is installed.
- **Otherwise**, open the PR without the file and tell the user which file to drag into the PR description in the browser. The web editor accepts more file types than gh.

Do not commit a file to the repository only to link it from the PR.

## 4. Handle failures without duplicating the PR

If some uploads fail, gh still creates (or updates) the PR or issue with the files that succeeded. It then **exits non-zero but prints the URL to stdout**.

- Read stdout for a URL before you treat a non-zero exit as "nothing happened". **Do not re-run `gh pr create`** — that opens a second PR.
- gh uploads the files in order, stops at the first failed upload, and names only that file. It does not try the files after it. Each referenced file that did not upload stays a local `./` path in the body, and each unreferenced one is missing.
- Save the live body next to the media and attach each file that still has a `./` path, plus any unreferenced file that is missing: `gh pr view <number> --json body --jq .body > /tmp/pr-media-login-fix/live-body.md`, then `gh pr edit <number> --body-file /tmp/pr-media-login-fix/live-body.md --attach <file> …` (for an issue, `gh issue view` and `gh issue edit`). Without `--body-file`, gh resolves `./` paths against the working directory only, so the broken link stays and the file is appended at the end. Do not reuse `pr-body.md`: it puts back the local paths of the files that already uploaded.
- If gh reports a permission or authentication error, show the user the error. Do not try to work around it.

## Reference

- `gh pr create --help` (and the same for the other commands): the authoritative text for your installed version.
- GitHub Docs: [Attaching files with GitHub CLI](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli).
- gh source: [`internal/attachments/userasset.go`](https://github.com/cli/cli/blob/v2.105.0/internal/attachments/userasset.go) (file types and sizes), [`internal/attachments/references.go`](https://github.com/cli/cli/blob/v2.105.0/internal/attachments/references.go) (how body references are rewritten), [`internal/attachments/attach.go`](https://github.com/cli/cli/blob/v2.105.0/internal/attachments/attach.go) (upload order and partial failure).
- Release notes: [cli/cli v2.99.0](https://github.com/cli/cli/releases/tag/v2.99.0).

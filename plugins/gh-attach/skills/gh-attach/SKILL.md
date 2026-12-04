---
name: gh-attach
description: GitHub CLI 2.99.0+ has a repeatable --attach flag that uploads local images and videos into pull request, issue, and comment bodies. Use when creating or editing a GitHub PR or issue, or commenting on one, with gh and there is a screenshot, before/after image, GIF, or screen recording to include — or when the user asks to add an image or video to a PR, issue, or comment. Prefer it over telling the user to drag files in through the browser, committing images to the repo just to link them, or calling undocumented upload endpoints. Not Cowork-ready — needs the local `gh` CLI and shell egress to github.com.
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
- **Files:** images and videos only. Up to 50 files per command. The same file cannot be attached twice.

## 2. Look at the file before you upload it

An upload publishes the file to everyone who can see the PR or issue. Screenshots often catch tokens, emails, customer data, or other windows. View each image yourself before you attach it (most agents can read image files). If it shows something sensitive, stop and tell the user. Only attach files the user made or asked you to make, or that you made in this task.

## 3. Use it

```bash
# Alt text follows '#'. Without it, gh uses the file name.
gh pr create --title "Fix login error state" --body-file pr-body.md \
  --attach './screenshots/login-before.png#Login form before the fix' \
  --attach './screenshots/login-after.png#Login form after the fix'

# Add media to an existing PR or issue (body is kept, media appended)
gh pr edit 456 --attach ./demo.mp4

# Comment with a repro screenshot
gh issue comment 123 --attach './repro.png#Crash dialog after tapping Save'
```

Quote each `--attach` value. Otherwise the shell splits alt text at spaces, and some shells (zsh with `extendedglob`) treat `#` as a glob character.

### Place media inside the body

By default, gh appends attachments at the end. To put an image in a specific place, reference the local path in the body and also pass it with `--attach`. gh rewrites the reference to the uploaded URL:

```markdown
## Before / after

| Before | After |
|---|---|
| ![Login form before the fix](./screenshots/login-before.png) | ![Login form after the fix](./screenshots/login-after.png) |
```

```bash
gh pr create --title "…" --body-file pr-body.md \
  --attach ./screenshots/login-before.png --attach ./screenshots/login-after.png
```

- Paths in a `--body-file` resolve relative to **that file's directory**, then the working directory. Write the body file in a place where the relative paths resolve, or use absolute paths in both the body and `--attach`.
- When the body already references the file, the alt text written in the body is kept.
- **Video:** no alt text is possible. A video renders as a player only when its reference is the only content in its paragraph. Otherwise it renders as a link. Put each video on its own line with blank lines around it.

## 4. Handle failures without duplicating the PR

If some uploads fail, gh still creates (or updates) the PR or issue with the files that succeeded. It then **exits non-zero but prints the URL to stdout**.

- Read stdout for a URL before you treat a non-zero exit as "nothing happened". **Do not re-run `gh pr create`** — that opens a second PR.
- Add the missing files to the existing PR with `gh pr edit <number> --attach <file>` (or `gh issue edit`).
- If gh reports a permission or authentication error, show the user the error. Do not try to work around it.

## Reference

- `gh pr create --help` (and the same for the other commands): the authoritative text for your installed version.
- GitHub Docs: [Attaching files with GitHub CLI](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli) — supported file types.
- Release notes: [cli/cli v2.99.0](https://github.com/cli/cli/releases/tag/v2.99.0).

# figjam-audit-inventory

Create the FigJam board that tracks the screens in an accessibility audit. Each screen gets a name, its screenshot and a checklist of the accessibility tests still to do. Use when you want an audit tracker or a "screens to audit" board, or mention `/infinum-accessibility:figjam-audit-inventory`.

## Where to run it

Use the **Claude Code tab** in the Claude desktop app, so the skill can upload your screenshot files to Figma from your machine. In regular chat it cannot read files, so drop the screenshots into the board yourself and the skill organises them.

## Usage

```
/infinum-accessibility:figjam-audit-inventory
```

(Plugin-installed skills are namespaced as `/<plugin>:<skill>`.)

The skill first checks that the Figma connector is available and asks whether a board for this audit already exists. If it does, give the link: the skill reads the flows and checklist from it and continues there.

For a new board it asks, once:

- the project name
- the URL of the Figma project to place the file in (without it, the board goes to your drafts)
- the audit format: mobile app, web, or both
- the platforms (Android, iOS, or both) and the screen readers or browsers in scope
- whether several people are reviewing, and their names
- whether to include dark mode (mobile)
- whether you already know how the screens group into flows

It then suggests a checklist and waits for you to confirm or change it. After that it creates the board and waits for your screenshots.

## Suggested checklists

Based on past audit boards. Change anything you like.

- **Mobile:** Voice Over, Talkback, Android Switch, iOS Switch, A11y Inspector, A11y Scanner, and optionally Dark mode checked. Only the rows for your chosen platforms are included.
- **Web:** Talkback on Chrome, Voiceover on Safari, Voiceover on Safari iOS, NVDA on Firefox, JAWS on Edge, Keyboard, Axe DevTools.
- **Several reviewers:** one `<Name> Reviewed` checkbox per reviewer on every screen.

## What it produces

A FigJam board with one section per flow. Each screen shows its name, a checklist of unticked checkboxes beside it, and the screenshot. Send more screenshots at any time and they are named, added to the matching flow, and given the same checklist. You and your team tick the boxes as you test.

It also reports progress on request, and adds or removes a check on every screen if the checklist changes.

## Requirements

- The remote Figma connector.
- Screenshot file paths (Claude Code tab), or screenshots dropped into the board.
- Check the client agreement allows sharing the screens with an AI tool, and leave out screens with real personal data.

## Part of

`infinum-accessibility`, next to `figma-design-accessibility-audit`, `accessibility-internal-qa` and `accessibility-audit-report`.

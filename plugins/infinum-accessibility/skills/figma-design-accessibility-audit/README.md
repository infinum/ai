# figma-design-accessibility-audit

Audit Figma designs against the Infinum Accessibility Guidelines and produce a new Figma file with a checklist page and, if you choose, a page of notes for developers. Use when the user asks for an accessibility audit, a11y review, WCAG check or DIR of Figma screens, or says "audit these designs", or mentions `/infinum-accessibility:figma-design-accessibility-audit`.

## Where to run it

Use the **Claude Code tab** in the Claude desktop app. The skill downloads screenshots from Figma with `curl`, and in the Claude Code tab that call runs on your own machine. In regular chat or Cowork it runs in a sandbox with a network allowlist, and the screenshot steps fail with a 403 ("no rule or network setting allows this host") until an org owner allows `www.figma.com` and `*.figma.com`.

The quick audit mode (findings in chat, no file) works in either place, but the Figma connector must still be able to read your designs.

## Usage

```
/infinum-accessibility:figma-design-accessibility-audit
```

(Plugin-installed skills are namespaced as `/<plugin>:<skill>`.)

The skill first asks whether you want a full report or a quick audit. A quick audit posts design-owned findings in chat, with no file and no dev notes, for an internal check while you design. For a full report it also asks for the designs to audit (default: every screen), platform, component library, project phase and constraints, where to place the audit file in Figma, the reviewer and flow names, whether to show or hide dev-owned criteria (default: show), and whether to include the Notes for developers page (default: no). It shows a short plan and waits for approval before building.

## What it produces

A new Figma file with one page, and a second if you choose it:

1. **a11y design audit**: the Infinum checklist (60 criteria) filled in, built to the same layout every run, with reviewer, flow and error counts in the headers, a short "what to check" line and a WCAG link under every criterion. Below it, an "Issues found" frame as wide as the checklist, with each full screen annotated. Mistakes that come from one shared component, colour or token are reported once as a systemic issue. It links to the Infinum Accessibility Guidelines file instead of copying it.
2. **Notes for developers** (optional): dev-owned items (alt text, ARIA, focus order, behaviour) written as suggestions to confirm with developers and QA, with screenshots.

In the file, severity is a chip (Must fix, Should address, Consider). In chat, a quick audit uses 🔴🟠🔵. Issues are sorted by owner: dev-owned items are shown as "to be reviewed once implemented" (or hidden, if you choose), and copy or content issues are left out.

## Requirements

- Figma MCP connector (`create_session`, `create_new_file`, `use_figma`, `get_metadata`, `get_design_context`, `get_screenshot`, `upload_assets`, `whoami`).
- The `figma-use` skill from the official Figma plugin, loaded before every `use_figma` call.
- Access to the Infinum Accessibility Guidelines file.
- `curl` on the machine running Claude, to download screenshots from Figma and upload them back (see `references/build-patterns.md`).
- For cropping screenshots, Python 3 with Pillow (`pip install pillow`), or `sips` (macOS only).
- Network access to `*.figma.com`. In a restricted workspace, such as Cowork with an allowed-domains list, the screenshot steps fail until that domain is allowed.
- Optional: the `designer-toolkit:ux-writing` skill, used for the finding copy if present. Install it with `/plugin marketplace add Owl-Listener/designer-skills`, then `/plugin install designer-toolkit@designer-skills`.

## Part of

`infinum-accessibility`, together with `accessibility-audit-report`, which logs the audit's findings in a Google Doc report and VPAT/ACR.

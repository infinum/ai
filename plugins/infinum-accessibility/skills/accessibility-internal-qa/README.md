# accessibility-internal-qa

Turn accessibility issues found during internal QA into Productive tickets, as copy-paste text or added straight into Productive. Use when you want a ticket for an accessibility issue, or mention `/infinum-accessibility:accessibility-internal-qa`.

## Usage

```
/infinum-accessibility:accessibility-internal-qa
```

(Plugin-installed skills are namespaced as `/<plugin>:<skill>`.)

Describe the issue or send a screenshot, say which pages are affected, and say what the project is built with (language, framework or UI toolkit). If you don't know, ask a developer: the remediation is then technology-neutral. The skill asks whether you want the tickets added straight to Productive or kept in chat (chat is the default), and returns one ticket per issue in chat either way.

## What it produces

One plain-text ticket per issue, each in its own code block so it copies cleanly:

- **Title**
- **Severity** (Critical, High, Medium, Low, Informative)
- **Affected pages**
- **Description**
- **Remediation**, ending with a retest step
- **WCAG reference** with the Understanding link

## Coverage check

When you say you are done, the skill reviews your issues and screenshots and suggests, in chat, areas you may have overlooked or want to test next (for example the same component on other pages, other states, or related criteria). These are prompts to test, not tickets.

## Adding tickets to Productive

If you choose Productive, the skill asks you to connect the Productive connector if it is not connected, then asks:

- which project and task list to add the tickets to
- who to assign them to
- the title format (suggested: `[Accessibility] <issue title>`)

If you choose chat, or the connector can't be connected, you just keep the copy-paste tickets. It shows a summary and waits for your confirmation before creating anything. It checks for duplicate titles first, creates one task per issue with severity, affected pages, remediation and WCAG reference in the description, and reports the created tasks. It does not upload screenshots, so attach those in Productive yourself.

When you send a screenshot, it also returns a copy with the affected element circled (magenta on light backgrounds, yellow on dark) to attach to the ticket. No Google Doc is created, and there are no counts or VPAT. For the full report, use `accessibility-audit-report`.

## Requirements

The Productive connector is optional and only needed to add tickets directly. Without it the skill gives copy-paste text. Annotated screenshots need Python with Pillow (`pip install pillow`) and a place to save the image, so use the Claude Code tab for those. Without them the skill still writes the tickets and describes where the element is.

## Part of

`infinum-accessibility`, next to `figma-design-accessibility-audit` and `accessibility-audit-report`.

# infinum-accessibility

Four skills that cover accessibility from the audit tracker and design audit to internal QA tickets and the final report.

| Part | Skill | What it does |
|---|---|---|
| 1 | [`figjam-audit-inventory`](skills/figjam-audit-inventory/) | Create the FigJam board that tracks the screens being audited. Name and group the screenshots you send, and give each screen a checklist of accessibility tests (mobile or web, by platform and screen reader), with optional per-reviewer checkboxes. |
| 2 | [`figma-design-accessibility-audit`](skills/figma-design-accessibility-audit/) | Audit Figma designs against the Infinum Accessibility Guidelines. Creates a Figma file with a filled-in checklist with annotated issues, linked to the guidelines, and an optional page of notes for developers. |
| 3 | [`accessibility-internal-qa`](skills/accessibility-internal-qa/) | Turn accessibility issues found in internal QA into Productive tickets: title, severity, affected pages, description, remediation and WCAG reference. Copy-paste text in chat, or added directly through the Productive connector. |
| 4 | [`accessibility-audit-report`](skills/accessibility-audit-report/) | Build or update a web or mobile accessibility audit report (Google Doc) and generate a matching VPAT/ACR on request. |

Install with `/plugin install infinum-accessibility@infinum-ai`.

Run `figma-design-accessibility-audit` in the **Claude Code tab** of the Claude desktop app. In chat or Cowork its screenshot steps need `*.figma.com` on the workspace network allowlist. See the skill's [README](skills/figma-design-accessibility-audit/README.md#where-to-run-it).

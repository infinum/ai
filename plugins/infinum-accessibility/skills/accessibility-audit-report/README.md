# accessibility-audit-report

Build or update a web or mobile accessibility audit report (Google Doc) in the Infinum format, and generate a matching VPAT/ACR on request. Use when the user is auditing a website, web app, or mobile app against WCAG 2.2 AA, wants findings logged in an audit report, or asks for a VPAT/ACR, or mentions `/infinum-accessibility:accessibility-audit-report`.

## Usage

```
/infinum-accessibility:accessibility-audit-report
```

(Plugin-installed skills are namespaced as `/<plugin>:<skill>`.)

The skill first checks that the Google Docs and Google Drive connectors are available. It then asks whether a report already exists, whether the product is web, mobile, or both, and what technology it is built with, then:

1. **New report** — collects the key information (client, product, versions or URLs, reviewer, test environments and tools), copies a previous report as the template when one is available, and clears all product-specific content. A fresh report starts with zero issues.
2. **Logging issues** — the auditor describes each issue in plain language; the skill turns it into the report's issue template and keeps the severity list, conformance table, counts, and issue numbering in sync.
3. **Screenshots** — each screenshot sent for an issue gets an annotated copy that circles the affected area.
4. **When you say "I'm done"** — the skill checks every issue for gaps (missing fields, screenshots, retest steps, out-of-sync counts), suggests areas you may have overlooked, then drafts which criteria it thinks are Supports and which are Not Applicable. It asks you to confirm or correct those lists, and only then adds them to the doc.
5. **Assessment conclusion** — a short prose summary of themes, strengths, and what needs fixing, with no counts and no specific issues.
6. **VPAT/ACR** — on request, asks which standards the VPAT must cover (WCAG 2.x, Revised Section 508, EN 301 549, or any mix), which WCAG version and levels, and which product types are in scope. It copies the VPAT 2.5Rev template, deletes the sections and cross-references that do not apply, and fills the rest from the audit's conformance table. The skill asks at the start whether you want a VPAT. If you do, it reminds you now and then during testing to tell it what the app does well, and uses those notes, together with the failures, in the VPAT's reasons for each rating.

Between sessions, the skill keeps internal working notes (technology, VPAT answer, what the app does well, confirmed Supports and Not Applicable lists) in a separate Google Doc in your own Drive. Do not share that document with the client. To continue an audit, give the skill the report link and it looks for the notes.

The skill never invents findings: it only documents issues the auditor reported, showed, or confirmed in testing.

## Requirements

- Google Docs and Google Drive connectors (the report and ACR are Google Docs).
- Python 3 with Pillow (`pip install pillow`), for screenshot annotation and for parsing large Google Docs output.
- Access to the report template and the VPAT template Google Docs linked in the skill.

## What the report contains

About the audit (key information, severity scale, conformance scale), executive summary (findings overview, severity list, conformance table, assessment conclusion), methodology, test results across four sections (screen reader, semi-automated, manual, exploratory), and recommendations and next steps.

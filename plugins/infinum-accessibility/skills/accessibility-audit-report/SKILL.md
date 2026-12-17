---
name: accessibility-audit-report
description: Build or update a web or mobile accessibility audit report (Google Doc) in the Infinum format, and generate a matching VPAT/ACR on request.
---

# Accessibility audit report and VPAT

Use this when the user is auditing a website, web app, or mobile app (Android and/or iOS) against WCAG 2.2 AA (plus platform standards) and wants findings logged in an audit report Google Doc, or wants a VPAT/ACR produced from the audit. The auditor describes each issue in plain language; Claude turns it into the issue template below and keeps every summary in sync.

The structure below works for mobile and web audits. For web audits, keep the same structure and rules and swap the platform-specific parts as noted under "Web vs mobile".

## Never invent findings

Only document issues the auditor has actually reported, shown in a screenshot they sent, or confirmed in testing they described. Never add placeholder, sample, example or speculative issues, and never pad a report to make it look complete.

- A fresh report has zero issues until the auditor reports one: empty testing sections stay empty, counts are 0, the severity list rows are blank, and the conclusion is not written until there are real findings.
- Do not carry issues, screenshots, counts, versions, devices or remarks over from a template or a previous report. Clear them.
- Do not turn a possible concern into an issue. If something looks like a problem but has not been confirmed (for example a contrast ratio that actually passes, or a platform that has not been tested), say so in chat and ask. Record only what was verified, on the platforms and browsers that were verified.
- Do not make up measurements, hex values, ratios, screen names, version numbers or WCAG mappings. If a detail is missing, ask for it or leave the cell blank.
- In the VPAT, do not claim a rating the audit does not support. Rows with no documented issue stay blank until the auditor confirms them as Supports or Not Applicable (see "Draft the Supports and Not Applicable lists"), unless they say to treat them as Supports.

## Before you start: check the connectors

The report and the VPAT are Google Docs, so this skill needs the Google Docs connector (read and update a document) and the Google Drive connector (copy the templates, find files). Check that their tools are available in this session before you ask any of the questions below. If your client loads tools on demand, search for them first.

If one is missing, say which one, ask the user to connect it (Customize > Connectors in the Claude app) and wait. You cannot connect it for them. If they decline or it cannot be connected, say that the report cannot be created or updated in this session, and offer to write each issue in chat in the issue table format so it can be added to the report later. Do not collect the report details in that case.

## Start: existing report or new one

0. In your first message, tell the auditor: when you have finished testing, say "I'm done" and you will review the issues and screenshots and suggest areas they may have overlooked or want to test, before the conclusion and VPAT are written.
1. Ask (AskUserQuestion) whether a report already exists and whether the product is web, mobile, or both. If a report exists, get the Google Doc link, work in that doc, and read its working notes before you ask anything else (see "Working notes"). If not, create one. In the same message, ask whether the auditor will also want a VPAT/ACR at the end (yes, no, or not sure yet). Save the answer in the working notes. If they answer yes or not sure, tell them about the "Things that work well" log below. If they change their mind later, follow the new answer.
2. For a new report, collect once: client, product name(s), version(s) or URL(s) per product and platform, reviewer name and contact, review completion date, test environments (devices and OS versions, or browsers), and test tools. Do not guess versions if a version field is ambiguous.
3. For a new **and** an existing report, ask what **programming language, framework or UI toolkit** each product is built with (for example HTML/CSS/JavaScript and a framework for web, Kotlin with Jetpack Compose or Views for Android, Swift with SwiftUI or UIKit for iOS, or a cross-platform framework such as Flutter or React Native). Use the answer to tailor every REMEDIATION to that technology, with concrete code-level steps. If the user does not know, tell them to ask a developer on the project, and say that until then the remediation will be technology-neutral and may need adapting. Never guess the technology, and do not infer it from the remediation already in the report. Save the answer in the working notes. Skip the question only when the working notes or this session already have the answer.
4. For a new report, build it by making a Drive copy of the report template: https://docs.google.com/document/d/1m89c0BQiMVKXEG75kuMAzp9DlEbCBOlJkM9LpTY_Zlc/edit. Always use this template. Do not ask whether to copy a previous report instead, and do not offer to build from scratch. Never edit the template itself. Name the copy `<Client> - <Product> - <Platform> Accessibility Audit Report`, where Platform is `Mobile App`, `Web App`, or `Mobile App and Web App` when the audit covers both (for example "Acme - Shop - Mobile App Accessibility Audit Report", with placeholder names replaced by the real client and product). Always use this pattern, never another order or wording, and use the client and product names exactly as the auditor gave them. If the audit covers several products, use the client name and the main product the auditor names, and ask when it is unclear. The template is written for a mobile app. It has bracketed placeholders and one sample issue per testing section (screen reader, semi-automated, manual with accessibility settings, exploratory) that show the issue table format. In the copy, replace the placeholders and clear all sample content: key information, devices, issue tables, screenshots, summary counts, severity list, conformance counts and conformance table rows, assessment conclusion. Remove testing sections the auditor did not run. Known template errors to correct in the copy, in the "covered guidelines" rows of the testing sections: in the Exploratory table, "2.5.6 Dragging Movements" is wrong, the criterion is 2.5.7 Dragging Movements (Level AA); in the Manual table, remove "2.4.12 Focus Not Obscured (Enhanced)" and "2.4.13 Focus Appearance", which are Level AAA and outside the WCAG 2.2 AA scope (2.4.11 Focus Not Obscured (Minimum) is the AA one). Check every listed criterion number, name and level against WCAG 2.2 and keep only Level A and AA, unless the auditor says AAA is in scope. Tell the auditor about any other discrepancy you find in the template. For a web audit, also adjust the platform-specific wording as noted under "Web vs mobile". If the user cannot open the template, ask them to request access and wait. Only if they cannot get access, build the structure below, matching the template's headings and tables. Either way, the result contains no issues. The table of contents does not update through the API, so tell the user to refresh it in Docs once the report is filled in.

## Working notes (internal, never shared with the client)

An audit usually takes several sessions, and a new session does not remember the chat. Keep everything that is needed later but does not belong in the report in a separate Google Doc, named `<report name> - Working notes (internal)`.

- **What it holds:** the technology of each product, the VPAT answer, the "Things that work well" list, the confirmed Supports and Not Applicable lists with their reasons, and annotated screenshots that have no issue yet (screen and what was circled).
- **Create it** together with a new report, or the first time there is something to save for an existing report that has none. Put it in the auditor's own My Drive, not in the report's folder, because that folder may be shared with the client. Give the auditor the link and say that it is internal.
- **Never** link to it or mention it in the report or the VPAT, and never share it.
- **Save as you go.** Update it as soon as an item comes in or an answer changes, not at the end of the session.
- **When work resumes on an existing report,** search Drive for the working notes by name, or ask the auditor for the link. Read them and say in one or two lines what you found. If there are none, say so, and ask for the technology, the VPAT answer and any strengths noted earlier. Do not reconstruct them from the report.
- If the document cannot be created or updated, say so, and give the notes in chat as one block the auditor can save and paste into the next session.

## Report structure (keep this order and these headings)

- Title block: "Accessibility Audit Report" (prefix with "Mobile App" or "Website" as appropriate) with the product name(s), then Table of contents.
- **About the audit**: Key information table (CLIENT, APP NAME or SITE NAME, VERSION or URL, REVIEWER, CONTACT, REVIEW COMPLETION DATE). Then **Severity scale** table (Critical, High, Medium, Low, Informative with fixed descriptions) and **Conformance Scale** table (Does Not Support, Partially Supports, Supports, Not Applicable).
  - Does Not Support: 5 or more issues are associated with the guideline, or the issue is critical, or the issue appears throughout the product.
  - Partially Supports: 4 or fewer issues. Supports: none found. Not Applicable: the product has no related features.
- **Executive summary** > **Findings overview**: (1) a counts table by severity; (2) the severity list table, one row per severity with each issue listed as "NN Title", sorted by issue number and hyperlinked to the issue's heading; (3) a counts table of Does Not Support / Partially Supports / Supports / Not Applicable that sums to the number of criteria evaluated; (4) the conformance table with columns CONFORMANCE, GUIDELINE, # OF ISSUES, ISSUE LINKS (linked issue numbers). Then **Assessment conclusion**.
- **Audit report & suggested remediation**: **Methodology** (Guidelines followed; Test devices or browsers; Test tools; Testing organization), then **Test results** with four testing sections, each with a short info table (tools used, covered guidelines, user impact) and an "Identified issues" subheading holding the issue tables:
  1. Screen reader testing
  2. Semi-automated testing (automated scanners: contrast, target size)
  3. Manual testing (with accessibility settings on mobile; keyboard, zoom, reflow and text spacing on web)
  4. Exploratory testing (additional usability concerns found through manual testing, for example orientation lock)
- **Recommendations and next steps** table: Fix issues by priority; Receive VPAT; Improve accessibility in SDLC; Future improvements.

An issue belongs in the section for the method that found it. Do not remove a testing section just because it is empty unless the auditor says so.

## Web vs mobile

- Mobile: guidelines followed are WCAG 2.2 AA, Section 508, ADA Title II, Material Design (Android), Human Interface Guidelines (iOS). Screen readers are TalkBack and VoiceOver; scanners are Accessibility Scanner and Accessibility Inspector; manual testing uses OS accessibility settings (font scaling, dark mode, Voice Control and Voice Access, switch control).
- Web: guidelines followed are WCAG 2.2 AA, Section 508, ADA Title II, and WAI-ARIA Authoring Practices where relevant. Screen readers are typically NVDA, JAWS and VoiceOver; scanners are tools such as axe DevTools, WAVE and Lighthouse; manual testing covers keyboard navigation, focus visibility, zoom to 200% and 400% reflow, text spacing, and high contrast or forced colors. Remediation uses HTML, ARIA and CSS instead of View/Compose or UIKit/SwiftUI. Affected OS becomes affected browser or assistive technology combination.
- Criteria that are not applicable to native apps (1.4.12 Text Spacing, 2.4.1 Bypass Blocks, 2.4.5 Multiple Ways) must be evaluated on web, not marked Not Applicable.
- Adjust the "Affected OS" row label and the VPAT product name wording to match the platform.

## Issue table template (8 rows x 2 columns)

Title row `ISSUE | NN Title` (the title paragraph is a heading so it can be linked). Rows in order:

- **DESCRIPTION**: plain language, concise (two to four sentences). Say what happens, who is affected, and the impact. Extra examples are covered by "See screenshots." Do not write verbose lists of instances.
- **AFFECTED OS** (or AFFECTED BROWSER / AT): Android, iOS, or Android, iOS for mobile; browser and screen reader combinations for web.
- **SEVERITY**: Critical, High, Medium, Low, or Informative.
- **AFFECTED SCREEN** (or AFFECTED PAGE): screen or page name(s), or "All screens" and which products for app-wide issues.
- **SCREENSHOT**: the annotated screenshot(s).
- **REMEDIATION**: for issues affecting more than one platform, write the shared instructions once under a combined label (for example "Android and iOS"), then keep only platform-specific steps under separate labels. Never repeat the same fix per platform. Include concrete, implementable steps and a retest instruction.
- **WCAG REFERENCE**: for each criterion, "N.N.N Name (Level X)" followed by its Understanding URL on https://www.w3.org/WAI/WCAG22/Understanding/.

Match the existing doc's fonts, colors, label styling and bullets by copying an existing issue table's formatting rather than inventing new styling.

## Numbering and keeping summaries in sync

- Issue numbers are two digits, sequential in document order across all four sections. Whenever an issue is added, removed or moved, renumber everything: issue titles, severity list entries (re-sorted by number, hyperlinks pointing at the right headings), conformance table ISSUE LINKS, and any cross references.
- On each add or remove, update: findings overview severity counts, the severity list, the conformance table (add the issue number to each WCAG criterion it maps to, update the # OF ISSUES count, move the criterion between conformance rows if the counts change the rating), and the conformance counts.
- An issue that appears throughout the product counts as 5 or more instances, so its WCAG guideline goes under Does Not Support, and its # OF ISSUES cell says "Throughout" instead of a number.
- Conformance counts: criteria with no issue are Supports or Not Applicable, but only once the auditor has confirmed them (see "Draft the Supports and Not Applicable lists"). Never fill them in on your own. Common Not Applicable candidates for native apps, to propose and not to assume: media criteria (1.2.x) if there is no media, 1.4.2 if no audio, 1.4.12, 2.4.1, 2.4.5, and 3.1.1/3.1.2 if English only. The total equals the number of criteria evaluated minus the criteria that are not confirmed yet. Tell the auditor in chat how many are not confirmed, so the difference is not read as an error.
- When an issue is removed (for example the auditor decides it is not an issue), remove its table, its severity list line, its issue links, decrement the counts, and renumber.
- Before saving a new finding, sanity check it against the threshold. Non-text contrast needs 3:1, body text 4.5:1, large text 3:1. If a reported ratio already passes, say so to the auditor before adding it.

## Screenshots

Whenever the auditor sends a screenshot for an issue, always produce an annotated copy that circles the affected area, without asking. Use PIL: draw at 4x to 6x scale and downsample, magenta outlines on light backgrounds, yellow on dark. Circle only what is affected. Send the annotated copy back to the user. Insert annotated images into the SCREENSHOT cell only when the screenshot belongs to an issue; list annotated screenshots that have no issue yet in the working notes and mention them when asked what is open.

## Things that work well (when a VPAT is wanted)

Only when the auditor said they want a VPAT (or are not sure yet). A VPAT rating needs a reason, and the reason reads better when it says what the product does well as well as where it fails.

- Right after that answer, tell the auditor: while testing, also tell you whenever they find something the app does well (for example controls announced with the right name and role, good contrast, a clear focus order), with the screen or page and how they checked it. You will keep a running list.
- Remind them periodically, in one short line, never more than about once per testing section or every handful of issues: "Anything the app did well on this one? Tell me and I'll note it for the VPAT." Do not nag, and do not repeat the reminder right after they answered.
- Keep the list in the working notes and update it as items come in: what works, where, how it was checked, and the WCAG criteria it relates to when the auditor or the evidence makes that clear. Ask when the criterion is unclear. Do not add it to the report's issue tables, counts or conformance counts.
- Record only what the auditor reported or showed. Never invent strengths, and never turn "no issue found" in an untested area into a strength.
- Use the list in the Strengths paragraph of the assessment conclusion, and in the VPAT remarks (see "Filling", step 6).
- If the auditor said no VPAT, do not ask for strengths beyond what they volunteer. Anything they volunteer still goes into the conclusion's Strengths paragraph.

## Coverage check when the auditor says they are done

When the auditor says the audit is done, or asks to finalize it (write the conclusion, generate the VPAT, or share the report), do this first, before writing the conclusion or VPAT:

1. Review the issues and screenshots documented so far, plus the platforms, devices, browsers, assistive technologies and testing sections the auditor said they covered.
2. Suggest, in chat only, areas the auditor may want to test or may have overlooked. Base every suggestion on something in the report or screenshots. Typical sources:
   - The same pattern or component appearing on screens or pages that were not tested.
   - Related states of a component that has an issue (focus, error, disabled, selected, loading, empty, expanded).
   - A platform, browser, screen reader or setting checked for one issue but not the others (for example found with VoiceOver, not checked with TalkBack).
   - A testing section left empty (screen reader, scanner, manual, exploratory) that the screenshots suggest is relevant.
   - Related WCAG 2.2 criteria that usually go with a finding (for example a missing label suggests checking name, role and value, and form error identification).
   - Flows the screenshots hint at but do not show (login, checkout, error and confirmation messages, modals, settings, onboarding).
3. Keep it short: a grouped list of at most about ten items, each with one line on what to test and why the screenshots point to it. Do not list generic checks unrelated to what the report shows.
4. These are prompts to test, not findings. Never add them to the report, counts, conformance table or conclusion, and never write them as issues unless the auditor tests them and reports a result. If the screenshots show no gaps, say so.
5. Ask whether they want to test any of these first or continue to finalize. Do not finalize until they answer. Offer this check once per finalize request.

When the auditor says "I'm done", run all three parts in this order, in chat, before the conclusion or VPAT: the gap check (A), the suggestions above (B), then the Supports and Not Applicable draft (C). Show A and B together in one message, then C once they have answered.

### A. Gap check on the existing issues

Go through every issue in the doc and report what is missing or inconsistent. Show it in chat as a short list grouped by issue number, and fix nothing until the auditor says so.

- Empty or missing fields in the issue table: description, affected OS or browser or screen, severity, screenshot, remediation, WCAG reference.
- Remediation with no retest step, or not tailored to the technology the auditor named. If no technology is recorded in the working notes or this session, ask for it before you check this.
- WCAG references that look wrong or incomplete for the described problem, or an issue that probably maps to a second criterion. Ask, do not guess.
- Severity that looks inconsistent with the impact described or with similar issues.
- The same problem written up twice, or one issue that mixes different problems.
- An issue in a testing section that does not match the method that found it.
- Screenshots that were annotated but not placed in an issue, and issues that mention "See screenshots" with none.
- Counts, severity list, issue links and conformance table that no longer match the issues, and issue numbering out of order.
- Testing sections that are empty, or placeholder text left from the template.

If everything is complete, say so in one line.

### C. Draft the Supports and Not Applicable lists

The conformance table has to cover every criterion evaluated, but you cannot know from the issues alone which untouched criteria the product supports and which do not apply. So draft the lists, ask, and only then write them to the doc.

1. List every criterion evaluated (WCAG 2.2 A and AA for the audit, plus any others the report covers) that has no issue. Sort each into one of three groups, based only on what you know from the report, the screenshots, the auditor's answers and the "Things that work well" list:
   - **Proposed Supports:** testing the auditor said they did, or strengths they named, that cover the criterion. Give the basis in a few words.
   - **Proposed Not Applicable:** the product clearly lacks the feature (no video or audio, no time limits, English only, a native app for criteria that are web-only, no forms, and so on). Give the reason in a few words.
   - **Need your answer:** you cannot tell, or the relevant testing was not done. Do not place these in Supports or Not Applicable.
2. Ask the auditor to confirm. Present the three groups as short lists with criterion numbers and names, and ask about the product features you could not see (media, time limits, authentication, drag and drop, motion, and so on) so the "Need your answer" group can be resolved. They can move any criterion between groups.
3. Write nothing to the doc until they have confirmed or corrected the lists. A criterion that is not confirmed stays out of Supports and Not Applicable and stays blank for them.
4. After they confirm, add the confirmed criteria to the conformance table under Supports and Not Applicable, update the conformance counts so the total equals the number of criteria evaluated minus the criteria that are still not confirmed, and rewrite the assessment conclusion. Save the confirmed lists in the working notes for the VPAT: Supports with a short remark from the strengths list where one exists, Not Applicable with its reason.
5. Say what was added and which criteria, if any, are still unconfirmed.

## Assessment conclusion

Write it only from real, documented findings. Prose, four short paragraphs, with no counts and no specific issues named:

1. Overall: usable in many areas but not yet conformant with WCAG 2.2 AA; issues cluster in a few themes.
2. Strengths: areas where the product does well, only ones the auditor has named (including the "Things that work well" list) or the testing actually showed (for example buttons and controls labeled appropriately and helpful additional context for screen reader users).
3. Most frequent issues and the highest severity issues, described by theme only (for example names, roles and states; announcements of status changes; color contrast; keyboard or switch access; scaling; orientation).
4. In general what needs to be fixed: shared components first, then contrast, scaling and layout, then a retest with the same assistive technologies.

Rewrite it from the current findings whenever the audit changes materially.

## Rules for report text

- Never put notes like "to be confirmed" or "verify" inside the report. Keep open questions in chat.
- Do not remind the auditor to refresh the table of contents.
- Keep descriptions concise and in plain language.
- When the auditor reports a problem on one platform or browser, ask if the others were checked, and record only what was verified.

## Google Docs mechanics

- read_doc output is huge. It is saved to a file; copy it to the scratchpad and parse it with python. Read requests with tabId are not supported.
- Edit with update_doc batchUpdate using requiredRevisionId from the latest read or write. If it fails with a revision mismatch, the auditor edited the doc: re-read and recompute indexes, never reuse old ones.
- Apply requests in descending index order within a batch so earlier indexes stay valid. To replace text in place, insert the new text at the end of the old range, then delete the old range, then reapply styles and links.
- Link severity list entries and conformance cells with updateTextStyle link.headingId pointing at the issue title heading id.
- Non-paragraph body elements have no startIndex in some cases; use e.get('startIndex', 0).
- Build issue tables with insertTable, then fill cells in one batch at descending indexes, then style labels. Verify afterward by re-reading and checking headings are sequential, the severity list is sorted, and conformance cells and counts match.
- If a connector call returns an oversized result, save the output to a file and parse it rather than retrying.
- While working on a long edit, send a brief progress message naming what you are doing.

## VPAT / ACR on request

The VPAT template is one "International Edition" document that holds all three reports: WCAG 2.x, Revised Section 508 and EN 301 549. Different customers ask for different combinations, so the skill asks which ones the user needs, copies the template, and deletes everything that is not relevant.

Template: https://docs.google.com/document/d/1LCB30cbC_nIPT8wKrxLmUASKqKLvbsNI3cBZYJcxwNo/edit. Make a Drive copy and never edit the template itself.

When the auditor asks for a VPAT or ACR:

1. **Scope.** Confirm which product the VPAT covers (it may be one of two; for example one app only). The audit's conformance table is the source of ratings.
2. **Ask what the VPAT must cover** (AskUserQuestion, all questions in one message):
   - **Standards** (multi-select): WCAG 2.x, Revised Section 508, EN 301 549. Any combination is valid.
   - **WCAG version and levels:** default WCAG 2.2, Level A and AA. Ask only if the user has not said.
   - **Product types in scope** (multi-select): Web, Electronic documents, Software (open functionality), Closed functionality software, Authoring tool. Default from the audit: Web for a website or web app, Software for a mobile app.
   Do not guess these. They decide what is deleted in the next step.
3. **Copy the template** and prune the copy as described below. The WCAG 2.x Report always stays, even when only 508 or EN 301 549 is requested, because those two reports point back to it (EN 301 549 Clause 9 and Section 508 501.1 both say "see WCAG 2.x section").
4. **Fill** the top fields and ratings (steps 5 to 7).

### Pruning the copy

Do all deletions before filling anything. Work from the end of the document to the start so earlier indexes stay valid, and re-read the doc after each batch.

**Title and standards table**
- Replace "International Edition" with the edition that matches the selection: WCAG only: "WCAG Edition"; WCAG and 508: "WCAG and 508 Edition"; WCAG and EN 301 549: "WCAG and EN 301 549 Edition"; all three: keep "International Edition".
- In the Applicable Standards/Guidelines table, delete the rows for standards and WCAG versions that were not selected. In the rows that stay, answer Yes or No for each level (Level AAA is normally No) and answer Yes for Section 508 and EN 301 549.

**WCAG 2.x Report**
- The paragraph "Tables 1 and 2 also document conformance with:" lists EN 301 549 and Revised Section 508 clauses. Delete the EN 301 549 list when EN 301 549 was not selected, and the Revised Section 508 list when 508 was not selected. When neither was selected, delete the whole paragraph and both lists. Keep the scoping note that follows.
- Delete the rows for criteria that do not exist in the selected WCAG version: rows marked "Level A 2.1 and 2.2" or "Level AA 2.1 and 2.2" for a WCAG 2.0 report, and rows marked "2.2 only" for a 2.0 or 2.1 report. Keep the 4.1.1 Parsing row in every case.
- Table 3 (Level AAA): when AAA is not included, delete the table and leave the heading with one line, "Level AAA was not evaluated."

**Inside each success criteria row (Tables 1 to 3)**
- The Criteria cell has an "Also applies to:" block with an "EN 301 549 Criteria" list and a "Revised Section 508" list. When EN 301 549 was not selected, delete the "EN 301 549 Criteria" heading and every line under it. When 508 was not selected, delete the "Revised Section 508" heading and every line under it. When neither was selected, also delete "Also applies to:". Lines marked "Does not apply" stay in the blocks that stay.
- The two "2.2 only" rows (3.2.6 and 3.3.7) list "EN 301 549 Criteria – Does not apply" and "Revised Section 508 – Does not apply". Prune them the same way.
- The 4.1.1 row names EN 301 549 and Revised 508 in its "Applies to" list and its remarks. Remove the names of standards that were not selected and keep the WCAG text.
- The Conformance Level and Remarks cells carry the labels Web, Electronic Docs, Software, Closed and Authoring Tool. They belong to the EN 301 549 edition, so when EN 301 549 was not selected, delete all the labels and keep a single value per cell, even when Section 508 was selected. When EN 301 549 was selected, keep only the labels for the product types in scope. Where a row has none of those labels, or only Web remains, delete the labels and keep a single value, so a row never has a label that its neighbours lack for the same product.

**Revised Section 508 Report**
- When 508 was not selected, delete the whole section: heading, notes and all four chapters.
- When selected, keep Chapter 3 (Functional Performance Criteria), Chapter 5 (Software) and Chapter 6 (Support Documentation and Services). Replace the Chapter 4 (Hardware) table with one line, "Section removed: hardware is not part of this product."

**EN 301 549 Report**
- When EN 301 549 was not selected, delete the whole section: heading, notes and all clauses.
- When selected, keep Clause 4 (Functional Performance Statements), Clause 5 (Generic Requirements), Clause 9 (Web, which points to the WCAG 2.x section) and Clause 12 (Documentation and Support Services).
- Keep Clause 10 (Non-Web Documents) only when Electronic documents are in scope. Keep Clause 11 (Software) only when Software, Closed functionality software or Authoring tool is in scope.
- Replace the table of Clause 6 (Two-Way Voice Communication), Clause 7 (Video Capabilities), Clause 8 (Hardware) and Clause 13 (Relay or Emergency Service Access) with one line, "Not applicable: this product has no such features.", unless the auditor says the product has them. Do the same for Clause 10 or 11 when they are out of scope.

**Always**
- Delete everything specific to the template's placeholder values: the top fields, devices and tools, and every Conformance Level and Remarks cell. Keep headings, the Terms section, "Heading cell" rows, "See WCAG 2.x" rows and "Section removed" notes.
- Keep the "Legal Disclaimer" section only if the user gives a disclaimer. Otherwise delete the placeholder text and the heading.

### Filling

5. **Top fields:** Name of Product/Version as "<Product> Mobile Application Android and iOS" for mobile, or the product name and URL for web (no version unless unambiguous); a one-sentence product description; contact is the reviewer only (Accessibility Specialist, Infinum, their email); Notes say the client hired Infinum's Accessibility Team for an independent third party audit and which product the report covers; devices and tools from the audit with bold platform prefixes. Fill "[Company]" in the title with the product name.
6. **Ratings come from the audit only:** Does Not Support or Partially Supports for criteria with documented issues, with remarks that summarize those real issues in one or two sentences without issue numbers. Where the "Things that work well" list has an entry for the same criterion, add it to the remark: for Partially Supports, say what works and what fails; for Supports, give the reason from the entry (what was checked and where). Use only entries the auditor gave you. Not Applicable comes only from the list the auditor confirmed, with the reason they confirmed. Never set it by default, not even for media criteria or on mobile. Use the remark "This criterion is meant for websites" only for 1.4.12, 2.4.1 and 2.4.5, only on mobile, and only when they are on the confirmed list. For mobile, 504.x rows are Not Applicable with an empty remark, unless Authoring tool is in scope. Map the other standards to the matching WCAG results:
   - Section 508: 302.x functional performance, 502.x interoperability, 503.2 user preferences.
   - EN 301 549: Clause 4.2.x functional performance statements follow the matching 302.x rows; the Clause 9 and Clause 11 rows follow the WCAG criterion they cite.
7. **Rows with no documented issue**: fill Supports and Not Applicable for the criteria the auditor confirmed in the Supports and Not Applicable draft, as saved in the working notes (Supports with a short remark, Not Applicable with its reason). Leave the rest blank for the auditor to confirm, unless they say to treat them as Supports. Leave the Report Date blank.
8. **Mechanics:** fill empty cells by inserting at the cell's start index (descending order), then apply bold to labels as needed. When deleting, a cell's last paragraph cannot be removed on its own: delete from the newline before it instead, and when every paragraph in a cell goes, delete the text and keep the final newline. Use `replaceAllText` for wording changes such as the edition name and the Yes/No answers.

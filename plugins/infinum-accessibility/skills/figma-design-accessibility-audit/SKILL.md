---
name: figma-design-accessibility-audit
description: Figma Design Accessibility Audit. Audits Figma designs against the Infinum Accessibility Guidelines and creates a new Figma file with a filled-in checklist with annotated issue examples (linked to the guidelines), and optionally a page of notes for developers. Use when the user asks for an accessibility audit, a11y review, WCAG check or DIR of Figma screens, or says "audit these designs".
---

# Figma Design Accessibility Audit

Offers two modes. A **full report** produces a new Figma file for a set of designs. A **quick audit** posts the design findings in chat, for designers doing an internal check while they work. Both use the same principles, criteria and owner rules. The quick audit has no dev notes and creates no file.

The full report has one page, and a second one if the user chooses it:

1. **a11y design audit** - the Infinum checklist filled in, plus an "Issues found" frame of annotated screens. It links to the Infinum Accessibility Guidelines file instead of copying it.
2. **Notes for developers** (optional, the user's choice in Step 0) - dev-owned items (alt text, ARIA, focus order, behaviour) written as suggestions and questions to confirm with developers, with screenshots.

Always load `figma-use` before any `use_figma` call and pass `skillNames: "figma-use"`. Read `references/lessons.md` before judging anything. Read `references/build-patterns.md` before building.

## Step 0: Ask for inputs (do not assume)

Ask once, in one message. Begin that message with one line telling the user that when the audit of their frames is done, you will run a coverage check and suggest areas they may have overlooked or want to test, and that they can then add frames or states for a re-run.

- **Mode**: a **full report** (a new Figma file with the checklist and annotated issues, and an optional page of notes for developers) or a **quick audit** (findings posted in chat, design-owned issues only, no dev notes, no file). Quick audit is for an internal check while designing.
- **Designs to audit**: Figma URL(s) of the file, page or section. Default scope is **every screen**, not a sample. Say how many frames you found and confirm.
- **Platform(s)**: web / iOS / Android; desktop and mobile frames both.
- **Component library**: in use or none (affects what is a design fix vs a dev fix).
- **Project phase and any fixed constraint** (handoff, locked scope, compliance level).
- **Full report only. Where to place the new file in Figma**: ask for the URL of the Figma project (open the project in Figma and copy the address). The project ID is the number after `/project/` in that URL. A project name is not enough, because no tool turns a name into an ID. Say that without a URL the file goes to the user's personal drafts, and that they can move it later. Always ask; never pick a location yourself. Get the plan key with `whoami`. If the user has several plans, let them choose the one the project belongs to.
- **Full report only. Audit file name**. Default: `<Project> Designs Accessibility Audit`.
- **Full report only. Reviewer name and flow name.** Both are printed in the report header. If the designs cover several flows, ask for each flow name: the header lists them all.
- **Full report only. Dev-owned criteria in the checklist: show or hide.** Dev-owned criteria are the ones whose fix belongs to developers (text alternatives, ARIA and semantics, focus order and keyboard behaviour, screen reader announcements, scaling implementation). Default: show them, marked "to be reviewed once implemented". If the user hides them, leave those criteria out of the checklist and say how many were left out.
- **Full report only. Notes for developers page: include or not.** Default: not included. Say that designers often do not know what is implemented, so the page is written as suggestions to confirm with developers and QA.

If the user chose **quick audit**, skip the location, file name, reviewer, dev-owned and notes questions, do Step 2, then follow "Quick audit output" below instead of Steps 1 and 3 to 5. Do not create a Figma file.

Source files (user may swap for newer versions):
- Infinum Accessibility Guidelines: file key `XHKlFNWIQAEU81KlhrtjJY`. Examples node `510:29462`, checklist template node `518:30382`. Example frames link as `…/Accessibility-Guidelines?node-id=3827-<id>`.
- Status icons come from the guidelines library (see `references/build-patterns.md`).

Before building anything, show a short checklist plan (the pages you will create, the frames in scope, and the steps below) and wait for the user's approval. If the user chose to hide dev-owned criteria, the plan lists every criterion you will hide, chosen with the dev-owned rules in `references/lessons.md`. Hide only the criteria the user approves, and use that list for the counts in Step 6.

## Step 1: Plan and set up

1. `create_session` for the guidelines file, the file to audit, and (after creating it) the new audit file.
2. `create_new_file` for the audit file, with the plan key and the `projectId` from the project URL the user gave in Step 0. Leave `projectId` out only if the user chose drafts. If the call fails with the project ID, tell the user and ask; do not create the file in drafts instead. Rename page 1 to `a11y design audit`. Add the page `Notes for developers` only if the user chose it.
3. Read the checklist template (`get_metadata`, `get_design_context`, `get_screenshot`) and rebuild it in the new file with the same structure every run, following "Standard checklist layout" in `references/build-patterns.md`. Figma cannot copy nodes across files by API, so use the Plugin API, but build from one fixed layout spec and never improvise the structure, spacing or fonts. Import the status icon components with `importComponentByKeyAsync`.

## Step 2: Audit

Work through **all frames** and all 60 criteria. Use programmatic checks, not eyeballing:

- Text contrast (WCAG luminance, solid ancestor background; flag text over images as unmeasurable, not failing).
- Non-text contrast (3:1) for control boundaries and meaningful icons.
- Touch-target sizes: measure the actual interactive container, not the glyph. Always check the surrounding frame; a 24px icon inside a 44px button passes.
- Text sizes, component variants (focus, error, disabled states exist or not), tab/heading/landmark annotations, form labels and cues, error states.

Verify every claim against the file before writing it. If unsure, measure again. Wrong findings cost trust.

Sort each finding by **owner** using `references/lessons.md`:
- **Design-owned** -> audit page.
- **Dev-owned** -> Notes for developers if the user chose that page, otherwise only the "to be reviewed once implemented" status on its criterion (or nothing, if the user hid dev-owned criteria).
- **Not yours** (copy, legal text, placeholder content, stock photos, annotated behaviour) -> omit.

**Find systemic causes.** Group findings that share a cause: the same component, colour, text style or token (for example one button variant with low contrast used on twelve screens). Fix-once causes are reported once as a **systemic issue** (see Steps 3 and 4), with the cause named and every affected frame listed, not as twelve separate findings. Use the component keys, variable names and style names you already collect while measuring.

## Step 3: Fill the checklist (page: a11y design audit)

One top-level frame, built to the standard layout in `references/build-patterns.md`: header (title, "Reviewed by: <name> (design)", "Flow: <flow name>" (for several flows, "Flows:" followed by every name, separated by commas), source link, a link to the Infinum Accessibility Guidelines file `https://www.figma.com/design/XHKlFNWIQAEU81KlhrtjJY/Accessibility-Guidelines`, scope, severity legend), status legend, then 5 columns: Perceivable, Operable, Understandable, Robust, European Web Accessibility Directive. Each column heading carries the number of criteria with an issue, in red, at the right (for example "Operable (3)"), and each category heading inside it does the same. Count criteria with at least one design-owned issue, and check each count against the findings.

Rules:
- **Keep every guideline (60)**, except the dev-owned ones the user chose to hide in Step 0. Criteria that pass get one generic finding: `All audited screens` / `Passes. No issues found in the audited designs.` with the pass icon. No specific passing examples.
- Not-applicable criteria stay with the N/A icon and a one-line reason.
- Criteria not verifiable from static design use the **to be reviewed once implemented** icon (and a reworded "check once implemented" sentence).
- Each criterion title ends with a blue `↗` that hyperlinks (only the arrow, never the whole title) to its example in the guidelines file.
- Under each criterion title, a short **"what to check"** line in small grey text, taken from that criterion's guidance in the Guidelines file (for example for "Order elements in a logical way": "Plan the intended order and align it with developers, so it makes sense to people using screen readers."). Copy or lightly shorten the Guidelines text, never write your own. If the file has none for a criterion, leave it out.
- Under that, a **WCAG link** on every criterion by default: `WCAG 2.2 · N.N.N Name ↗`, with only the `↗` linked to its page on https://www.w3.org/WAI/WCAG22/Understanding/. List each mapped criterion on its own line. Take the mapping from the Guidelines file. Never guess it: if the file gives no WCAG criterion (for example a purely directive item), leave the line out.
- Each finding: the frame name as a blue underlined link to the original frame (hyperlink to the node), the severity chip plus a one-to-two sentence comment, and the status icon.
- Severity in the Figma file is a small designed chip with a label, never an emoji: **Must fix** (red), **Should address** (orange), **Consider** (blue). Never use green: it reads as a pass. Build the chips from the file's own text and fill styles, in the same size and shape everywhere. The chat output of a quick audit keeps the 🔴🟠🔵 labels.
- **Systemic issues:** a finding caused by a shared component, colour or token starts with a **Systemic** chip and names the cause: "Systemic: <component or token>, used on N screens." List the affected frames as links, once, and do not repeat the finding per screen.
- When a finding matches an annotated example, add a line `See annotation: <example>, callout n ↗` hyperlinked to that callout.
- Show only what needs attention; no commentary on things that are fine beyond the generic pass.

## Step 4: Issues found (separate top-level frame below the checklist)

Build one top-level frame, **as wide as the checklist frame above it**, holding a grid of cards, one card per audited screen or component that has at least one design-owned issue. Give the frame one heading, "Issues found", and no description paragraph that repeats it. Each card is named `Example / <title>` and contains:

- **Header:** the screen's real frame name from the design (never a generic title), ending with a blue `↗` that links to the original frame.
- **Screen:** the **full screen exactly as designed**, not a crop, so the reviewer recognises it. Put it inside a frame sized to the whole screen, with a red dashed outline around each issue and a numbered red marker next to it (see "Annotated examples" in `references/build-patterns.md`).
- **Callout column:** beside the screen, one callout card per marker, in marker order. Each card has a number badge matching the marker, the severity chip with the criterion title, and a one-sentence description of the issue.

A **systemic issue** gets one card: its header says "Systemic: <component or token>", it shows the clearest affected screen in full, and it lists the other affected frames as links under the callouts. A screen whose only issues are systemic gets no card of its own; it is listed on the systemic card. A screen that also has other issues gets its own card for those issues only.

Only design-owned issues get a callout. Include only examples with at least one real issue. Re-check callout positions by screenshot after placing them.

## Step 5: Notes for developers page (only if the user chose it)

Skip this step when the user did not choose the page. Designers often do not know what is implemented, so write every row as a suggestion or a question to confirm with developers and QA ("Suggested: …", "Confirm: …"), never as an instruction, and keep to what the designs show. One frame, 2200px wide, sections with rows `where | suggested spec | checklist item | owner chip` (Dev / Design / Content / Product / QA):

1. Global page structure (landmarks, headings, skip link)
2. Alt text and accessible names (suggested text per image/icon; descriptive link text)
3. Focus order and keyboard behaviour (tab order per page, focus trap, Esc, focus return)
4. Forms (labels, autocomplete/input purpose, error association, required)
5. Components and ARIA patterns (accordion, tabs, toggle, dialog, carousel, video)
6. Announcements and dynamic content (live regions, status messages)
7. Needs design input (open questions for the designer)
8. QA checks

Sections 1-6 end with **Visual references**: cloned screenshots with blue dashed outlines and blue numbered markers plus a legend. Include screenshots wherever they help. Use real element names from the designs.

## Coverage check (both modes)

After Step 2 and before building the file (full report) or writing the output (quick audit), review the frames and findings and think about what may have been overlooked. Show the result in chat. In a quick audit it is part of the output.

- Base each suggestion on something in the file: a component with an issue whose other states are not designed (focus, error, disabled, loading, empty, selected), the same pattern used on frames that were not provided, flows the frames hint at but do not show (error and confirmation screens, modals, menus, onboarding), or related criteria that usually go with a finding.
- Include things a static design cannot show that the designer should still specify or test once built: keyboard and focus order, screen reader names, reflow at 200% and 400% zoom, text scaling, reduced motion.
- Keep it to a short grouped list of at most about ten items, each with one line on what to check and why. No generic checks unrelated to the file. If nothing stands out, say so.
- These are suggestions, not findings. Never put them in the checklist, issue cards or counts, and do not mark any criterion from them.
- Ask the designer whether they want to provide more frames or states and have you re-run the audit on them before you finish.

## Quick audit output (chat only)

Use when the user chose a quick audit. Same audit as Step 2, same owner rules, same severity labels.

- Design-owned issues only. Leave out dev-owned items and do not write dev notes. Mention in one line that dev-owned items were left out.
- Report systemic causes (a shared component, colour or token) once, with the count of affected screens, not once per screen.
- Lead with what is working, in a sentence or two.
- Group findings by screen or flow. Each finding: the frame name as a link to the node, severity emoji (🔴 must fix, 🟠 should address, 🔵 consider; never 🟢), the guideline it relates to with a link to its example in the guidelines file, and one or two sentences on the issue and the fix.
- No Figma file, no screenshots, no annotated cards, no full 60-criterion checklist. List the criteria you could not check from a static design in one line.
- Include the coverage check above, then end with counts by severity, what you could not measure, and an offer to produce the full report. Remind that AI output needs human review.

## Step 6: Verify and report (full report)

- Count: 60 Point frames (60 minus the dev-owned criteria the user approved hiding in the plan); every Point has at least one Finding, a "what to check" line and a WCAG link where the Guidelines file gives one. Each column and category count matches its findings.
- Screenshot each column and each new frame; fix clipping, overlaps, stray nodes, bad link ranges. Check that no emoji is left in the file, and that the Issues found frame is as wide as the checklist.
- Return and keep node IDs. Remove any stray uploads.
- Repeat the coverage check suggestions in the final message in one or two lines, so they are not lost.
- Final message: link to the file and where it is (the project, or the user's drafts), counts by severity, which pages exist, how many dev-owned criteria were hidden (if any), the systemic issues, what you could not measure (photos as backgrounds, hover/focus behaviour, off-states), and anything needing human review. Remind that AI output must be reviewed before it reaches a client, and that claims about contrast are estimates where noted.

If the `designer-toolkit:ux-writing` skill is installed, use it for the finding copy. It is optional; without it, keep each finding to one or two plain sentences.

---
name: figjam-audit-inventory
description: FigJam Audit Inventory. Creates the FigJam board used to track which screens are being audited for accessibility. Asks for the audit format (mobile app, web, or both), the platforms and screen readers, and whether several people are reviewing, then suggests a checklist the user can customise. Screenshots the user sends are named, grouped into flows and added to the board, each with its own checklist of accessibility checks. Use when the user wants an audit tracker, a screens-to-audit board, or an inventory of screens for an accessibility audit.
---

# FigJam Audit Inventory

Builds and maintains a FigJam board that lists every screen in an accessibility audit. Each screen gets a name, its screenshot, and a checklist of the tests that still have to be done on it. Reviewers tick items as they go, so the board shows what has been tested.

It is the tracker that sits next to `accessibility-internal-qa` and `accessibility-audit-report`. It does not record issues or write findings.

## Rules

- Use only screens the user sent. Never invent, duplicate or pad screens.
- Name a screen from what is visible on it (its title or main heading). If nothing visible names it, ask the user. Never guess a name from the product's brand or an assumed purpose.
- Never put the checklist items in without the user's confirmation. The suggestions below come from past audit boards and are a starting point only.
- Do not tick any checkbox. Every checklist starts unchecked. Only the reviewers tick them.
- Do not put client names in your own examples. Use only names the user gave you.
- Do not create or move anything outside this audit's board: the one you created, or the existing one the user gave you. On an existing board, keep every tick, note and sticky the team added. Do not change any other file, including the boards of past audits.
- AI data reminder: before the user sends screenshots, tell them once to make sure the client agreement allows sharing the screens with an AI tool, and to leave out screens with real personal data.

Load `figma-use` and `figma-use-figjam` (the `figma-use-figjam` skill, or if it is not installed, the MCP resource `skill://figma/figma-use-figjam/SKILL.md`) before any `use_figma` call. Pass both names in `skillNames` (prefix `resource:` for a skill loaded from the MCP resource). Call `create_session` for the board, new or existing, before reading or editing it.

## Where to run it

The Claude Code tab in the Claude desktop app. Screenshots are uploaded to Figma from files on the user's machine, so the skill needs file paths. In regular chat or Cowork the skill cannot read the files, so use the "drop them into the board" route under "Adding screens".

## Before you start: check the Figma connector

This skill needs the remote Figma connector, with `create_new_file`, `create_session`, `use_figma`, `upload_assets`, `get_figjam` and `get_screenshot`. Check that these tools are available in this session before you ask any question. If your client loads tools on demand, search for them first.

If they are missing, ask the user to connect Figma (Customize > Connectors in the Claude app) and wait. You cannot connect it for them. If they decline or it cannot be connected, say that the board cannot be created or updated in this session, and offer the checklist as a table in chat (one row per screen, one column per check) that they can copy.

## New board or existing one

First ask whether a board for this audit already exists. If it does not, continue with Step 0.

If it does, get the board link and continue on that board. Never create a second one:

1. Take the file key from the link, call `create_session`, and read the board with `get_figjam` (start from node `0:1`).
2. Work out the flows from the section names, the screens from the screenshot names (`<Flow> – <Screen>`) and the name texts, and the checklist and reviewers from the checkbox items.
3. Show the user the flows, the number of screens and the checklist you found, and ask them to correct anything that is wrong. If screens have different checklists, say so and ask which one to use for new screens.
4. Skip Steps 0, 1 and 2. Ask only for what the request needs and the board does not show. Then go to "Adding screens" or "Follow-ups".

If the board was not made by this skill and its layout differs, match the layout it has. Do not rearrange it.

## Step 0: Ask for inputs (do not assume)

For a new board, ask once, in one message, and use the answers for the whole session:

1. **Project name**, for the file name. Default file name: `<Project> - Screens to Audit`.
2. **Where to place the file in Figma**: ask for the URL of the Figma project (open the project in Figma and copy the address). The project ID is the number after `/project/` in that URL. A project name is not enough, because no tool turns a name into an ID. Say that without a URL the board goes to the user's personal drafts, where other reviewers may not find it, and that they can move it later. Always ask; never pick a location. Get the plan key with `whoami`. If the user has several plans, let them choose the one the project belongs to.
3. **Audit format**: mobile app, web, or both. This decides the checks.
4. **Platforms**, for mobile: Android, iOS, or both. For web: which browsers and screen reader pairs are in scope (suggest the list below).
5. **Several reviewers?** If yes, ask for the names. Each reviewer gets their own "Reviewed" checkbox on every screen, so the team can see who has looked at it.
6. **Dark mode** (mobile): whether to add a "Dark mode checked" item.
7. **Flows**: whether the user already knows how the screens group into flows (for example onboarding, login, settings), or wants you to suggest it from the screenshots.

## Step 1: Suggest the checklist

Show the suggested checklist for the chosen format and wait for the user to confirm or change it. They can rename, remove or add items, and reorder them. Keep the final list and reuse it for every screen.

**Mobile app** (from the audit boards this plugin was designed from). Each item stands for one test pass on that screen:

| Item | Android | iOS |
|---|---|---|
| Voice Over | | yes |
| Talkback | yes | |
| Android Switch | yes | |
| iOS Switch | | yes |
| A11y Inspector (iOS Accessibility Inspector) | | yes |
| A11y Scanner (Android Accessibility Scanner) | yes | |
| Dark mode checked (optional) | both | both |

Include only the rows for the platforms the user chose. For both platforms, keep all six tool rows.

**Web** (one item per browser and assistive technology pair):

- Talkback on Chrome
- Voiceover on Safari
- Voiceover on Safari iOS
- NVDA on Firefox
- JAWS on Edge
- Keyboard
- Axe DevTools

**Both**: use the mobile list for the app screens and the web list for the web screens. Keep them in separate groups on the board (see "Layout").

**Reviewers**: add one `<Name> Reviewed` item at the end of every screen's checklist for each reviewer.

Offer, as clearly marked extras that are not from the past boards, and only if the user wants them: zoom 200% and 400% reflow, text spacing (web); font scaling and orientation (mobile). Do not add them unasked.

Keep each label short, because the checkbox is as wide as its text.

## Step 2: Create the board

1. `create_new_file` with `editorType: "figjam"`, the chosen name, the plan key, and the `projectId` from the project URL, then `create_session` on the new file key. Leave `projectId` out only if the user chose drafts. If the call fails with the project ID, tell the user and ask; do not create the board in drafts instead.
2. Return the board link to the user, and say where the board is (the project, or their drafts).
3. Say: "Send me the screenshots whenever you are ready." Then wait. Do not add placeholder screens or sample sections.

## Adding screens

The user can send screens in two ways. Both give the same board.

**A. Send the files (Claude Code tab).** The user gives screenshot file paths (dragging files into the message box adds their paths). For each file:
1. Read the image to name it, and get its pixel size (`sips -g pixelWidth -g pixelHeight <file>` on macOS, or Python with Pillow).
2. Group it into a flow and name it (see "Naming and flows").
3. Create the placeholder rectangle and checklist in the board, then upload the image into the rectangle with `upload_assets` using `nodeIds` and `scaleMode: "FIT"`, and POST the file bytes to the returned URL (multipart `file` field, with the right content type).

**B. Drop them into the board.** If the files are not reachable (regular chat, or pasted images with no path), ask the user to drop the screenshots into the FigJam board, or onto an empty page, and give the board link. Then read the board with `get_figjam`, find the images, and do the naming, grouping, checklists and layout around them.

Pasted images with no file path cannot be uploaded by the skill. Say so, and offer route B.

Work in small batches: up to about ten screens per `use_figma` call, and return every created node ID. After each batch, take a `get_screenshot` of the changed sections and fix clipping or overlap before telling the user it is done.

By default `get_screenshot` returns a URL to download. If there is no shell, or the download is blocked (for example a 403 in regular chat or Cowork), call it again with `enableBase64Response: true` to get the image in the response. If you still cannot see the image, do not report the layout as checked: tell the user which sections you could not check and ask them to look for overlaps.

## Naming and flows

- **Screen name**: the visible title or heading, kept short and in the app's own words (for example the heading text on a settings screen). For a screen with no heading, describe it by its function and what is visible (for example "Camera permission prompt") and tell the user which names you chose so they can correct them.
- **Several states of one screen** (error, empty, filled): same base name, with the state after a dot (`Add card · Error`).
- **Flow**: the user's grouping if they gave one. Otherwise propose groups from the screenshots (consecutive onboarding screens, a settings area, and so on) and confirm before building. Do not split the same flow across several sections.
- Keep the order the user sent the screens in, unless they say otherwise.
- After each batch, list the screens you added, with their names and flows, in one short table.
- If the user renames a screen or moves it to another flow, update the board and return the change, not the whole board.

## Layout

Follow the layout of the past audit boards. One **section per flow**, white fill, named after the flow. Inside the section:

- A heading text for the flow (size 40) at the top left (x 60, y 60).
- Screens in a grid, up to five columns per row. Each screen has:
  - its name as text (size 24) above the screenshot,
  - the checklist as a vertical stack of checkbox items (52 px pitch) to the left of the screenshot,
  - the screenshot as a rectangle, 476 px tall, as wide as the image's aspect ratio gives (for long scrolling captures, see "Tall and wide screenshots").
- Column pitch 576 px (checklist at x = 60 + 576 × column, screenshot 270 px to its right). Row pitch 618 px. The first row's screen names sit at y 158, the checklists and screenshots start at y 202.
- Section width = 576 × the columns used in the widest row + 30. Section height = 746 for one row, plus 618 for each extra row.
- Sections stack vertically in the order of the flows with a 160 px gap. When a flow grows, resize its section and move the sections below it.
- For a board with both mobile and web, make two groups of sections, with `App · <flow>` and `Web · <flow>` as section names, with the app group first.
- Name every screenshot rectangle `<Flow> – <Screen>`, so the board can be re-read and extended later.

Fit checks, learned from testing:

- Create the checklist items first and read the widest item's width. Put the screenshot at least 24 px to the right of it (270 px from the column start is enough for labels up to about 245 px wide, such as "Reviewer A Reviewed"). For longer labels, push the screenshot right and widen the column pitch and section to match.
- Nine items fit beside a 476 px screenshot (52 px each). With more than nine, make the row pitch the checklist height plus about 140 px, and make the section taller to match.
- Give the screenshot rectangle a light gray fill until its image is uploaded, so an upload that fails is easy to spot.
- Check the result with `get_screenshot` of each section, as above, before reporting it as done.

### Tall and wide screenshots

- **Columns per screen**: a screen takes `ceil((270 + screenshot width + 24) / 576)` columns, so the next checklist does not overlap. A phone screen (about 220 px wide) takes one column. A tablet screen (3:4, about 357 px) and a tall capture (320 px) take two. A landscape phone or a web page in one viewport (about 850 to 1030 px) takes two or three. If the screenshot sits further right because of long labels, use that distance instead of 270.
- **Wide** (a web page in one viewport, a landscape screen): give it the same 476 px height and let it be wider.
- **Tall** (a full-page or long scrolling capture, more than 2.5 times as tall as it is wide): at 476 px tall it would be an unreadable strip. Make it 320 px wide and as tall as its aspect ratio gives. For example, 1440 × 6000 becomes 320 × 1333.
  - The row pitch is the tallest screenshot or checklist in that row plus 142 px. The section height is 202 px, plus the pitch of every row except the last, plus the tallest item in the last row, plus 68 px.
  - If it would be more than 1600 px tall, ask the user whether to keep the full page or show only the top part. To show the top part, crop a copy of the file before the upload and never change the original. Without file access, keep the full page or ask the user for a shorter capture.

## Checkboxes

Use the FigJam checklist component `List item`, imported with `figma.importComponentByKeyAsync("e90deaab202e800cda865a1b3c23879dd1be48c7")`. It imports as the `Checkbox=Done` variant, so for each instance:

```js
const comp = await figma.importComponentByKeyAsync("e90deaab202e800cda865a1b3c23879dd1be48c7");
const item = comp.createInstance();
section.appendChild(item);
item.setProperties({ Checkbox: "Blank" });          // unchecked at the start
const label = item.findOne(n => n.type === "TEXT");
await figma.loadFontAsync({ family: "Inter", style: "Medium" });
label.characters = "Voice Over";
```

Import once per call and reuse the component. Set the label after the variant, and load the font before changing the text. The other variants are `In Progress`, `Done`, `Removed` and `Priority`; only `Blank` is used when building.

If the import fails (the key is unavailable), tell the user and fall back to a plain text line `☐ <item>` per check, so the board is still usable.

## Follow-ups

These also work on a board from an earlier session. Read it first, as described in "New board or existing one".

- **Add a check later** (or a new reviewer): add the item to every existing screen in the same position, and keep it in the list for new screens.
- **Remove a check**: remove it from every screen.
- **Add more screens**: add them to the matching flow, or start a new section at the bottom, then re-run the layout rules so nothing overlaps.
- **Progress summary**: when asked, read the board and report how many screens are fully checked, and which checks are still open per flow. Report only what is ticked on the board.
- Notes and issue stickies are the team's to add on the board. This skill does not create them. For tickets, point them to `accessibility-internal-qa`; for the final document, `accessibility-audit-report`.

## Final message

Link to the board, the checklist that was used, the screens added (name and flow), where the board is (project or drafts), and anything you could not do (images with no path, names you had to guess, sections whose layout you could not check). Remind the user that AI output should be checked, in particular the screen names.

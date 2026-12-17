---
name: accessibility-internal-qa
description: Accessibility Internal QA. Turns accessibility issues found during internal QA of a project into Productive tickets, one per issue, with title, severity, affected pages, description, remediation and WCAG reference. Shows copy-paste text in chat, and can add the tickets straight into Productive through the Productive connector after asking for the project, task list, assignee and title format. Screenshots sent with an issue come back annotated. Use when the user wants Productive tickets for accessibility issues, an internal a11y QA ticket, or says "write this up as a ticket".
---

# Accessibility Internal QA

Takes accessibility issues the user found while QA-ing a project and writes each one as a ticket. It shows the tickets in chat as plain text to copy, and offers to add them straight into Productive through the Productive connector. It is the internal, lightweight counterpart of `accessibility-audit-report`: the same issue fields, no Google Doc, no counts, no VPAT.

## Rules

- Only write up issues the user actually reported, showed in a screenshot, or confirmed in testing they described. Never add example, speculative or padding issues.
- Do not make up measurements, contrast ratios, hex values, page names, versions or WCAG mappings. If a detail is missing, ask for it. If it stays unknown, leave that field out and say so.
- Do not turn a possible concern into an issue. If something looks fine or unverified (for example a contrast ratio that actually passes), say so in chat and ask.
- Never create, change or delete anything in Productive without the user's yes to the summary in "Add the tickets to Productive".
- Do not put client, project or product names into your own examples. Use only names the user gave you for their tickets.
- Check the severity you assign against what the user told you about impact. If you are unsure between two levels, name both and ask.

## Start

In your first message, tell the user: when they have reported everything, they can say "I'm done" and you will review the issues and screenshots and suggest areas they may have overlooked or want to test, before anything is added to Productive.

If the user has not given them, ask once, in one message:

1. **What you found**: a description or screenshots of each issue. Several issues at once is fine.
2. **Where**: the page(s) or screen(s) affected, or "all pages" if it is site-wide.
3. **How it was found**: tool or method (screen reader, keyboard, scanner, zoom, and so on), if relevant to the description.
4. **Technology**: the programming language, framework or UI toolkit the project is built with (for example HTML/CSS/JavaScript and a framework, Kotlin with Jetpack Compose or Views, Swift with SwiftUI or UIKit, Flutter, React Native). Use it to tailor every REMEDIATION to that technology. If the user does not know, tell them to ask a developer on the project, and say that until then the remediation will be technology-neutral and may need adapting. Never guess it. Ask once per session and reuse the answer for later tickets.
5. **What to do with the tickets**: add them straight into Productive, or keep them in chat as copy-paste text. Chat is the default if the user does not choose.

Do not ask for client name or report details. This skill does not need them.

## Ticket format

One ticket per issue. Put each ticket in its own code block so it copies cleanly. Use plain text with capitalised labels, no markdown formatting inside the block, so it pastes cleanly into Productive.

```
TITLE: <short issue title, says what is wrong>
SEVERITY: <Critical | High | Medium | Low | Informative>
AFFECTED PAGES: <page or screen names, or "All pages">

DESCRIPTION:
<Two to four plain sentences. What happens, who is affected, and the impact. Mention how it was found only if it helps. Extra instances: "Same pattern on <pages>." No long lists.>

REMEDIATION:
- <Concrete, implementable step>
- <Concrete, implementable step>
- Retest: <how to confirm the fix>

WCAG REFERENCE:
<N.N.N Name (Level X)> https://www.w3.org/WAI/WCAG22/Understanding/<page>.html
```

Field rules:
- **TITLE**: no issue number, no severity in it. Start with the thing, then the problem (for example "Search button has no accessible name").
- **SEVERITY**: use the report's scale. Critical blocks a task for some users with no workaround. High is a serious barrier with a difficult workaround. Medium makes a task harder. Low is a minor inconvenience. Informative is a best-practice suggestion that does not fail WCAG 2.2 AA.
- **AFFECTED PAGES**: use the user's own page or screen names. Use "All pages" only if the user says the issue is site-wide.
- **REMEDIATION**: tailor the steps to the technology the user named: concrete code-level changes in that language or framework, not generic advice. If the technology is unknown, give technology-neutral steps and say so. Do not invent code for a technology the user did not name. Always end with a retest step.
- **WCAG REFERENCE**: one line per criterion, with its Understanding URL on https://www.w3.org/WAI/WCAG22/Understanding/. If you are not sure which criterion applies, say so and ask. Do not guess.

## Several issues

- Give each ticket in order, with a short bold heading line above the code block: the title only, no numbering.
- Do not merge different problems into one ticket. Do merge the same problem on several pages into one ticket and list all pages in AFFECTED PAGES.
- After the last ticket, add one line: the count by severity (for example "3 tickets: 1 High, 2 Medium"), and a reminder that AI output should be checked before it goes into Productive.

## Add the tickets to Productive

Always show the tickets in chat first, as copy-paste text. Then follow the user's answer to "What to do with the tickets" from Start:

- **Keep in chat**: stop after the copy-paste tickets. Do not mention Productive again unless the user brings it up.
- **Add to Productive**: continue below.
- If the user did not answer that question at all and sent the issues in a later message, ask it once after showing the tickets: "Do you want me to add these straight to Productive, or keep them in chat?" If there is still no answer, keep the tickets in chat and do not mention Productive again unless the user brings it up.
- The user can change their mind at any time, in either direction. Switching from Productive to chat, or declining at any step below, ends the Productive flow with nothing created.

Never create anything in Productive before the user has chosen Productive and confirmed the summary below.

1. **Connector.** The Productive connector must be connected in this session. If its tools are not available, ask the user to connect it (Customize > Connectors in the Claude app) and wait. You cannot connect it for them. If they decline or it cannot be connected, fall back to chat: say so in one line, and the copy-paste text is the result.
2. **Ask once, in one message:**
   - **Where**: the Productive project, and the task list inside it (folder, if there is more than one). Find them with the connector's search and query tools, offer the matching options, and let the user pick. Include a "No task list" option, which places the task directly in the project. Never choose a project or task list yourself.
   - **Who to assign it to**: a person on that project, or nobody. Find people with the connector, never guess a name. If the user says "me", look up the current user.
   - **Title format**: suggest `[Accessibility] <issue title>` and let the user change it. Apply the chosen format to every ticket.
3. **Confirm before creating.** First, if the coverage check has not run in this session, ask whether the user has reported everything. If they have, run the coverage check (see below) and wait for their answer, because it can add tickets. If they have not, wait for the other issues. Then show a short summary: number of tickets, project, task list, assignee, and the final title of each ticket. Wait for a clear yes.
4. **Check for duplicates.** Before creating, search the chosen project for open tasks with the same title. If there is a likely match, tell the user and ask whether to skip or create it anyway.
5. **Create the tasks**, one per issue. Load the connector's task creation guidance and the task field description first, and use the fields it gives. Set the title (in the chosen format), the project, the task list, and the assignee. Put the rest in the description, written in Markdown with bold labels (the Productive description does not support headings):

   ```
   **Severity:** <level>
   **Affected pages:** <pages>

   <Description>

   **Remediation**
   - <step>
   - Retest: <how to confirm the fix>

   **WCAG reference**
   <N.N.N Name (Level X)> <Understanding URL>
   ```

   Do not repeat the title inside the description. Leave every other field (dates, estimates, status, custom fields, tags) unset unless the user asked for it. Do not change or delete any existing record.
6. **Report back**: for each created ticket, its title and link or task number. If any creation failed, say which one and why, and do not retry blindly.
7. **Screenshots.** Do not upload images through the connector. Remind the user to attach each annotated screenshot to its task in Productive themselves.

The copy-paste version stays available in chat either way. If anything in the Productive flow fails (connector missing, project or person not found, creation error), fall back to the copy-paste tickets already in chat and say what failed.

## Coverage check when the user says they are done

When the user says they are done reporting issues, and before adding anything to Productive, review the issues and screenshots from this session and suggest areas they may want to test or may have overlooked.

- Show it in chat only, as a short grouped list of at most about ten items. Each item is one line on what to test and why the issues or screenshots point to it.
- Base every suggestion on something reported in this session: the same component or pattern on pages not checked, other states of a component with an issue (focus, error, disabled, loading, empty, expanded), a method or assistive technology used for one issue but not tried for the others, related WCAG 2.2 criteria that usually go with a finding, or flows the screenshots hint at but do not show. Skip generic checks unrelated to what was reported. If nothing stands out, say so.
- These are prompts to test, not issues. Never write a ticket for one, or add it to Productive, unless the user tests it and reports a result.
- Ask whether they want to test any of these first or continue. If they report more issues, write those tickets and offer this check again once they say they are done. Offer it once per finish.

## Follow-ups

- If the user corrects a severity, page or wording, return the updated ticket in full, not a diff.
- If the user asks for a full audit report or a VPAT, point them to the `accessibility-audit-report` skill.

## Annotated screenshots

Whenever the user sends a screenshot for an issue, always produce an annotated copy that circles the affected element, without asking.

- Use Python with PIL. Draw at 4x to 6x scale and downsample for smooth lines. Use magenta outlines on light backgrounds and yellow on dark ones.
- Circle only the affected element, not the whole area around it. If several similar elements are visible and it is unclear which one the user means, ask before drawing.
- Save the annotated copy as a new file next to the original, never overwrite the original, and send it back to the user.
- Remind them to attach the annotated image to the ticket in Productive themselves. This skill does not upload anything.
- If Python or Pillow is not available, or the image cannot be saved in this environment, say so, describe where the element is in the screenshot, and suggest running the skill in the Claude Code tab.
- Describe only what is visible. Do not add elements, edit text or retouch the image beyond the outline.

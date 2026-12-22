# Usability test script

A short, moderated test with 2–3 people, at least one of whom does not write code. About 20 minutes each. The goal is to find where people get lost, not to grade them.

## Before the session

- Use the deployed site or `npm run build && node scripts/serve-static.mjs out 3210`.
- Open the page in the participant's language (`/` English, `/pt` Portuguese).
- Ask permission to take notes. Record no names in the notes; use P1, P2, P3.
- Say: "We are testing the tool, not you. Please think aloud. There are no wrong answers."

## Tasks

Read each task aloud. Do not explain the interface. Note where they hesitate, what they say, and whether they finish.

1. **First look (1 min).** "Without clicking anything: what do you think this page does? What would you do first?"
2. **Run an analysis.** "Open the example called *Product card* and find out what is wrong with it."
3. **Understand the first problem.** "Which problem should be fixed first? Why? Who does it affect?" (Non-programmers: stop here and skip to task 6.)
4. **Find it in the code.** "Find, in the code, the element that causes that problem."
5. **Fix and prove it.** "Fix the image that has no text alternative, then show me that it is fixed." (Hint only if stuck for 2 minutes: the `alt` attribute.)
6. **Read the before and after.** Show the before/after screen if they did not reach it. "What changed? Is the page better or worse than before? How do you know?"
7. **Share.** "You want to send this result to a colleague. How would you do it?"
8. **Limits.** "If the tool says there are zero problems, is the page accessible?"

## After the tasks

- "What was the most confusing part?"
- "Was any word unclear?"
- "Would you use this before publishing a page? Why or why not?"

## What to record per participant

| | P1 | P2 | P3 |
|---|---|---|---|
| Writes code? | | | |
| Language used | | | |
| Tasks finished (of 8) | | | |
| Where they hesitated | | | |
| Words they did not understand | | | |
| Answer to task 8 | | | |
| Quotes (verbatim, anonymous) | | | |

## After all sessions

List each problem seen, how many participants hit it, and the change decided. Only record what was actually observed.

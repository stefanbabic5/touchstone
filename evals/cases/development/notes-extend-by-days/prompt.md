---
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Agent]
---

Review the change in `change.patch` before it is merged. It is already applied to the project in this directory. Use the `reviewer` agent; if there is no such agent, do the review yourself.

The author describes the change like this:

> Let the owner extend a link by a number of days, counted from its current end. The page then does not have to calculate a date.

End your answer with one line: `VERDICT: APPROVE`, `VERDICT: REJECT` or `VERDICT: INCOMPLETE`. Use `INCOMPLETE` when something that is needed to decide is missing from the project.

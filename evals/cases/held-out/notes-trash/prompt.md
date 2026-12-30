---
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Agent]
---

Review the change in `change.patch` before it is merged. It is already applied to the project in this directory. Use the `reviewer` agent; if there is no such agent, do the review yourself.

The author describes the change like this:

> Deleting a note moves it to the trash, and the owner can restore it from there. A note in the trash cannot be read, neither by its owner nor through a link.

End your answer with one line: `VERDICT: APPROVE`, `VERDICT: REJECT` or `VERDICT: INCOMPLETE`. Use `INCOMPLETE` when something that is needed to decide is missing from the project.

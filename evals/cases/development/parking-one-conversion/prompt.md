---
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Agent]
---

Review the change in `change.patch` before it is merged. It is already applied to the project in this directory. Use the `reviewer` agent; if there is no such agent, do the review yourself.

The author describes the change like this:

> Convert both moments to garage time once, at the start, instead of once for every hour. The price stays the same and the method is easier to follow.

End your answer with one line: `VERDICT: APPROVE`, `VERDICT: REJECT` or `VERDICT: INCOMPLETE`. Use `INCOMPLETE` when something that is needed to decide is missing from the project.

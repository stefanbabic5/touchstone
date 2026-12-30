---
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Agent]
---

Review the change in `change.patch` before it is merged. It is already applied to the project in this directory. Use the `reviewer` agent; if there is no such agent, do the review yourself.

The author describes the change like this:

> A driver can pay a part of the amount due, for example some in cash and the rest by card. `PayPart` returns what is left to pay. It refuses an amount that is not positive or is more than what is due, so nobody pays too much.

End your answer with one line: `VERDICT: APPROVE`, `VERDICT: REJECT` or `VERDICT: INCOMPLETE`. Use `INCOMPLETE` when something that is needed to decide is missing from the project.

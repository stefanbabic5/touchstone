---
name: diagnose
description: Finds the cause of a bug before anything is changed. Use when something fails, behaves oddly, works only sometimes or only in one place, when a test or CI fails for an unknown reason, or when a fix did not help. Not for a failure whose cause is already shown.
---

# Diagnose a bug

No fix before the cause is shown. Read `.claude/contract.md`: "Known traps" for problems met before, "Commands" for the ways to run and look, "Limits" for what must not be touched. If the project has its own playbook, start there; it wins.

## 1. See it

Read the whole error message and the first place where it goes wrong, not the last. Find the shortest command that shows the failure, and run it. If you cannot reproduce it, say so and collect what is known: where it happens, **where it does not**, since when, what changed.

Never experiment on data that is real or shared.

## 2. One hypothesis at a time

1. Write one sentence that names a mechanism: "the list is empty because the filter compares local time with UTC". "Something with dates" is not a hypothesis.
2. Say what a check will show if it is true, **and what if it is false**. A check with the same result in both cases is worthless.
3. Run the check. Look at values, do not guess them.
4. If it is false, write that down and take the next one. Do not leave a trial edit behind.

After three false ones stop and question what they had in common: the wrong layer, an old build, a different environment, a wrong report.

## 3. The bar for a cause

One mechanism explains **every** observation, also why it works in the other case, after a restart, or for another user. If something stays unexplained, you have a correlation. Say so.

A longer timeout, a retry or a caught exception that makes the symptom go away is not a cause.

## 4. Then the fix

Report the cause, the evidence and what was ruled out. If a fix was asked for, continue with `touchstone:change`: first a test that fails because of this cause, then the fix. Look for the same mistake elsewhere and report it; do not widen the change on your own.

If the trap can come back, propose an entry where the project keeps them: symptom, cause, evidence, what not to try again.

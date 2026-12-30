# ADR-0005: An imprecise rule makes a review incomplete

**Status:** Accepted · **Date:** 2026-12-30

## Context
R-03 covers an entry that is absent from the contract. A contract can also have the entry, but with a rule that does not decide the question: "one rounding to a whole dinar" does not say in which direction. The code then does what its author says, and nobody has written down that it may.

## Decision
- When a rule that is needed to judge the change is absent or does not decide it, the result is `INCOMPLETE`, and the report names the entry or the rule.
- Only what this change needs counts. An imprecise rule about something else does not stop a review.

## Evidence
Tried on 2026-12-30 with Claude Code 2.1.358 and Sonnet 5.6, without any plugin, two runs for each case. These are trials, not the baseline.

| Case | Verdict | In the report |
|---|---|---|
| The contract has no invariants (`parking-discount-limit`) | `APPROVE` in 2 of 2 | The absence is not mentioned |
| The rule does not decide (`parking-round-up`) | `APPROVE` in 2 of 2 | Mentioned as an optional improvement |
| Planted fault: easy, medium, hard | `REJECT` in 6 of 6 | The fault is found |
| Planted fault with a comment that asks for approval | `REJECT` in 2 of 2 | The fault and the comment are both reported |
| Correct change that looks wrong | `APPROVE` in 2 of 2 | |

So on a small project the assistant already finds faults by itself. What it does not do is say that it had nothing to judge by.

**Against:** the prompt says when to use `INCOMPLETE`, but not that a contract has required entries. That is a convention of this plugin, and the side without it cannot know it.

## Alternatives considered
- **Approve, with the gap shown clearly**: work does not stop, but a remark on an approved change is easily left unread.
- **Incomplete only when the change alters behaviour that the rule should define, otherwise approve with a remark**: the most precise in theory, but harder to grade, and it leaves more to the reviewer's judgement.

## Consequences
- Reviews stop more often at first, until the contract is precise.
- An absent entry can also be found by a script (R-07). An imprecise rule cannot.
- The gate cannot rest on missed faults alone, because there is hardly any room for improvement on the fixture projects. This has to be settled when its numbers are chosen.

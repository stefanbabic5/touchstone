# Architecture decision records

One file for each significant decision. The decision of an accepted record is not rewritten: a changed decision gets a new record that supersedes the old one.

| # | Decision | Status |
|---|---|---|
| [0001](0001-contract-in-a-separate-file.md) | A project writes its contract in a separate file | Accepted |
| [0002](0002-cases-name-the-agent.md) | Cases name the agent; a few separate cases do not | Accepted |
| [0003](0003-scaffolded-workspace-with-a-patch.md) | A script prepares the workspace, and the change is a patch file | Accepted |
| [0004](0004-planted-faults-pass-the-tests.md) | Planted faults pass the tests of the fixture project | Accepted |
| [0005](0005-an-imprecise-rule-makes-a-review-incomplete.md) | An imprecise rule makes a review incomplete | Accepted |
| [0006](0006-a-judge-checks-the-reason.md) | A judge checks the reason, and the judge is checked | Accepted |
| [0007](0007-the-baseline-leaves-out-the-held-out-cases.md) | The baseline leaves out the held-out cases, and the gate is not adjusted to its result | Accepted |
| [0008](0008-the-gate-looks-where-there-is-room.md) | The gate asks for a gain where there is room for one, and cost decides from version 1.0 | Accepted |
| [0009](0009-an-experimental-version-before-the-measurement.md) | An experimental version may exist before the measurement | Accepted |

## Template

```markdown
# ADR-XXXX: Title

**Status:** Proposed | Accepted | Superseded by ADR-YYYY · **Date:** YYYY-MM-DD

## Context
## Decision
## Evidence
## Alternatives considered
## Consequences
```

`Evidence` separates what was tried here from what a source says, and names what speaks against the decision.

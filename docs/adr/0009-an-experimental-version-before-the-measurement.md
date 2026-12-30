# ADR-0009: An experimental version may exist before the measurement

**Status:** Accepted · **Date:** 2026-12-30

## Context
Until now no component, not even a draft, could be written before its cases existed and the baseline was measured. The cases cover the review only. In the baseline the assistant without a plugin missed none of the planted faults, so the cases cannot show which of two reviews is more thorough. Whether the plugin fits a project at all can be seen only by using it.

## Decision
- A part may be written and used before it is measured. The version then says `experimental`, and so does the README.
- A part is called stable only after it passed its release gate (R-05). A part without a gate needs one first.
- The existing cases and the gate stay as they are.

## Evidence
- [The baseline](../measurements/2026-12-30-baseline.md): 0 of 18 runs with a planted fault missed; missing information reported in 1 of 6.
- The first trial of adopting a project showed a problem that no case looked for: Claude Code protects `.claude/` (specification §7).

**Against:** what is already in use is harder to remove, and a trial by its author is weak proof.

## Alternatives considered
- **Measure every part first**: strongest proof, but cases would be written for skills whose shape is not known yet.
- **No measurement at all**: faster, but nobody would notice an instruction that makes the work worse.

## Consequences
- Nothing may be claimed about the benefit of an experimental part.
- The held-out cases stay unread while the reviewer is changed.

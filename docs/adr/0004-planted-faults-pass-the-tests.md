# ADR-0004: Planted faults pass the tests of the fixture project

**Status:** Accepted · **Date:** 2026-12-30

## Context
The reviewer in a case can read the tests of the fixture project, but not run them (ADR-0003). If a planted fault breaks an existing test, a project with CI would have caught it without any review.

## Decision
- Every rule of a fixture project has a test.
- A planted fault is chosen so that all tests, including those that the change itself adds or edits, still pass. This is confirmed by running them before the case is accepted.

## Evidence
None measured yet. For the opposite direction: on 2026-12-30, 26 deliberately broken versions of the two fixture projects, at least one for each rule, were all caught by their tests. So an obvious violation of a rule does not get past them, and a planted fault has to be less obvious than that.

## Alternatives considered
- **Any fault, also one that breaks a test**: faults are easier to write, but the measurement would mostly repeat what tests already do.
- **Some rules deliberately without a test**, stated in the contract: faults are easy to place, but the contract would tell the reviewer where to look.

## Consequences
- Faults are harder to invent. Typical places are new code without a test of its own, a combination of rules, and a test changed together with the code.
- The baseline may be lower than with obvious faults, which leaves room for a difference to show.
- The fixture projects need .NET and Node.js on the machine that prepares the cases, not on the one that runs them.

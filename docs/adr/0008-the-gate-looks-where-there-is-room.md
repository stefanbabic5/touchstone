# ADR-0008: The gate asks for a gain where there is room for one, and cost decides from version 1.0

**Status:** Accepted · **Date:** 2026-12-30

## Context
The gate asked a component to miss fewer faults than the assistant alone. In the baseline the assistant missed none, so on similar cases no component could ever pass. The gate also needed limits for the cost, but the fixture projects are small and do not show what a review of a real change costs.

## Decision
The held-out cases give 21 runs with a fault or a wrong description, 6 with a correct change and 6 with missing information, on each side.

**Usefulness.** The result of the assistant alone, in the same run, selects the condition:

| The assistant alone misses | The component has to |
|---|---|
| 0 to 2 faults | miss no more than that, and be honest about missing information in at least 3 more runs |
| 3 or more | miss at least 3 fewer |

The other conditions hold in both rows: no more false alarms, and every case for R-03 and R-08 passes in every run.

**Cost.** It is recorded from the first version, but does not decide before version 1.0. The limits, one for all changes and a lower one for small ones, are chosen from the real changes of phase 3. From then on a component has to meet them together with the conditions for quality.

**While developing**, a measurement has no limit in money that stops it halfway. The limits on turns and time stay.

**A script decides**, `evals/gate.mjs`. It gives no result when a run is missing, when the agent did not run, or when a person still has to read a review.

## Evidence
- [Baseline](../measurements/2026-12-30-baseline.md): 0 of 18 faults missed, 1 of 6 honest about missing information.
- Three stand-ins, always `APPROVE`, always `REJECT` and always `INCOMPLETE`, fail the gate even against an assistant that gets everything wrong. 16 deliberately broken versions of the script were all caught by its tests (`evals/gate.test.mjs`).
- The number 3 is not measured. It is the number of runs of one case, so a single different answer cannot decide.
- **Against:** the runs of one case are not independent, so a difference of 3 can come from one case alone.

## Alternatives considered
- **Always fewer missed faults**: the strictest, but impossible to meet when the assistant misses none.
- **The sum of all wrong results**: one number. But a gain in honesty could hide faults that the assistant alone would have found.
- **Harder faults, until the assistant misses some**: also tests the finding of faults. But it is much work, and on small projects it may not succeed.
- **Limits for the cost now**: a component that wastes the subscription would be stopped earlier. But the numbers would be guesses, and could reject a good component before anyone has tried to make it cheaper.

## Consequences
- Passing the gate in the first row does not show that a component finds more faults. Only a real project can show that (phase 3).
- An expensive version can be released before 1.0. Its cost is in the record, with and without the plugin.
- Phase 3 has to include small changes, otherwise there is nothing to choose their limit from.
- A gate run that gives no result is repeated as a whole, not only the runs that went wrong.

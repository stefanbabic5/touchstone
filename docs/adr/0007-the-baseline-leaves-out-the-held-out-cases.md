# ADR-0007: The baseline leaves out the held-out cases, and the gate is not adjusted to its result

**Status:** Accepted · **Date:** 2026-12-30

## Context
The numbers for the release gate are chosen from the baseline (specification §6.3), but the gate uses the held-out cases. Running those now would show how much room they leave. It would also make their results known before the first component is written. Without them, a number can turn out to be badly chosen, and then the question is whether it may be corrected.

## Decision
- **The baseline covers the development cases only.** The held-out cases run for the first time at the gate, on both sides.
- **Before the gate run** the numbers may be changed freely.
- **After it** the numbers written down before the run hold for that run. A component that does not meet them has not passed.
- **A corrected number** holds only for a later run, on new held-out cases. The old ones move to the development set, and the reason for the correction is written down.

## Evidence
- The [baseline](../measurements/2026-12-30-baseline.md) of the development cases missed 0 of 18 faults and raised 0 of 6 false alarms, but was honest about missing information in only 1 of 6 runs. Whether the held-out cases are similar is not known.
- **Against:** because no fault was missed, a number that asks for fewer missed faults may be impossible to meet on the held-out cases too. This decision means that it would show only at the gate.

## Alternatives considered
- **All 21 cases now**: the numbers would rest on the cases they are used for, and a broken held-out case would be found earlier. But the component, or the numbers, could be fitted to known results, and that cannot be undone.
- **Correcting a number after the gate, on the same cases**: cheap. But a number that follows the result is always met, so the gate would prove nothing.

## Consequences
- Correcting a number after the gate is expensive: up to 11 new cases. So the numbers deserve care before the run.
- A broken held-out case is found only at the gate. It is then replaced (specification §6.1).
- The side without the plugin is measured on the held-out cases in the same run as the side with it, so both get the same model and version.

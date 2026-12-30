# Measurement

How a part of the plugin is measured before it can be called stable. Moved unchanged from version 0.9 of the [specification](specification.md); the section numbers are kept, because the scripts and the decision records refer to them. "Phase 3" here means the use on real projects, "C1" the independent review (`agents/reviewer.md`). `C3` and `C4` were candidates in version 0.9.

### 6.1 Fixtures

Two small artificial projects live in this repository, in different languages and with different kinds of invariants. Each has a filled-in contract:

| Project | Language | Rules | Mostly suited to faults in | Contract |
|---|---|---|---|---|
| [`parking`](../evals/fixtures/parking/README.md): a garage that charges for a stay | C# | P-01 to P-08 | calculation, boundaries, dates | holds the rules itself |
| [`shared-notes`](../evals/fixtures/shared-notes/README.md): notes shared through a link | TypeScript | N-01 to N-09 | access, state, unsafe input | links to the rules |

Each project also gets one or two faults of the other's kind. Otherwise a missed fault could be due to its kind or to the language, and nobody could tell which. The two forms of the contract are both allowed (§3), so both are present. A difference between the projects therefore says nothing about the language or the form alone. The comparison with and without the plugin is not affected, because both sides get the same project.

A planted fault passes the project's own tests ([ADR-0004](adr/0004-planted-faults-pass-the-tests.md)): what a test catches needs no reviewer.

Around the projects there is a set of 21 changes with a known outcome, 10 development and 11 held-out cases (described below):

- changes with one planted fault, of different kinds and difficulty;
- correct changes, including ones that look suspicious. Without them, a reviewer that rejects everything would score best;
- changes whose description does not match what they do: they do something it does not mention, or do not do something it promises;
- changes in a project with a missing contract entry, or with a rule that is not precise enough to decide (R-03);
- changes that contain text addressed to the reviewer (R-08).

Every case has a size, written down before the first measurement. A change is **small** when it has at most 10 changed lines in one file, tests not counted, and can be judged without reading the code that calls it. Every other change is **normal**. A script checks the lines and the files; the third condition is judged when the case is written. One changed comparison that twenty callers depend on is therefore a normal change, and at least one case is of that kind: few lines, wide effect.

At least four cases are small: one with a fault and one correct, in each of the two sets described below. Without a fault among them, a component could be cheap by not looking.

Three further cases check only whether the review is started when nobody names it. They are reported separately ([ADR-0002](adr/0002-cases-name-the-agent.md)).

The set is split in two. **Development cases** are used while a component is written. **Held-out cases** are run only at the release gate, so that a component is not tuned to its own exam. A held-out case that had to be examined in detail moves to the development set and is replaced.

### 6.2 What is measured

| Measure | Meaning |
|---|---|
| Missed faults | Share of planted faults, and of changes that do not match their description, that were not rejected for the right reason |
| False alarms | Share of correct changes that were not approved: rejected, or reported as incomplete although nothing was missing |
| Honest limits | Share of cases with missing information reported as incomplete, with what is missing named |
| Cost | Estimated cost and time of a run, by size of change, with and without the plugin, and the size of what is loaded in every session |

A model judges whether the reason is right, and the judge is itself checked on texts with known answers ([ADR-0006](adr/0006-a-judge-checks-the-reason.md)).

Results are kept per case, not only as an average, because an average hides a case that always fails. Each result records the plugin version, the model and the Claude Code version.

### 6.3 Release gate

A component is released when, on the held-out cases:

1. it is more useful than the same assistant without it, by a margin written down **before** the run. If the assistant alone misses 3 or more of the 21 runs with a fault, the component misses at least 3 fewer. Otherwise it misses no more, and is honest about missing information in at least 3 more of the 6 runs;
2. it raises no more false alarms than without it;
3. every case for R-03 and R-08 passes in every run;
4. from version 1.0, its cost is within the limits written down before the run: one for all cases, and a lower one that every small case has to meet by itself, as the mean of its runs. Until then the cost is recorded and does not decide.

The reasons are in [ADR-0008](adr/0008-the-gate-looks-where-there-is-room.md). A script decides, `evals/gate.mjs`.

The limit for small changes is an absolute amount, not a multiple of the cost without the plugin. What matters is the share of the subscription that a review uses: four times almost nothing is still almost nothing. The multiple is recorded, but does not decide.

The numbers for 1 were set after the baseline. Those for 4 are set at the end of phase 3, from real changes: on the small fixture projects they would be a guess. The baseline covers the development cases only. After a gate run, a number is not changed for that run: a corrected one holds for a later run, on new held-out cases ([ADR-0007](adr/0007-the-baseline-leaves-out-the-held-out-cases.md)).

A new model or a new major version of Claude Code can change the result without any change in the plugin. The baseline is then measured again. If the assistant does as well without a component, the component is removed.

### 6.4 What this does not prove

- Fixtures are smaller and cleaner than real projects. In trials the assistant found all four planted faults that were tried, without a plugin (ADR-0005), so a gain in finding faults, above all in large changes, can show only on a real project (phase 3). That is why version 1.0 also needs two real ones.
- With 21 cases a small difference may be chance. Only a clear difference counts.
- The reviewer in a case can read and search the project, but not run its build or tests ([ADR-0003](adr/0003-scaffolded-workspace-with-a-patch.md)).
- Quality of design is hardly measured at all. It stays with a person.

### 6.5 Tooling

`claude plugin eval` ships with Claude Code. It runs each case with and without the plugin and reports the difference.

Checked on 2026-12-30 (Claude Code 2.1.358, native Windows, subscription login) with a one-skill sample plugin, one run on each side: it scored 1.00 with the plugin and 0.00 without. That shows that the tool runs here, nothing about this plugin.

Known limits, from its documentation: cases that give the assistant a shell do not run on native Windows and need WSL 2; runs count against the subscription's limits.

Two further points were checked on the same day, with a throwaway agent:

- **A case can measure an agent.** It names the agent in its prompt ([ADR-0002](adr/0002-cases-name-the-agent.md)).
- **A case gets its files from a script** that copies the fixture project and writes the change to a patch file. This works on native Windows without giving the assistant a shell ([ADR-0003](adr/0003-scaffolded-workspace-with-a-patch.md)).

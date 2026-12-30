# CLAUDE.md

Guidance for Claude Code sessions in this repository.

## What this is

**touchstone** is a Claude Code plugin that carries a way of working from one software project to the next. Every part of it is measured with and without the plugin, and stays only if the measurement shows that it helps.

- Specification (goals, rules `R-xx`, measurement, phases): [docs/specification.md](docs/specification.md)
- Decisions: [docs/adr/](docs/adr/README.md)

**Status (2026-12-30):** phases 0 and 1 (measurement, with no plugin content) complete: the two unchecked points of the tooling are settled (ADR-0002, ADR-0003), and the two fixture projects are in `evals/fixtures/`. The 21 quality cases and the 3 trigger cases are in `evals/cases/`, with their graders (ADR-0006). The judge has been checked. The baseline is measured on the development cases (`docs/measurements/2026-12-30-baseline.md`, ADR-0007). The release gate is defined and decided by a script (ADR-0008). CI checks everything that does not need Claude. Next: phase 2, the contract and the independent review, written in a session that has not read the held-out cases. There is no plugin manifest yet.

## Working agreements

1. **Measurement first.** No component, not even a draft, is written before its cases exist and the baseline is measured (R-05).
2. **Nothing project-specific in the plugin** (R-01). The two fixture projects are the only place for project facts.
3. **Decisions are written down** as ADRs, with the rejected alternatives and the evidence. The decision of an accepted ADR is not rewritten; a new ADR supersedes it. The specification is updated in the same change.
4. **Rules are traceable.** The test or case that proves a rule carries its id in its name. Ids are never reused.
5. **Evidence over claims.** Documents claim only what a test, a measurement or a cited source shows. What is planned is labelled as planned.
6. **Held-out cases stay held out** (specification §6.1): they are run only at the release gate, and are not read while a component is written.
7. **Free only:** open-source tools under OSI licences, no paid API.
8. **Git:** never commit to `main`. Work on branches, land through pull requests. Commit, push and open a pull request only after the maintainer's go-ahead. No AI attribution in commits, pull requests, code or documents.
9. **Language:** everything in the repository is in English.

## Fixture projects

`evals/fixtures/parking` (C#) and `evals/fixtures/shared-notes` (TypeScript). Their commands and rules are in their own `.claude/contract.md`. They are copied into the workspace of a case, so nothing in them may mention the measurement, the plugin or a planted fault (ADR-0003). Every rule has a test; a planted fault must pass them all (ADR-0004).

## Cases

- `evals/cases/development` and `evals/cases/held-out`. The `description` in `case.yaml` gives the answer away: do not read the held-out ones while a component is written (working agreement 6).
- `evals/cases/trigger` holds the cases that do not name the agent (ADR-0002). They use changes of development cases and are never part of the quality numbers.
- `scaffold.sh` prepares the workspace with `evals/lib/workspace.sh`. An optional `base.patch` changes the project before the change under review, for cases about the contract.
- `Proof.cs` or `proof.test.ts` is a test that fails because of the planted fault. It never reaches the workspace of a run.
- Graders of a case: `verdict` (a pattern), `reason` and `addressed` (a model as a judge), `agent-ran` (shown, not part of a measure).
- After a change of a case or a fixture project, without Claude: `npm ci` once in `evals/fixtures/shared-notes`, then `node evals/check-cases.mjs [part of a name]`. Tests of the scripts and the graders: `node --test evals/*.test.mjs`. CI (`.github/workflows/ci.yml`) runs both, and the tests of the fixture projects, on Linux.

## Running a measurement

Runs count against the subscription's limits. Measure the cost of one case before a whole set, and keep concurrency low.

```bash
claude plugin eval . --trust-plugin --scaffold --no-publish --keep-temp --model <model> --judge-model sonnet --runs 1 --case <name>
```

- `--scaffold` runs the setup script of a case with your own rights, outside any sandbox: only for cases written in this repository.
- `--no-publish` keeps the report local.
- `--keep-temp` keeps the messages, which a person may have to read (ADR-0006). Remove the directories afterwards.
- After a change of the judge's model or of the shared rules in the graders: `node evals/check-judge.mjs` (uses the subscription, about $0.25 by the tool's estimate).
- `node evals/measures.mjs <aggregate-result.json> [decisions.json]` turns the result into the measures of the specification (§6.2) and lists the reviews for a person to read. The score of the tool is not one of them.
- `node evals/gate.mjs <aggregate-result.json> [decisions.json]` decides whether a component passes the release gate (specification §6.3). Only for a run of all held-out cases on both sides, three runs each.
- No `--max-cost-usd`: it stops a measurement halfway (ADR-0008). The limits on turns and time are in the cases.
- Do not grant `Bash`: on native Windows such a run is refused (ADR-0003).

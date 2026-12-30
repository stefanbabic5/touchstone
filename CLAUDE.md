# CLAUDE.md

Guidance for Claude Code sessions in this repository.

## What this is

**touchstone** is a Claude Code plugin that carries a way of working from one software project to the next. The plugin holds the procedure; each project states its facts in `.claude/contract.md`. A part is experimental until a measurement shows that it helps.

- Specification (parts, contract, rules `R-xx`, steps): [docs/specification.md](docs/specification.md)
- Measurement (cases, measures, release gate): [docs/measurement.md](docs/measurement.md)
- Decisions: [docs/adr/](docs/adr/README.md)

**Status (2026-12-30):** the first version of the plugin, `0.1.0-experimental.1`, is written: five skills and a reviewer. Adopting a project was tried on a copy of an existing project, an empty one and one with a contract (specification §7). The other parts have not been tried on a real change, and nothing in the plugin has been measured. The measurement of the review is ready: 21 quality cases, 3 trigger cases, their graders, the baseline and the release gate. Next: the trial (specification §8, step 2).

## Working agreements

1. **Experimental until measured.** A part may be written and used before it is measured, but it is called stable only after its release gate (R-05, ADR-0009).
2. **Nothing project-specific in the plugin** (R-01). The two fixture projects are the only place for project facts.
3. **Decisions are written down** as ADRs, with the rejected alternatives and the evidence. The decision of an accepted ADR is not rewritten; a new ADR supersedes it. The specification is updated in the same change.
4. **Rules are traceable.** The test or case that proves a rule carries its id in its name. Ids are never reused.
5. **Evidence over claims.** Documents claim only what a test, a measurement or a cited source shows. What is planned is labelled as planned.
6. **Held-out cases stay held out** (measurement §6.1): they are run only at the release gate, and are not read while a component is written.
7. **Free only:** open-source tools under OSI licences, no paid API.
8. **Git:** never commit to `main`. Work on branches, land through pull requests. Commit, push and open a pull request only after the maintainer's go-ahead. No AI attribution in commits, pull requests, code or documents.
9. **Language:** everything in the repository is in English.

## The plugin

- `.claude-plugin/plugin.json`, `skills/<name>/SKILL.md`, `agents/reviewer.md`. The headings of the contract are in `skills/adopt/contract-template.md`.
- Check: `claude plugin validate .` (it warns that `CLAUDE.md` is not part of the plugin; that is right).
- Try it in another folder: `claude --plugin-dir <path of this repository>`, then `/touchstone:adopt`.
- The cases expect the agent name `reviewer` and its last line `VERDICT: ...`.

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
- `node evals/measures.mjs <aggregate-result.json> [decisions.json]` turns the result into the measures (measurement §6.2) and lists the reviews for a person to read. The score of the tool is not one of them.
- `node evals/gate.mjs <aggregate-result.json> [decisions.json]` decides whether a component passes the release gate (measurement §6.3). Only for a run of all held-out cases on both sides, three runs each.
- No `--max-cost-usd`: it stops a measurement halfway (ADR-0008). The limits on turns and time are in the cases.
- Do not grant `Bash`: on native Windows such a run is refused (ADR-0003).

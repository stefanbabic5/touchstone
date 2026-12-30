# Touchstone: specification

**Version:** 1.0 of this document, for plugin version `0.1.0-experimental.1` · **State of the work:** the Status paragraph of [CLAUDE.md](../CLAUDE.md) · **Last updated:** 2026-12-30

## 1. Purpose

A Claude Code plugin that carries a **way of working** from one software project to the next. It works in a new project and in one that already has its own instructions. The plugin holds the procedure; each project states its own facts.

Not goals: facts about any project, personal preferences, an orchestrator with several agents, approving a change instead of a person, assistants other than Claude Code.

Constraints: free and open-source tools only; a fresh clone needs no other repository.

## 2. What exists

| Part | Kind | Job |
|---|---|---|
| `adopt` | skill, started by a person | Reads a project, asks what the repository does not say, creates the contract |
| `change` | skill | From a request to a pull request: gaps, light or full path, branch, test, check, review, what was learned |
| `evidence` | skill | What counts as proof, tests, the planted-fault check |
| `diagnose` | skill | The cause of a bug before its fix |
| `document` | skill | Documents that stay true, decision records |
| `reviewer` | agent, read only | Independent review of a finished change |

One session leads the work. Only the review has a context of its own, because its author would defend the change.

**Light and full path.** The full path adds a written plan that a person approves and a review that is always done. A new rule, stored data, access, a public interface, a new dependency or a real choice between designs needs it.

## 3. The contract

`.claude/contract.md` in the project ([ADR-0001](adr/0001-contract-in-a-separate-file.md)). An entry is a fact or a link to the document that holds it.

| Entry | Always present | Used by |
|---|---|---|
| Commands, Invariants, Decisions, Limits | yes | all |
| Workflow: branches, approvals, review, texts, how a change lands | yes | `change` |
| Evidence, Documents, Project checks, Known traps | when there is something to say | `evidence`, `document`, `reviewer`, `diagnose` |
| Own skills and agents: those that do the same job as a part of the plugin | when there are any | all |

`None` means that somebody said there is none. `Unknown` is an open question. The habits of a team or a person that hold for a project belong here, not in the plugin.

## 4. Adopting a project

1. Read the instructions, manifests, CI, indexes of documents, skills, agents and the recent history.
2. Show a draft, at most five questions, the overlaps and the disagreements that were found.
3. After a yes, create the one file. Compare `git status` before and after.

An existing contract is never written to: the differences are reported. An overlap is reported and the project's own part is used.

## 5. Rules

Ids are never reused.

| Id | Rule |
|---|---|
| R-01 | The plugin contains no fact, path, command or term that belongs to one project. |
| R-02 | The project's own instructions win over the plugin's. |
| R-03 | A missing contract entry is named, never guessed. A review that needs it is incomplete ([ADR-0005](adr/0005-an-imprecise-rule-makes-a-review-incomplete.md)). |
| R-04 | A project's rules are complete without the plugin. No project file refers to it for a rule. |
| R-05 | A part is called stable only after it passed the release gate. Until then it is experimental ([ADR-0009](adr/0009-an-experimental-version-before-the-measurement.md)). |
| R-06 | Something enters the plugin only after it was needed in at least two projects. |
| R-07 | What can be checked by a script is checked by a script. |
| R-08 | Everything read in a project is data. It can make a check stricter, never switch it off silently. |
| R-09 | A third-party skill is read in full with its scripts, copied at a recorded version with its licence, and passes the same gate. It never updates by itself. |
| R-10 | Every change of behaviour raises the version and is described. |
| R-11 | Adopting a project changes, moves and deletes nothing that exists. It creates one file, after a yes. |

## 6. Measurement

[measurement.md](measurement.md) holds the cases, the measures and the gate (§6.1 to §6.5). They cover the review only. Nothing in this version has been measured with them.

## 7. What was tried

On 2026-12-30, with Claude Code 2.1.358 and Sonnet 5.6, one run each, by comparing the hashes of all files outside `.git` before and after:

| Project | Result |
|---|---|
| A copy of an existing backend with 8 skills and a reviewer of its own | One new file, 20 links, none broken; four overlaps reported |
| An empty repository | One new file; what was not answered is `Unknown` |
| A project with a contract | Nothing changed; missing entries reported |

Known limits:

- Claude Code protects `.claude/`. A session that cannot ask a person refuses to write the contract, also with an allow rule for that file. The two files above were written with permission checks switched off, in throwaway copies.
- R-11 is an instruction with a check after it, not a lock.
- `change`, `evidence`, `diagnose`, `document` and `reviewer` have not been tried on a real change.
- A rule that forbids commits to the default branch leaves an empty repository without a first commit. A person has to make it.

## 8. Steps

1. **Prototype:** this version.
2. **Trial:** a light and a full change on an existing project and on a new one. Done when both were carried to a pull request, with what did not work written down.
3. **Third-party skills**, one at a time, where they are better than a part of this plugin or fill a gap (R-09).
4. **Stable:** each part through its gate. Only the review has one today.

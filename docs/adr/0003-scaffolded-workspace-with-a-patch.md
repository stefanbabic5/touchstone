# ADR-0003: A script prepares the workspace, and the change is a patch file

**Status:** Accepted · **Date:** 2026-12-30

## Context
Each run starts in an empty directory. A reviewer needs the project and the change. The measurement has to run on native Windows, where `claude plugin eval` refuses to give the assistant a shell, so the assistant cannot run `git diff` itself.

## Decision
- Each case has a `scaffold_script` that copies a fixture project into the workspace, applies the change, and writes it to `change.patch`.
- The prompt points to the change. The project is there to be searched, but is not pasted into the prompt.
- Everything that belongs to the measurement, including the fixture projects, lives under `evals/`.
- Nothing in the workspace gives the answer away: no telling commit message, file name or comment.

## Evidence
Tried on 2026-12-30 with Claude Code 2.1.358 on native Windows:

| Tried | Result |
|---|---|
| `scaffold_script` with `--scaffold` | Works, through Git Bash. It copied a shared fixture, made a git repository and wrote the patch. The agent read the files. The same works with the fixture project under `evals/`. |
| `context.add_dirs` | The files are readable, but the assistant is not told where they are. A directory outside the case is refused, so cases cannot share one. |
| Granting `Bash` | The run is refused: no sandbox on this platform. |
| Reading a file of the plugin outside `evals/` | Allowed with the plugin, denied without it. The two sides would not be equal. |
| Reading a file under `evals/` | Denied on both sides. |

The assistant also mentioned the git status and the name of the base commit without being asked, so it sees both.

From sources:
- The documentation describes the script as the way to provide files or a git repository ([plugin evals](https://code.claude.com/docs/en/plugin-evals)).
- Runs should start from a clean environment. In some internal evaluations Claude gained an advantage by reading the git history of earlier attempts ([Anthropic, evals for agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
- Many defects appear through dependencies between files, so a review needs the repository ([AACR-Bench](https://arxiv.org/html/2601.19494v1)).
- **Against:** in [SWE-PRBench](https://arxiv.org/abs/2603.26130) all eight models found less when the prompt held more context than the diff. There the context was chosen in advance and put into the prompt; here the reviewer opens what it needs. The result does not carry over directly, but it is the reason why the project is not pasted into the prompt.

## Alternatives considered
- **Everything as text in the prompt**: no script. But the reviewer cannot search, so a fault that shows only in another file cannot be measured.
- **WSL 2 with a shell**: closest to real work, because the reviewer could run `git diff` and the tests. But it needs a Linux environment that has to be set up and maintained, and a clone would no longer be measurable on native Windows.
- **An own program around `claude -p`**: full control, and graders could be code. But isolation, repetition, the comparison and the report would have to be written and maintained here, although a tool for them exists.

## Consequences
- The measurement covers review by reading. It says nothing about a reviewer that runs the build or the tests.
- The script runs with the rights of the person who starts the measurement. `--scaffold` is only for cases written in this repository.
- Git and Bash are needed on the machine. On Windows, Git for Windows provides both.

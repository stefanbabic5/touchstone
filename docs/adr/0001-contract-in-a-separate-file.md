# ADR-0001: A project writes its contract in a separate file

**Status:** Accepted · **Date:** 2026-12-30

## Context
The plugin holds the procedure, and each project states its own facts: commands, invariants, decisions and limits (specification §3). The plugin needs one known place to find them.

## Decision
The contract is a separate file, `.claude/contract.md`. A component reads it only when it needs it. An entry may be a link to the document that already holds the answer.

## Evidence
None measured. This follows from two rules of the specification: a missing fact is reported and not guessed (R-03), and what can be checked by a script is checked by a script (R-07).

## Alternatives considered
- **A section in `CLAUDE.md`**: one file fewer, but it is loaded in every session, also in those that never use the plugin.
- **No contract, the plugin finds the facts by itself**: nothing to write, but it is guessing, and a wrong guess looks the same as a right one.

## Consequences
- A script can check that the required entries exist and that their links work.
- A project has one more file to keep up to date. Links instead of copies keep that small.
- The file name does not contain the name of the plugin, so the plugin can be renamed.

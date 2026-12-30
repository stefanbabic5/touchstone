---
name: document
description: Keeps documents true and records decisions. Use when a change makes a document wrong, when writing or editing a README, specification, instructions for an assistant or a decision record (ADR), when a choice between designs was made, or when two documents disagree.
---

# Documents and decisions

`.claude/contract.md` says where decisions and requirements are, which document changes when, and the language and style ("Decisions", "Documents"). The project's own templates and rules win. If it does not say where decisions go, ask; do not start a new place on your own.

## After a change

Search all documents for what the change made untrue: names, commands, lists, and words such as "only", "not yet", "planned". Update them in the same change. If nothing is affected, say so.

- **One home for each fact.** Elsewhere a link, not a copy.
- A document says only what the code, a test or a measurement shows. What is not built is marked as planned.
- Run a command before you write it down. Give a date to what will change, or write the command that shows it.
- Refer to code by file and name, not by line number.
- Explain a term where it first appears. Write what is, then why; leave out praise.

**When two sources disagree**, do not pick one silently. The code shows what is, the requirements what was intended, the decision record what was decided. Say which two disagree and ask which one is wrong.

## A decision

Record it when it is expensive to turn back, when there was a real alternative, or when somebody will later ask "why like this". Not for something the conventions already settle.

First show the options with their consequences; the person who owns the decision chooses. Then write, in the project's template or this one:

```markdown
# <number>: <the decision as a sentence>
Status and date
## Context        what forces a choice
## Decision       what is done
## Alternatives   each rejected one, and why
## Consequences   also the bad ones
```

Take the next free number, and add the record to the index if there is one. It is `Proposed` until the owner accepts it. The decision of an accepted record is not rewritten: a new record replaces it, and the old one only gets a note that points there. Typing errors and links may be corrected.

## Instructions for an assistant

Every line costs in each session that loads it. Write what a capable reader cannot know: commands, traps, reasons. Leave out general advice. If a script can check it, write the script instead.

---
name: change
description: The path of a change from request to pull request. Use when asked to add, change, fix or remove something in a project, before the first edit, and when preparing a commit or a pull request. Decides between a light and a full path. Not for questions, reviews or finding the cause of a bug.
---

# From request to pull request

Read `.claude/contract.md` first. It supplies the commands, invariants, limits and workflow of this project. If the project's instructions disagree with this skill, **the project wins**. If "Own skills and agents" names one for a step, use that one for the step.

No contract, or an entry that this change needs is missing: say which one, do not guess it, and go on with what does not depend on it. `/touchstone:adopt` creates the file.

## 1. Request and gaps

Say in one or two sentences what will be different afterwards. Look for the answer in the code and documents before you ask. What remains is written as a numbered list: `Q-1`, whom it is for (who owns the requirement, or who develops), what depends on it. **Never invent a business rule.** Ask together, and go on with what no question blocks. An assumption is allowed only when agreed, and is then named in the pull request.

Check that the request does not break an invariant or an earlier decision. If it does, that is a question too, not a silent change.

## 2. Assess

Say the path in one sentence with the reason; the person can change it.

- **Light:** a small fix or text, no open question, nothing from the list below.
- **Full:** a new or changed rule, stored data or its shape, permissions or security, a public interface, a new dependency, a real choice between designs, or anything the contract calls risky.

If a light change grows into the list, stop, say so and continue on the full path.

## 3. Branch and plan

Never work on the default branch. Look at `git status` first: changes that are not yours stay untouched. Create a branch named as the contract says.

Light: no plan. Full: a short plan with the steps, the files, the test for every requirement and answered question, and the documents that will change. Wait for a yes. A real choice between designs is shown with its options and consequences (`touchstone:document` records it).

## 4. Test and code

In small steps: a failing test, the least code that passes it, clean-up. The rules for tests and proof are in `touchstone:evidence`. A new gap becomes the next `Q-n`; only what depends on it stops. Do not add what no requirement or test asks for.

## 5. Check

1. Run the full set of checks from the contract and read the results.
2. Do the planted-fault check for new behaviour (`touchstone:evidence`).
3. Update the documents that the change made untrue (`touchstone:document`).
4. **Review by someone who did not write it.** Always on the full path; on the light path when the contract asks for it, otherwise say that there was none. Use the project's own reviewer, or else `touchstone:reviewer`. Save the change to a file outside the project's files: `git diff $(git merge-base <default branch> HEAD) > <temporary file>`, and list new untracked files next to it. Give the reviewer that path, the intent, the answers to the questions and the rule ids. Do not give it your arguments, your doubts, or parts to skip.
5. Fix each finding, or say with a reason why it does not hold. After a fix run the checks again. A fix that changes behaviour is reviewed again; for other fixes only the findings are checked.

A check is skipped only when the person says so, and the pull request names it.

## 6. Commit and pull request

Show the files, the message and the results. Commit, push and open a pull request only with the approval the contract asks for; if it does not say, ask before each. Approval for one is not approval for the next. Add files by name. Never merge.

The description: what changed and why, how it was proved with real numbers, assumptions, what was not checked.

## 7. What was learned

Ask whether something here would trip the next person: a correction by the person, a repeated finding, a trap. The first time, propose a note where the contract keeps known traps. The second time, propose a rule or, better, a check by a script. Nothing learned is a normal result. Write it only after a yes.

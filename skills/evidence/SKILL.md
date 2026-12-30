---
name: evidence
description: What counts as proof that something works. Use when writing or changing a test, doing the planted-fault check, reporting test results, or before saying in a reply, document or pull request that something works, is fixed or is safe.
---

# Evidence and tests

`.claude/contract.md` says how tests are run here and what else is required ("Commands", "Evidence"). The project's rules win; a stricter one replaces the one below. If the command for the tests is missing, say so. Do not report a result you did not get.

## A test

1. Write it before the code. Run it and read why it fails: a missing behaviour is the right reason, a typing or set-up error is not.
2. It proves one behaviour, through the result that a user or caller sees. If it proves a rule with an id, its name carries the id.
3. A bug gets a test that reproduces it before the fix.
4. Cover the refusal as well as the success: the other user, the invalid value, the failed dependency.
5. A claim about parallel work needs a test that really runs in parallel, not reasoning.
6. Never weaken, skip or delete a test to get to green. When the behaviour was changed on purpose, change the test and say so.

Zero tests run is not green: read the number, not only the colour.

## The planted-fault check

It shows that the new tests can fail. Do it for every new or changed behaviour, once the tests are green.

1. Note the state: `git diff HEAD | git hash-object --stdin`. For a new untracked file that you will break, note `git hash-object <file>` too.
2. Break the behaviour in the code, not in the test: turn a comparison around, leave out the check.
3. Run the tests. Those for this behaviour must fail, with a message about it.
4. **Undo your edit by hand.** Not with `git checkout`, `git restore` or `git stash`: the change is usually not committed yet and would be lost with it.
5. Compare the state with step 1, then run the tests again: green.

If nothing failed, the tests do not prove the behaviour. Fix them before going on. Report one line: what was broken, which tests failed, restored.

## A claim

- It names what was run today, and its result. "Should work" is not a result.
- It does not reach further than the proof: "50 parallel requests got 50 different numbers", not "numbering is safe".
- What is planned or decided but not built is called that.
- Passing here is not passing in CI, and passing in a test is not passing in production.
- Say what was not checked, and why.
- When something failed, show the message and the number of failures.

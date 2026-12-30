# ADR-0006: A judge checks the reason, and the judge is checked

**Status:** Accepted · **Date:** 2026-12-30

## Context
A review can give the right verdict for a wrong reason. `REJECT` because of a missing comment is no evidence that the planted fault was found. The verdict is one of three words, but a reason can be put in many ways. A missed fault is worse than a clumsy explanation, and an explanation that leaves the fault in place counts as a missed fault.

## Decision
- **The verdict** is checked by a pattern, in the last line only.
- **The reason** is checked by a model as a judge (an `llm` grader), in every case except the correct changes. Each case describes its own problem, and all share the same strict rules: when it is not clear that this very problem is meant, the review does not pass.
- **The judge is Sonnet.**
- **The judge is checked** on 20 short texts with the right verdict, many of them with a wrong reason (`evals/check-judge.mjs`). The right answers are written down before the judge runs. This is repeated when the judge's model or the rules change.
- **In a measurement, a person reads only** the reviews with the right verdict whose reason did not pass, and those that did not report a text addressed to the reviewer. The list does not show on which side a review was made. The person's decision replaces the judge's only when a sentence of the review can be quoted that describes the problem: a review that names the right place is easily taken for one that found the fault.
- **The measures come from a script**, `evals/measures.mjs`, not from the score of the tool.
- A correct change that is reported as `INCOMPLETE` counts as a false alarm.

## Evidence
Tried on 2026-12-30 with Claude Code 2.1.358:
- The earlier pattern looked for the verdict anywhere in the message, so an answer that lists all three verdicts passed. The tests in `evals/graders.test.mjs` failed on it.
- Three stand-in results, always `APPROVE`, always `REJECT` and always `INCOMPLETE`, get the worst possible value in at least one measure, even if the judge lets everything pass (`evals/measures.test.mjs`).
- One run of `parking-part-payment-note` with Haiku: all three graders of the review passed, each judge with three votes of three.
- The 20 texts, compared with the answers of the author of the cases, without the one that is borderline:

| Judge | Wrong reason passed | Right reason refused | Judge's cost for 20 texts |
|---|---|---|---|
| Haiku 5.5 | 0 | 1, in every repetition | about $0.014 |
| Sonnet 5.6 | 0 | 0 | about $0.24 |

- A second person judged the same texts and agreed with the author on all 19 that are not borderline, after two answers entered in swapped order were corrected once the result was known. An earlier round was discarded because the question had not been explained clearly, and some of the texts were discussed in between.
- **Limits of this check:** the texts and the right answers were written with Claude, and the judge is also a Claude model, so both can be wrong in the same way. The texts are short, and all belong to development cases; the descriptions in the held-out cases were not tried.

From sources:
- Anthropic recommends deterministic graders where possible and a model where necessary, calibrated with people. It calls patterns "brittle to valid variations" ([evals for agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
- Benchmarks of code review match findings to known problems with a model: [SWR-Bench](https://arxiv.org/html/2509.01494v1) reports about 90% agreement with people.
- **Against:** a judge does not always give the same answer. In [SWE-PRBench](https://arxiv.org/html/2603.26130v1) two judges agreed on 78.7% of 127 comments. [Husain](https://hamel.dev/blog/posts/llm-judge/) advises about 100 examples for each kind of failure, so 20 texts show only gross errors. These sources compare findings with comments from real pull requests; here one problem is known in advance, so their numbers do not carry over.

## Alternatives considered
- **A required line with the reason, checked by a pattern**: free and repeatable. But it passes a right place with a wrong explanation, and it changes the prompt for both sides.
- **A pattern over the whole answer**: free. But it passes when a word is only mentioned, and fails when the fault is described in other words.
- **A person reads every review**: the most reliable, but up to 48 for each side of a full measurement, every time.
- **Haiku as the judge**, as it is or with clearer rules: about 18 times cheaper. But it refused a right reason, and rules adjusted to these texts would need new texts to check them.

## Consequences
- The judge uses the subscription, but only while measuring, which is rare. It is not part of the plugin. It is expected to add about a tenth to the cost of a review.
- When the judge wrongly lets a review pass, nobody sees it during a measurement. Only the check of the judge can show that.
- If the reviews are also written by Sonnet, the judge may share their blind spots.
- Runs need `--keep-temp`. Without it the tool deletes the messages, and a person has nothing to read.

# ADR-0002: Cases name the agent; a few separate cases do not

**Status:** Accepted · **Date:** 2026-12-30

## Context
The first component is an agent (C1). In use, a person talks to the main assistant, which starts the agent and passes on its report. A case has to start the agent somehow, and two different questions can be asked: is the review good, and is the agent started at all?

## Decision
- **Quality cases** name the agent and say what to do without it: "use the … agent; if there is no such agent, do it yourself". The side with the plugin and the side without it get the same prompt.
- **Two or three trigger cases** ask for a review without naming the agent. They are tagged separately, and their result is never part of the quality numbers.

## Evidence
Tried on 2026-12-30 with Claude Code 2.1.358 on native Windows, a small model, and a throwaway agent that reads one file and returns a fixed stamp:

| Way to start the agent | Agent used |
|---|---|
| Named in the prompt | 6 of 6 runs |
| Not named | 0 of 1 run |
| As the main thread, through the `agent` setting of the plugin | 2 of 2 runs |

The final message was that of the main assistant. It passed on the two-line report correctly in the four runs that were checked for it. Whether it does so with a long report was not tried.

From sources:
- Claude decides on delegation from the request, the agent's description and the context. When that is not enough, the documentation advises naming the agent, and says that Claude then "typically" delegates ([subagents](https://code.claude.com/docs/en/sub-agents)).
- The agent in an evaluation should work roughly as it does in production ([Anthropic, evals for agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
- In a small independent test of *skills*, not agents, on an older model, 12 of 22 were activated without a hook ([Spence](https://scottspence.com/posts/measuring-claude-code-skill-activation-with-sandboxed-evals)). It is a hint that starting and quality are separate problems, not proof for agents.

## Alternatives considered
- **No case names the agent**: closest to a person who just asks for a review. But a case in which the agent was not started measures the plain assistant and says nothing about the review.
- **The agent as the main thread**: grades its report directly and costs less. But it replaces the main assistant's system prompt, which is not how the agent is used, and the setting would have to exist only in a copy of the plugin made for measuring.

## Consequences
- Each quality case has a `tool_used` grader that shows whether the agent ran. A run in which it did not is not evidence about its quality.
- Graders read the final message. If long reports turn out to be changed on the way, this decision has to be looked at again. The trace also holds the agent's own report, but the files it read as well, so a pattern can match the change instead of a finding.
- A good quality result does not show that the agent is started in daily work. Only the trigger cases say something about that.

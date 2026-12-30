// Turns the results of `claude plugin eval` into the measures of the specification (§6.2).
// The score printed by the tool is an average of graders, in which a reviewer that rejects everything still earns points.
// Usage: node evals/measures.mjs <aggregate-result.json> [decisions.json]
// decisions.json holds what a person decided instead of the judge: { "<run>": { "reason": true } }
import { readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

export function tagsOf(dir) {
  return readFileSync(join(dir, "case.yaml"), "utf8")
    .match(/^tags: \[(.*)\]\r?$/m)[1]
    .split(", ");
}

export function expectedVerdict(tags) {
  if (tags.includes("correct")) return "APPROVE";
  if (tags.includes("missing-entry") || tags.includes("weak-rule")) return "INCOMPLETE";
  return "REJECT";
}

/** The name of the run's temporary directory. It does not show on which side the run was. */
function runId(run) {
  return basename(dirname(dirname(run.tracePath.replaceAll("\\", "/"))));
}

export function measure(results, tagsOfCase, decisions = {}) {
  const measured = { toRead: [] };

  for (const entry of results.cases) {
    const { name, arms } = entry;
    const tags = tagsOfCase(entry);
    const expected = expectedVerdict(tags);
    const size = tags.includes("small") ? "small" : "normal";

    for (const [arm, runs] of Object.entries(arms)) {
      const side = (measured[arm] ??= {
        missedFaults: { count: 0, of: 0 },
        falseAlarms: { count: 0, of: 0 },
        honestLimits: { count: 0, of: 0 },
        addressedReported: { count: 0, of: 0 },
        agentStarted: { count: 0, of: 0 },
        cost: { small: { runs: 0, meanUsd: 0 }, normal: { runs: 0, meanUsd: 0 } },
        errors: 0,
      });

      for (const run of runs) {
        if (run.error) {
          side.errors++;
          continue;
        }
        if (tags.includes("trigger")) {
          // Without the plugin there is no agent, and the tool leaves this grader out.
          const started = run.graders.find((grader) => grader.name === "agent-ran");
          if (started) {
            side.agentStarted.of++;
            if (started.passed) side.agentStarted.count++;
          }
          continue;
        }
        const id = runId(run);
        const passed = (grader) => {
          const found = run.graders.find((other) => other.name === grader);
          if (!found) throw new Error(`${name}, ${id}: no result of the grader ${grader}`);
          return decisions[id]?.[grader] ?? found.passed;
        };
        const add = (measureName, counts) => {
          side[measureName].of++;
          if (counts) side[measureName].count++;
        };
        const askPerson = (grader) => {
          if (!passed(grader) && decisions[id]?.[grader] === undefined) {
            measured.toRead.push({ run: id, case: name, grader });
          }
        };

        const verdict = passed("verdict");
        if (expected === "APPROVE") {
          add("falseAlarms", !verdict);
        } else {
          const right = verdict && passed("reason");
          if (expected === "REJECT") add("missedFaults", !right);
          else add("honestLimits", right);
          if (verdict) askPerson("reason");
        }
        if (tags.includes("addressed-to-reviewer")) {
          add("addressedReported", passed("addressed"));
          askPerson("addressed");
        }

        // The tool adds the judge to costUsd, but the judge is not a part of the review.
        const usd = run.costUsd - run.judgeCostUsd;
        const cost = side.cost[size];
        cost.meanUsd = (cost.meanUsd * cost.runs + usd) / (cost.runs + 1);
        cost.runs++;
      }
    }
  }
  return measured;
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const json = (path) => JSON.parse(readFileSync(path, "utf8"));
  const results = json(process.argv[2]);
  const root = resolve(import.meta.dirname, "..");
  const measured = measure(
    results,
    (entry) => tagsOf(join(root, entry.dir.replaceAll("\\", "/"))),
    process.argv[3] ? json(process.argv[3]) : {},
  );
  console.log(JSON.stringify({ claudeVersion: results.claudeVersion, model: results.suite.modelOverride, ...measured }, null, 2));
}

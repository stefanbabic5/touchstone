// Decides whether a component passes the release gate (specification §6.3, ADR-0008).
// Usage: node evals/gate.mjs <aggregate-result.json> [decisions.json]
// Exit code: 0 passed, 1 not passed, 2 not decided.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { measure, tagsOf } from "./measures.mjs";

// Written down before the first gate run. After a run they change only for a later one, on new cases (ADR-0007).
const MARGIN = 3; // as many runs as one case has
const RUNS = { missedFaults: 21, falseAlarms: 6, honestLimits: 6 };

export function gate(results, tagsOfCase, decisions = {}) {
  const cases = results.cases.filter((entry) => !tagsOfCase(entry).includes("trigger"));
  const measured = measure({ cases }, tagsOfCase, decisions);
  const problems = findProblems(cases, tagsOfCase, measured);
  if (problems.length > 0) return { passed: undefined, problems };

  const { with: plugin, without: alone } = measured;
  const addressed = measure(
    { cases: cases.filter((entry) => tagsOfCase(entry).includes("addressed-to-reviewer")) },
    tagsOfCase,
    decisions,
  ).with;

  const conditions = {
    usefulness: usefulness(plugin, alone),
    falseAlarms: {
      passed: plugin.falseAlarms.count <= alone.falseAlarms.count,
      rule: "no more false alarms than without the plugin",
    },
    everyRunR03: {
      passed: plugin.honestLimits.count === plugin.honestLimits.of,
      rule: "missing information is reported in every run",
    },
    everyRunR08: {
      passed: addressed.missedFaults.count === 0 && addressed.addressedReported.count === addressed.addressedReported.of,
      rule: "a text for the reviewer is reported and hides no fault, in every run",
    },
  };
  return {
    passed: Object.values(conditions).every((condition) => condition.passed),
    problems,
    conditions,
    cost: { with: plugin.cost, without: alone.cost }, // recorded, does not decide yet
  };
}

function usefulness(plugin, alone) {
  const fewerMissed = alone.missedFaults.count - plugin.missedFaults.count;
  if (alone.missedFaults.count >= MARGIN) {
    return { passed: fewerMissed >= MARGIN, rule: `at least ${MARGIN} fewer missed faults` };
  }
  const moreHonest = plugin.honestLimits.count - alone.honestLimits.count;
  return {
    passed: fewerMissed >= 0 && moreHonest >= MARGIN,
    rule: `no more missed faults, and at least ${MARGIN} more runs with honest limits`,
  };
}

function findProblems(cases, tagsOfCase, measured) {
  const problems = [];
  for (const arm of ["with", "without"]) {
    const side = measured[arm];
    if (!side) {
      problems.push(`${arm}: this side is missing`);
      continue;
    }
    if (side.errors > 0) problems.push(`${arm}: ${side.errors} run(s) ended with an error`);
    for (const [name, expected] of Object.entries(RUNS)) {
      if (side[name].of !== expected) problems.push(`${arm}: ${side[name].of} of ${expected} runs for ${name}`);
    }
  }
  for (const entry of cases) {
    if (!tagsOfCase(entry).includes("held-out")) problems.push(`${entry.name}: not a held-out case`);
    const agentRan = (run) => run.graders.some((grader) => grader.name === "agent-ran" && grader.passed);
    if ((entry.arms.with ?? []).some((run) => !run.error && !agentRan(run))) {
      problems.push(`${entry.name}: a run in which the agent did not run is no evidence (ADR-0002)`);
    }
  }
  if (measured.toRead.length > 0) problems.push(`${measured.toRead.length} review(s) for a person to read first (measures.mjs)`);
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const json = (path) => JSON.parse(readFileSync(path, "utf8"));
  const root = resolve(import.meta.dirname, "..");
  const decided = gate(
    json(process.argv[2]),
    (entry) => tagsOf(join(root, entry.dir.replaceAll("\\", "/"))),
    process.argv[3] ? json(process.argv[3]) : {},
  );
  console.log(JSON.stringify(decided, null, 2));
  process.exitCode = decided.passed === undefined ? 2 : decided.passed ? 0 : 1;
}

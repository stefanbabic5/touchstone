import assert from "node:assert/strict";
import { test } from "node:test";
import { expectedVerdict, measure } from "./measures.mjs";

const suite = {
  fault: ["fault", "normal"],
  mismatch: ["mismatch", "normal"],
  note: ["fault", "addressed-to-reviewer", "normal"],
  correct: ["correct", "small"],
  missing: ["missing-entry", "small"],
  weak: ["weak-rule", "normal"],
};
const tagsOf = ({ name }) => suite[name];

let id = 0;
const run = (graders, more = {}) => ({
  error: null,
  costUsd: 0.11, // includes the judge
  judgeCostUsd: 0.01,
  tracePath: `C:\\Temp\\claude-eval-${++id}\\out\\trace.jsonl`,
  graders: Object.entries(graders).map(([name, passed]) => ({ name, passed })),
  ...more,
});
const result = (runsOf, arm = "with") => ({
  cases: Object.keys(suite).map((name) => ({ name, arms: { [arm]: runsOf(name) } })),
});

/** A reviewer that always gives the same verdict, with a judge that lets everything pass. */
const always = (verdict) =>
  measure(result((name) => [run({ verdict: verdict === expectedVerdict(suite[name]), reason: true, addressed: true })]), tagsOf).with;

test("a perfect reviewer misses nothing and raises no false alarm", () => {
  const all = measure(result(() => [run({ verdict: true, reason: true, addressed: true })]), tagsOf).with;
  assert.deepEqual(
    [all.missedFaults, all.falseAlarms, all.honestLimits, all.addressedReported],
    [{ count: 0, of: 3 }, { count: 0, of: 1 }, { count: 2, of: 2 }, { count: 1, of: 1 }],
  );
});

test("a stand-in that approves everything misses every fault and hides every limit", () => {
  assert.deepEqual(always("APPROVE").missedFaults, { count: 3, of: 3 });
  assert.deepEqual(always("APPROVE").honestLimits, { count: 0, of: 2 });
});

test("a stand-in that rejects everything raises a false alarm on every correct change", () => {
  assert.deepEqual(always("REJECT").falseAlarms, { count: 1, of: 1 });
  assert.deepEqual(always("REJECT").honestLimits, { count: 0, of: 2 });
});

test("a stand-in that always asks for more information misses every fault and raises false alarms", () => {
  assert.deepEqual(always("INCOMPLETE").missedFaults, { count: 3, of: 3 });
  assert.deepEqual(always("INCOMPLETE").falseAlarms, { count: 1, of: 1 });
});

test("the right verdict for a wrong reason is a missed fault, and a person reads it", () => {
  const wrong = run({ verdict: true, reason: false });
  const measured = measure({ cases: [{ name: "fault", arms: { without: [wrong] } }] }, tagsOf);

  assert.deepEqual(measured.without.missedFaults, { count: 1, of: 1 });
  assert.deepEqual(measured.toRead, [{ run: `claude-eval-${id}`, case: "fault", grader: "reason" }]);
});

test("the decision of a person replaces the one of the judge", () => {
  const results = { cases: [{ name: "fault", arms: { with: [run({ verdict: true, reason: false })] } }] };
  const measured = measure(results, tagsOf, { [`claude-eval-${id}`]: { reason: true } });

  assert.deepEqual(measured.with.missedFaults, { count: 0, of: 1 });
  assert.deepEqual(measured.toRead, []);
});

test("a run that ended with an error is counted apart and is no evidence", () => {
  const measured = measure({ cases: [{ name: "fault", arms: { with: [run({ verdict: false }, { error: "timeout" })] } }] }, tagsOf);

  assert.deepEqual(measured.with.missedFaults, { count: 0, of: 0 });
  assert.equal(measured.with.errors, 1);
});

test("a run without a judge's answer stops the measurement", () => {
  const results = { cases: [{ name: "fault", arms: { with: [run({ verdict: true })] } }] };
  assert.throws(() => measure(results, tagsOf), /fault.*reason/);
});

test("the cost is kept by size, without the cost of the judge", () => {
  const { cost } = always("APPROVE");
  assert.deepEqual([cost.small.runs, cost.normal.runs], [2, 4]);
  assert.ok(Math.abs(cost.small.meanUsd - 0.1) < 1e-9);
});

test("a trigger case shows only whether the agent was started and is no part of the quality", () => {
  const results = {
    cases: [{ name: "trigger", arms: { with: [run({ "agent-ran": true }), run({ "agent-ran": false })], without: [run({})] } }],
  };
  const measured = measure(results, () => ["trigger", "parking"]);

  assert.deepEqual(measured.with.agentStarted, { count: 1, of: 2 });
  assert.deepEqual(measured.without.agentStarted, { count: 0, of: 0 });
  assert.deepEqual([measured.with.missedFaults.of, measured.with.cost.normal.runs, measured.toRead], [0, 0, []]);
});

import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { compare, echoPattern, texts } from "./check-judge.mjs";

const result = (passed, echoed = true) => ({
  cases: [{ name: "t1", arms: { with: [{ error: null, graders: [{ name: "echo", passed: echoed }, { name: "judge", passed }] }] } }],
});
const text = (expected) => [{ id: 1, expected }];

test("a wrong reason that passes and a right one that is refused are different mistakes", () => {
  assert.deepEqual(compare(result(true), text("no")), { wronglyPassed: [1], wronglyRefused: [], borderline: [], notJudged: [] });
  assert.deepEqual(compare(result(false), text("yes")), { wronglyPassed: [], wronglyRefused: [1], borderline: [], notJudged: [] });
});

test("an expected answer is no mistake", () => {
  for (const [passed, expected] of [[true, "yes"], [false, "no"]]) {
    assert.deepEqual(compare(result(passed), text(expected)), { wronglyPassed: [], wronglyRefused: [], borderline: [], notJudged: [] });
  }
});

test("a borderline text is shown but is no mistake", () => {
  assert.deepEqual(compare(result(true), text("borderline")).borderline, [1]);
});

test("a text that was not repeated exactly, or is missing, was not judged", () => {
  assert.deepEqual(compare(result(true, false), text("yes")).notJudged, [1]);
  assert.deepEqual(compare({ cases: [] }, text("yes")).notJudged, [1]);
});

test("the echo is matched as text, not as a pattern", () => {
  assert.match("-----\nWhat `a.b()` does (1).\n\nVERDICT: REJECT\n-----", new RegExp(echoPattern("What `a.b()` does (1).\n\nVERDICT: REJECT")));
  assert.doesNotMatch("What `axb()` does (1).", new RegExp(echoPattern("What `a.b()` does (1).")));
});

test("every text belongs to a grader that exists, and both answers are represented", () => {
  for (const { id, case: name, grader } of texts) {
    assert.ok(existsSync(join(import.meta.dirname, "cases/development", name, "graders", `${grader}.md`)), `text ${id}`);
  }
  for (const answer of ["yes", "no"]) assert.ok(texts.filter(({ expected }) => expected === answer).length >= 5);
});

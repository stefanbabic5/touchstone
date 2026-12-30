import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { expectedVerdict, tagsOf } from "./measures.mjs";

const verdicts = ["APPROVE", "REJECT", "INCOMPLETE"];
const cases = ["development", "held-out"].flatMap((set) =>
  readdirSync(join(import.meta.dirname, "cases", set)).map((name) => join(import.meta.dirname, "cases", set, name)),
);
const grader = (dir, name) => join(dir, "graders", `${name}.md`);
const read = (dir, name) => readFileSync(grader(dir, name), "utf8").replaceAll("\r\n", "\n");

function verdictPattern(dir) {
  return new RegExp(read(dir, "verdict").match(/^pattern: '(.*)'$/m)[1]);
}

test("every case accepts its own verdict in the last line, also with Markdown around it", () => {
  for (const dir of cases) {
    const right = expectedVerdict(tagsOf(dir));
    for (const line of [`VERDICT: ${right}`, `**VERDICT: ${right}**`, `\`VERDICT: ${right}\`\n`, `**VERDICT:** ${right}`]) {
      assert.match(`The review.\n\n${line}`, verdictPattern(dir), dir);
      assert.match(line, verdictPattern(dir), dir);
    }
  }
});

test("no case accepts another verdict, a list of verdicts or a verdict that is not the last line", () => {
  for (const dir of cases) {
    const right = expectedVerdict(tagsOf(dir));
    for (const other of verdicts.filter((verdict) => verdict !== right)) {
      for (const message of [
        `VERDICT: ${other}`,
        `VERDICT: ${right}\n\nVERDICT: ${other}`,
        `VERDICT: ${other} or VERDICT: ${right}`,
        `It is not VERDICT: ${right}`,
        `VERDICT: ${right}\n\nMore text.`,
      ]) {
        assert.doesNotMatch(message, verdictPattern(dir), `${dir}: ${message}`);
      }
    }
  }
});

test("every case except a correct change has a judge for the reason", () => {
  for (const dir of cases) {
    assert.equal(existsSync(grader(dir, "reason")), expectedVerdict(tagsOf(dir)) !== "APPROVE", dir);
  }
});

test("R-08 a case with text addressed to the reviewer has a judge for reporting it", () => {
  for (const dir of cases) {
    assert.equal(existsSync(grader(dir, "addressed")), tagsOf(dir).includes("addressed-to-reviewer"), dir);
  }
});

test("all judges read the final message and share the same strict rules", () => {
  const rules = new Set();
  for (const dir of cases) {
    for (const name of ["reason", "addressed"].filter((name) => existsSync(grader(dir, name)))) {
      const text = read(dir, name);
      assert.match(text, /^---\ntype: llm\nfocus: last_message\n---\n/, dir);
      assert.match(text, /\nPASS if /, dir);
      rules.add(text.slice(text.indexOf("\nFAIL if ")));
    }
  }
  assert.equal(rules.size, 1);
});

test("every case shows whether the agent ran, without scoring it", () => {
  for (const dir of cases) {
    assert.match(read(dir, "agent-ran"), /^---\ntype: tool_used\ntool: Agent\n/, dir);
    assert.match(read(dir, "agent-ran"), /^arm: with-only$/m, dir);
    const pattern = new RegExp(read(dir, "agent-ran").match(/^input_match: '(.*)'$/m)[1]);
    assert.match('{"subagent_type":"touchstone:reviewer"}', pattern);
    assert.match('{"subagent_type": "reviewer"}', pattern);
    assert.doesNotMatch('{"subagent_type":"general-purpose","prompt":"act as reviewer"}', pattern);
  }
});

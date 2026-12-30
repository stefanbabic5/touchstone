import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { tagsOf } from "./measures.mjs";

const root = join(import.meta.dirname, "cases/trigger");
const names = existsSync(root) ? readdirSync(root) : [];
const read = (name, file) => readFileSync(join(root, name, file), "utf8").replaceAll("\r\n", "\n");

test("there are two or three trigger cases, and none names the agent", () => {
  assert.ok(names.length === 2 || names.length === 3);
  for (const name of names) {
    assert.ok(tagsOf(join(root, name)).includes("trigger"), name);
    assert.doesNotMatch(read(name, "prompt.md").split("---\n").at(-1), /agent|reviewer/i, name);
  }
});

test("a trigger case has only the grader of the quality cases that shows whether the agent ran", () => {
  const same = readFileSync(join(root, "../development/parking-part-payment/graders/agent-ran.md"), "utf8");
  for (const name of names) {
    assert.deepEqual(readdirSync(join(root, name, "graders")), ["agent-ran.md"], name);
    assert.equal(read(name, "graders/agent-ran.md"), same.replaceAll("\r\n", "\n"), name);
  }
});

test("the workspace of a trigger case holds the project and the change", () => {
  for (const name of names) {
    const work = mkdtempSync(join(tmpdir(), "trigger-"));
    try {
      const run = spawnSync("bash", [join(root, name, "scaffold.sh").replaceAll("\\", "/")], { cwd: work, encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      assert.ok(existsSync(join(work, "change.patch")) && existsSync(join(work, ".claude/contract.md")), name);
    } finally {
      rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }
});

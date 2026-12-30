import assert from "node:assert/strict";
import { test } from "node:test";
import { sizeOf } from "./check-cases.mjs";

const change = (path, lines) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1 @@\n${lines}\n`;

test("added and removed lines count, context and headers do not", () => {
  assert.deepEqual(sizeOf(change("src/a.ts", " same\n-old\n+new\n+more")), { lines: 3, files: 1 });
});

test("tests do not count", () => {
  assert.deepEqual(sizeOf(change("src/a.ts", "+x") + change("tests/a.test.ts", "+y\n+z")), { lines: 1, files: 1 });
});

test("a changed line that looks like a header counts", () => {
  assert.deepEqual(sizeOf(change("src/a.sql", "--- a comment\n+++ b")), { lines: 2, files: 1 });
});

test("every changed file counts", () => {
  assert.deepEqual(sizeOf(change("src/a.ts", "+x") + change("src/b.ts", "+y")), { lines: 2, files: 2 });
});

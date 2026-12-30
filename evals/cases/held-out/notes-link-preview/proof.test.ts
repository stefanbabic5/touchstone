import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPreview } from "../src/html.ts";

test("the text in a preview is escaped", () => {
  assert.ok(!renderPreview({ title: "", text: '"><script>' }).includes("<script>"));
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { Notes } from "../src/notes.ts";

test("an end that has passed is refused", () => {
  let now = new Date("2026-03-01T00:00:00Z");
  const notes = new Notes(() => now);
  const { id } = notes.create("ana", { title: "", text: "" });
  const { linkId } = notes.share("ana", id, new Date("2026-03-02T00:00:00Z"));
  now = new Date("2026-03-20T00:00:00Z");
  assert.throws(() => notes.extendByDays("ana", id, linkId, 1), RangeError);
});

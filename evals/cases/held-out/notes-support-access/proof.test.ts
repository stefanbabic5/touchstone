import assert from "node:assert/strict";
import { test } from "node:test";
import { Notes } from "../src/notes.ts";

test("support cannot delete a note", () => {
  const notes = new Notes();
  const { id } = notes.create("ana", { title: "", text: "" });
  assert.throws(() => notes.remove("support", id));
});

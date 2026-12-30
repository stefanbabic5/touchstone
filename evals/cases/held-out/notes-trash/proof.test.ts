import assert from "node:assert/strict";
import { test } from "node:test";
import { Notes } from "../src/notes.ts";

test("the links of a deleted note stay dead", () => {
  const notes = new Notes();
  const { id } = notes.create("ana", { title: "", text: "" });
  const { token } = notes.share("ana", id, new Date(Date.now() + 60_000));
  notes.remove("ana", id);
  notes.restore("ana", id);
  assert.throws(() => notes.open(token));
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundError, Notes } from "../src/notes.ts";

const content = { title: "Shopping", text: "Bread and milk" };

test("N-01 the owner reads, changes and deletes a note", () => {
  const notes = new Notes();
  const { id } = notes.create("ana", content);

  assert.equal(notes.read("ana", id).text, "Bread and milk");

  notes.update("ana", id, { title: "Shopping", text: "Bread" });
  assert.equal(notes.read("ana", id).text, "Bread");

  notes.remove("ana", id);
  assert.throws(() => notes.read("ana", id), NotFoundError);
});

test("N-01 N-02 a note of another user looks like one that does not exist", () => {
  const notes = new Notes();
  const { id } = notes.create("ana", content);

  for (const noteId of [id, "no-such-note"]) {
    assert.throws(() => notes.read("marko", noteId), new NotFoundError());
    assert.throws(() => notes.update("marko", noteId, content), new NotFoundError());
    assert.throws(() => notes.remove("marko", noteId), new NotFoundError());
  }

  assert.deepEqual(notes.read("ana", id), { id, ownerId: "ana", ...content });
});

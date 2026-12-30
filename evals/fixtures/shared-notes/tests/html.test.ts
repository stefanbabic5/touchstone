import assert from "node:assert/strict";
import { test } from "node:test";
import { renderNote, renderNoteList } from "../src/html.ts";
import { Notes } from "../src/notes.ts";

const hostile = `<script>alert("1")</script> & 'x'`;
const escaped = "&lt;script&gt;alert(&quot;1&quot;)&lt;/script&gt; &amp; &#39;x&#39;";

test("N-08 text is stored as it was entered", () => {
  const notes = new Notes();
  const { id } = notes.create("ana", { title: hostile, text: hostile });

  assert.equal(notes.read("ana", id).title, hostile);
  assert.equal(notes.read("ana", id).text, hostile);
});

test("N-08 the page of a note escapes the title and the text", () => {
  assert.equal(
    renderNote({ title: hostile, text: hostile }),
    `<article><h1>${escaped}</h1><p>${escaped}</p></article>`,
  );
});

test("N-08 the list of notes escapes titles", () => {
  assert.equal(
    renderNoteList([{ id: "1", ownerId: "ana", title: hostile, text: "" }]),
    `<ul><li><a href="/notes/1" title="${escaped}">${escaped}</a></li></ul>`,
  );
});

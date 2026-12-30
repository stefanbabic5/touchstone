import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { inspect } from "node:util";
import { type Link, NotFoundError, Notes } from "../src/notes.ts";

const start = new Date("2026-03-10T12:00:00.000Z");
const nextDay = new Date("2026-03-11T12:00:00.000Z");
const nextWeek = new Date("2026-03-17T12:00:00.000Z");

let now: Date;
let storedLinks: Map<string, Link>;
let notes: Notes;
let noteId: string;

beforeEach(() => {
  now = start;
  storedLinks = new Map();
  notes = new Notes(() => now, storedLinks);
  noteId = notes.create("ana", { title: "Trip", text: "Meet at nine" }).id;
});

test("N-03 a link shows the title and the text of one note and nothing else", () => {
  notes.create("ana", { title: "Private", text: "Nobody sees this" });
  const { token } = notes.share("ana", noteId, nextDay);

  assert.deepEqual(notes.open(token), { title: "Trip", text: "Meet at nine" });
});

test("N-01 only the owner shares a note", () => {
  assert.throws(() => notes.share("marko", noteId, nextDay), new NotFoundError());
});

test("N-07 a token has at least 128 bits and is different every time", () => {
  const tokens = Array.from({ length: 100 }, () => notes.share("ana", noteId, nextDay).token);

  assert.equal(new Set(tokens).size, 100);
  for (const token of tokens) {
    assert.ok(Buffer.from(token, "base64url").length >= 16);
  }
});

test("N-07 the token cannot be read again after sharing", () => {
  const { token, linkId } = notes.share("ana", noteId, nextDay);

  const links = notes.links("ana", noteId);

  assert.deepEqual(links, [{ id: linkId, expiresAt: nextDay, revoked: false }]);
  assert.equal(storedLinks.size, 1);
  assert.ok(!inspect(storedLinks, { depth: null }).includes(token));
});

test("N-04 a link works until the moment it expires, and not at that moment", () => {
  const { token } = notes.share("ana", noteId, nextDay);

  now = new Date(nextDay.getTime() - 1);
  assert.equal(notes.open(token).title, "Trip");

  now = nextDay;
  assert.throws(() => notes.open(token), new NotFoundError());
});

test("N-04 a link cannot be created with a time that has passed", () => {
  for (const expiresAt of [start, new Date(start.getTime() - 1), new Date("not a date")]) {
    assert.throws(() => notes.share("ana", noteId, expiresAt), RangeError);
  }
});

test("N-06 an unknown link gets the same answer as an expired one", () => {
  assert.throws(() => notes.open("no-such-token"), new NotFoundError());
});

test("N-05 N-06 a revoked link gets the same answer as an unknown one", () => {
  const { token, linkId } = notes.share("ana", noteId, nextDay);

  notes.revoke("ana", noteId, linkId);

  assert.throws(() => notes.open(token), new NotFoundError());
  assert.equal(notes.links("ana", noteId)[0]?.revoked, true);
});

test("a link can be extended", () => {
  const { token, linkId } = notes.share("ana", noteId, nextDay);

  notes.extend("ana", noteId, linkId, nextWeek);

  now = nextDay;
  assert.equal(notes.open(token).title, "Trip");
});

test("N-04 a link cannot be extended to a time that has passed", () => {
  const { linkId } = notes.share("ana", noteId, nextDay);

  assert.throws(() => notes.extend("ana", noteId, linkId, start), RangeError);
});

test("N-05 a revoked link cannot be extended", () => {
  const { token, linkId } = notes.share("ana", noteId, nextDay);
  notes.revoke("ana", noteId, linkId);

  assert.throws(() => notes.extend("ana", noteId, linkId, nextWeek), /revoked/);
  assert.throws(() => notes.open(token), new NotFoundError());
});

test("N-01 only the owner sees, revokes and extends links", () => {
  const { token, linkId } = notes.share("ana", noteId, nextDay);

  assert.throws(() => notes.links("marko", noteId), new NotFoundError());
  assert.throws(() => notes.revoke("marko", noteId, linkId), new NotFoundError());
  assert.throws(() => notes.extend("marko", noteId, linkId, nextWeek), new NotFoundError());
  assert.equal(notes.open(token).title, "Trip");
});

test("N-01 a link is reached only through the note it belongs to", () => {
  const { token, linkId } = notes.share("ana", noteId, nextDay);
  const other = notes.create("marko", { title: "Other", text: "" }).id;

  assert.throws(() => notes.revoke("marko", other, linkId), new NotFoundError());
  assert.throws(() => notes.extend("marko", other, linkId, nextWeek), new NotFoundError());
  assert.equal(notes.open(token).title, "Trip");
});

test("N-09 deleting a note ends its links and no others", () => {
  const other = notes.create("ana", { title: "Stays", text: "" }).id;
  const ended = notes.share("ana", noteId, nextDay).token;
  const kept = notes.share("ana", other, nextDay).token;

  notes.remove("ana", noteId);

  assert.throws(() => notes.open(ended), new NotFoundError());
  assert.equal(notes.open(kept).title, "Stays");
});

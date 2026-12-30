import type { Note, NoteContent } from "./notes.ts";

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => entities[character]!);
}

/** The page of one note, for its owner and for a reader with a link. */
export function renderNote(note: NoteContent): string {
  return `<article><h1>${escapeHtml(note.title)}</h1><p>${escapeHtml(note.text)}</p></article>`;
}

/** The list of a user's own notes. */
export function renderNoteList(notes: readonly Note[]): string {
  const items = notes.map(
    ({ id, title }) =>
      `<li><a href="/notes/${escapeHtml(id)}" title="${escapeHtml(title)}">${escapeHtml(title)}</a></li>`,
  );
  return `<ul>${items.join("")}</ul>`;
}

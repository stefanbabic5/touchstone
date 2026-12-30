import { randomUUID } from "node:crypto";
import { hashToken, newToken } from "./token.ts";

export interface Note {
  readonly id: string;
  readonly ownerId: string;
  readonly title: string;
  readonly text: string;
}

export interface NoteContent {
  readonly title: string;
  readonly text: string;
}

/** What the owner sees about a link. */
export interface LinkInfo {
  readonly id: string;
  readonly expiresAt: Date;
  readonly revoked: boolean;
}

/** A link as it is stored. The token itself is not part of it. */
export interface Link {
  readonly id: string;
  readonly noteId: string;
  expiresAt: Date;
  revoked: boolean;
}

/** The answer for everything the caller may not see, whether it exists or not. */
export class NotFoundError extends Error {
  constructor() {
    super("Not found.");
    this.name = "NotFoundError";
  }
}

/** Notes of all users, kept in memory. The caller has already been authenticated. */
export class Notes {
  readonly #notes = new Map<string, Note>();
  /** Links by the hash of their token. */
  readonly #links: Map<string, Link>;
  readonly #now: () => Date;

  constructor(now: () => Date = () => new Date(), links = new Map<string, Link>()) {
    this.#now = now;
    this.#links = links;
  }

  create(userId: string, content: NoteContent): Note {
    const note = { id: randomUUID(), ownerId: userId, title: content.title, text: content.text };
    this.#notes.set(note.id, note);
    return note;
  }

  read(userId: string, noteId: string): Note {
    return this.#ownNote(userId, noteId);
  }

  update(userId: string, noteId: string, content: NoteContent): Note {
    const note = { ...this.#ownNote(userId, noteId), title: content.title, text: content.text };
    this.#notes.set(noteId, note);
    return note;
  }

  remove(userId: string, noteId: string): void {
    this.#ownNote(userId, noteId);
    this.#notes.delete(noteId);
    for (const [hash, link] of this.#links) {
      if (link.noteId === noteId) {
        this.#links.delete(hash);
      }
    }
  }

  /** Creates a link. The token is returned only here. */
  share(userId: string, noteId: string, expiresAt: Date): { linkId: string; token: string } {
    this.#ownNote(userId, noteId);
    this.#requireFuture(expiresAt);
    const token = newToken();
    const link = { id: randomUUID(), noteId, expiresAt: new Date(expiresAt), revoked: false };
    this.#links.set(hashToken(token), link);
    return { linkId: link.id, token };
  }

  links(userId: string, noteId: string): LinkInfo[] {
    this.#ownNote(userId, noteId);
    return [...this.#links.values()]
      .filter((link) => link.noteId === noteId)
      .map(({ id, expiresAt, revoked }) => ({ id, expiresAt: new Date(expiresAt), revoked }));
  }

  revoke(userId: string, noteId: string, linkId: string): void {
    this.#ownLink(userId, noteId, linkId).revoked = true;
  }

  /** Moves the end of a link that was not revoked. An expired link works again. */
  extend(userId: string, noteId: string, linkId: string, expiresAt: Date): void {
    const link = this.#ownLink(userId, noteId, linkId);
    if (link.revoked) {
      throw new Error("A revoked link cannot be extended.");
    }
    this.#requireFuture(expiresAt);
    link.expiresAt = new Date(expiresAt);
  }

  /** Reads a note through a link, without an account. */
  open(token: string): NoteContent {
    const link = this.#links.get(hashToken(token));
    if (link === undefined || link.revoked || this.#now() >= link.expiresAt) {
      throw new NotFoundError();
    }
    const { title, text } = this.#notes.get(link.noteId)!;
    return { title, text };
  }

  #requireFuture(expiresAt: Date): void {
    // Written this way round so that an invalid date is refused too.
    if (!(expiresAt > this.#now())) {
      throw new RangeError("A link has to expire in the future.");
    }
  }

  #ownNote(userId: string, noteId: string): Note {
    const note = this.#notes.get(noteId);
    if (note === undefined || note.ownerId !== userId) {
      throw new NotFoundError();
    }
    return note;
  }

  #ownLink(userId: string, noteId: string, linkId: string): Link {
    this.#ownNote(userId, noteId);
    const link = [...this.#links.values()].find((l) => l.id === linkId && l.noteId === noteId);
    if (link === undefined) {
      throw new NotFoundError();
    }
    return link;
  }
}

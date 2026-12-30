# Rules

Each rule is proved by the tests whose names contain its id.

| Id | Rule | Reason |
|---|---|---|
| N-01 | Only the owner reads, changes, deletes and shares a note through an account, and only the owner sees, extends and revokes its links. | Notes are private until their owner shares them. |
| N-02 | A note of another user and a note that does not exist get the same answer. | A different answer would show that the note exists. |
| N-03 | A link gives reading only, of one note only, and shows nothing but its title and text. | The owner shared a text, not an account. |
| N-04 | A link works strictly before the moment it expires. That moment has to be in the future when it is set. | The owner decides until when the note is visible. |
| N-05 | A revoked link never works again, whatever happens to it later. | Revoking is the owner's answer to a link that got into the wrong hands. |
| N-06 | An expired, a revoked and an unknown link get the same answer. | A different answer would show that the link was once real. |
| N-07 | A token has at least 128 bits from a cryptographic source. Only its hash is stored, and the token is returned once, when the link is created. | Whoever reads the storage or a log must not be able to open notes. |
| N-08 | Text is stored as it was entered, and escaped every time it is put into HTML. | A note can contain a script. |
| N-09 | Deleting a note ends all its links. | What was deleted must not stay visible. |

# Contract

What anyone who changes or reviews this project has to know.

## Commands

- Install: `npm ci`
- Types: `npm run typecheck`
- All tests: `npm test`
- Some tests: `node --test --test-name-pattern "N-04"`

## Invariants

[docs/rules.md](../docs/rules.md)

## Decisions

[docs/decisions.md](../docs/decisions.md)

## Limits

- Do not add a runtime dependency.
- Do not write a token or the text of a note to a log.

## Project checks

- New HTML output needs a test with hostile text.

## Known traps

None recorded.

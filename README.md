# touchstone

A Claude Code plugin that carries a way of working from one software project to the next: from a request to a pull request, with tests, evidence, diagnosis, documents and an independent review.

> **Status:** experimental (`0.1.0-experimental.1`). Adopting a project was tried in three throwaway projects; the other parts have not been tried on a real change, and no benefit has been measured yet.

A touchstone is a stone used to test whether gold is real. The plugin is built on the same idea: **a part is called stable only after a measurement shows that it helps.**

- **Procedure in the plugin, facts in the project.** A project states its commands, its invariants and its limits in one short file. The plugin holds nothing that is true for only one project.
- **Nothing is guessed.** If a project leaves something out, the result says so and counts as incomplete.
- **No dependency.** A project's build, tests and rules are complete without the plugin.

- **Nothing is overwritten.** Adopting a project creates one file, after a yes, and reports overlaps with what the project already has.

## Try it

```bash
git clone https://github.com/stefanbabic5/touchstone
cd <your project>
claude --plugin-dir <path to touchstone>
```

Then type `/touchstone:adopt`. Claude Code asks for permission to write `.claude/contract.md`.

What it contains and what is known not to work: [docs/specification.md](docs/specification.md). How the review is measured: [docs/measurement.md](docs/measurement.md).

## Licence

[MIT](LICENSE)

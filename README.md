# touchstone

A Claude Code plugin that carries a way of working from one software project to the next: how a change is reviewed, how work is handed over, how instructions for an AI assistant are written and kept short.

> **Status:** the measurement is being built. There is no plugin yet, and nothing to install.

A touchstone is a stone used to test whether gold is real. The plugin is built on the same idea: **a measurement comes first, and an instruction stays only if the measurement shows that it helps.**

- **Procedure in the plugin, facts in the project.** A project states its commands, its invariants and its limits in one short file. The plugin holds nothing that is true for only one project.
- **Nothing is guessed.** If a project leaves something out, the result says so and counts as incomplete.
- **No dependency.** A project's build, tests and rules are complete without the plugin.

What is planned, how it will be measured and what the measurement cannot prove: [docs/specification.md](docs/specification.md).

## Licence

[MIT](LICENSE)

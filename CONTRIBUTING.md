# Contributing to portside-tools

Every repository under **portside-tools** follows the same lightweight engineering discipline:

1. **Single-purpose micro-tools**: Keep each package focused on one job with minimal dependencies.
2. **Agent-first, human-readable**: MCP tools return structured JSON over stdio (never `console.log` in core or MCP server modules); CLI commands emit crisp Markdown or `--json`.
3. **Anchor governance**: Respect each repo's `GLOSSARY.md`, `docs/adr/*.md`, and `.anchor/invariants.md`. Run `anchor check` before opening a PR.
4. **Empirical verification**: Ensure `npm run typecheck`, `npm run build`, and `npm test` pass cleanly (or attach a `proof collect` Review Packet to your PR).
5. **Conventional commits**: Use `feat:`, `fix:`, `docs:`, `test:`, `chore:` so `shipgate` can generate clean changelogs automatically.

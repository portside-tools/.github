<p align="center">
  <img src="https://raw.githubusercontent.com/portside-tools/.github/main/assets/portside-beacon-pixel.svg" alt="portside-tools" width="96" height="96" />
</p>

<h1 align="center">portside-tools</h1>

<p align="center">
  <strong>Tiny, opinionated, agent-first micro-tools (MCP + CLI + Skill) for shipping software cleanly.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MCP-Agent--First-111111?style=flat&logo=modelcontextprotocol&logoColor=white" alt="MCP" />
  <img src="https://img.shields.io/badge/Agents-Antigravity_%7C_Claude_%7C_Cursor-6C47FF?style=flat" alt="Agent-Agnostic" />
  <img src="https://img.shields.io/badge/License-MIT-0EA5E9?style=flat" alt="MIT License" />
</p>

---

## The Toolkit

Every tool in **portside-tools** owns **one job**, runs passively inside your AI coding loop via **MCP**, ships with a matching **CLI** and **`SKILL.md`**, and requires zero Docker or monolith orchestration.

| Tool | Phase | Mode (Default) | What It Solves | MCP Tools |
| --- | --- | --- | --- | --- |
| [**`anchor`**](https://github.com/portside-tools/anchor) | Context & Conventions | MCP + CLI | Prevents AI agent terminology, ADR, and invariant drift using plain Markdown (`GLOSSARY.md`, `docs/adr/`, `.anchor/invariants.md`) with `--json`/`--sarif` & `anchor-ignore-file`. | `get_context`, `check_drift`, `discover_signals` |
| [**`pgcheck`**](https://github.com/portside-tools/pgcheck) | Database & RLS | MCP + CLI | Zero-Docker in-memory PGlite harness for Postgres/Supabase/Drizzle migrations, live schema/policy diffs, RLS security lint (`SECURITY DEFINER`, `USING (true)`), and isolated RLS assertions. | `verify_migrations`, `inspect_schema`, `test_rls_query`, `diff_schema` |
| [**`proof`**](https://github.com/portside-tools/proof) | Verification & Review | MCP + CLI | Runs auto-detected gates (`typecheck`, `lint`, `test`, `build`, `anchor`, `pgcheck`, `envguard`, Bun/Python) concurrently with secret redaction & `ifChanged` filters, emitting a 60s **Review Packet** + **Risk Radar**. | `collect_proof`, `inspect_diff_risk` |
| [**`envguard`**](https://github.com/portside-tools/envguard) | Env & Secrets | MCP + CLI | Zero-leak static audit of code env refs vs `.env.example` & `.env.local`, flags placeholders, unused keys & client secret leaks, syncs `.env.example`, diffs env files, and switches `.env.<profile>` safely. | `check_env`, `sync_env_example`, `switch_profile`, `list_profiles`, `diff_env` |
| [**`relay`**](https://github.com/portside-tools/relay) | Session Continuity | MCP + CLI | Repo-local gitignored `.relay/state.json` (Zod-validated, atomic) + `.relay/HANDOFF.md` with task tracking/pruning, rolling 10-session history, and live git/diverged drift detection. | `get_handoff`, `save_handoff`, `update_task`, `prune_tasks` |
| [**`shipgate`**](https://github.com/portside-tools/shipgate) | Release Gate | CLI-first *(optional MCP)* | Syncs `package.json`, `package-lock.json`, Expo `app.json` (`version` + `versionCode`), `CHANGELOG.md` (`## [Unreleased]`), and tags (`vX.Y.Z`, `--preid`, `NS.XX.YY.ZZ`) with transactional rollback & `@saksia/proof` gate — never pushes. | `check_release`, `prepare_release` |
| [**`stamp`**](https://github.com/portside-tools/stamp) | Bootstrap & Retrofit | CLI-first *(optional MCP)* | Detects repo **Stack Profile** (`src/` layout, monorepo `apps/*`/`packages/*`) and stamps 8 composable, non-destructive convention modules (`anchor`, `pglite-rls`, `env-zod`, `ci-node`, `supabase-ssr`, `mcp-tool`, `envguard`, `relay`). | `list_modules`, `inspect_repo_health`, `inspect_workspace_health`, `apply_modules` |

---

## How They Compose

```text
stamp (bootstrap / retrofit)
  └─▶ relay (resume session handoff)
        └─▶ anchor (Pre-Flight terms, ADRs & invariants)
              └─▶ pgcheck + envguard (verify SQL/RLS & zero-leak env)
                    └─▶ proof (60-second empirical Review Packet)
                          └─▶ shipgate (sync versions, changelog & tag)
```

---

## Design Principles

- **Single-purpose micro-tools**: Composable Unix-style packages—adopt one or all seven without lock-in.
- **Agent-first, human-readable**: Structured JSON over stdio MCP for agents; crisp Markdown tables on the CLI for humans.
- **Zero-ceremony adoption**: Invoked passively inside active coding sessions rather than requiring a separate orchestration layer.
- **Safe by default**: Non-destructive file writes, zero-leak env auditing, and local release tagging that never pushes without you.

---

## One-Command Setup

Wire the **5 core MCP servers** (`anchor`, `pgcheck`, `proof`, `envguard`, `relay`) + all 7 skills into **Antigravity**, **Claude Code**, or **Cursor** (pass `--profile full` to also register `shipgate` and `stamp` as MCP servers):

```bash
# Default core profile (5 MCP servers + 7 skills; shipgate & stamp stay CLI-only):
curl -fsSL https://raw.githubusercontent.com/portside-tools/.github/main/scripts/install.mjs -o portside-install.mjs
node portside-install.mjs --client antigravity --workspace /path/to/dev

# Or configure all 7 MCP servers via npx (@saksia/*):
node portside-install.mjs --client claude --profile full --npx
```
